import os
import json
import logging
import subprocess
import time
import requests
import uuid
import ffmpeg
from config import load_config
from api_clients import GoogleClient, WaveSpeedClient

class ExplainerEngine:
    def __init__(self, job_id: str, url: str, target_duration: str, language: str = "English", voice: str = "Kore", text_engine: str = "Gemini API", audio_engine: str = "WaveSpeed AI", on_progress: callable = None):
        self.job_id = job_id
        self.url = url
        self.target_duration = target_duration
        self.language = language
        self.voice = voice
        self.text_engine = text_engine
        self.audio_engine = audio_engine
        self.on_progress = on_progress
        self.config = load_config()
        # Timpa mesin teks untuk tugas ini
        self.config["TEXT_ENGINE"] = text_engine
        
        self.google_client = GoogleClient(self.config)
        self.wavespeed_client = WaveSpeedClient(self.config.get("WAVESPEED_API_KEY") or self.config.get("WAVESPEED_AI_KEY")) if self.audio_engine == "WaveSpeed AI" else None
        
        # Gunakan direktori workspace deterministik berdasarkan URL agar dapat dilanjutkan otomatis
        import hashlib
        url_hash = hashlib.md5(self.url.encode('utf-8')).hexdigest()[:12]
        self.workspace_dir = os.path.join("outputs", f"explainer_{url_hash}")
        os.makedirs(self.workspace_dir, exist_ok=True)
        
        self.video_path = os.path.join(self.workspace_dir, "raw_movie.mp4")
        self.audio_path = os.path.join(self.workspace_dir, "raw_audio.mp3")
        self.final_path = os.path.join(self.workspace_dir, "final_explainer.mp4")

    def log(self, msg: str, progress: float):
        logging.info(f"[Explainer {self.job_id}] {msg}")
        self.on_progress(msg, progress)

    def download_video(self):
        if os.path.exists(self.video_path):
            self.log(f"Melewati unduhan, video sudah ada di {self.video_path}", 0.05)
            return
            
        self.log(f"Mengambil video dari {self.url}...", 0.05)
        if self.url.startswith("http"):
            cmd = [
                "yt-dlp",
                "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/mp4",
                "-o", self.video_path,
                self.url
            ]
            subprocess.run(cmd, check=True)
        else:
            # Validasi bahwa path file lokal benar-benar berada di dalam direktori workspace yang diizinkan
            clean_local = os.path.abspath(self.url.strip())
            allowed_roots = [
                os.path.abspath("workspace"),
                os.path.abspath("outputs"),
                os.path.abspath("assets"),
                os.path.abspath("agent_workspace")
            ]
            is_safe = any(
                clean_local.startswith(r) and (len(clean_local) == len(r) or clean_local[len(r)] in (os.sep, "/"))
                for r in allowed_roots
            )
            if not is_safe:
                raise PermissionError("Akses ditolak: File video lokal harus berada di dalam direktori workspace atau assets.")
            if not os.path.exists(clean_local) or not os.path.isfile(clean_local):
                raise FileNotFoundError(f"File lokal tidak ditemukan: {self.url}")
            import shutil
            shutil.copy2(clean_local, self.video_path)
            
    def extract_audio(self):
        if os.path.exists(self.audio_path):
            self.log("Audio sudah diekstrak. Melewati...", 0.15)
            return
            
        self.log("Mengekstrak audio untuk transkripsi...", 0.15)
        subprocess.run([
            "ffmpeg", "-y", "-i", self.video_path,
            "-vn", "-acodec", "libmp3lame", "-q:a", "4",
            self.audio_path
        ], check=True)
        
    def transcribe_audio(self) -> str:
        transcript_file = os.path.join(self.workspace_dir, "transcript.txt")
        if os.path.exists(transcript_file):
            self.log("Transkrip sudah ada. Melewati Whisper...", 0.20)
            with open(transcript_file, 'r', encoding='utf-8') as f:
                return f.read()
                
        self.log("Mentranskripsikan audio menggunakan Whisper (ini mungkin butuh waktu)...", 0.20)
        from pipeline import get_whisper_model
        # Gunakan model 'tiny' yang di-cache untuk mempercepat transkripsi CPU lokal
        model = get_whisper_model("tiny")
        result = model.transcribe(self.audio_path)
        
        transcript_text = ""
        for seg in result["segments"]:
            start = seg["start"]
            text = seg["text"].strip()
            # Format: [00:00:00] teks
            start_str = time.strftime('%H:%M:%S', time.gmtime(start))
            transcript_text += f"[{start_str}] {text}\n"
            
        with open(transcript_file, 'w', encoding='utf-8') as f:
            f.write(transcript_text)
            
        return transcript_text

    def generate_script(self, transcript: str) -> list:
        script_file = os.path.join(self.workspace_dir, "script.json")
        if os.path.exists(script_file):
            self.log("Skrip sudah dibuat. Melewati pembuatan AI...", 0.40)
            with open(script_file, 'r', encoding='utf-8') as f:
                return json.load(f)
                
        self.log(f"Membuat skrip penjelas dalam {self.language} menggunakan {self.text_engine}...", 0.40)
        
        prompt = f"""You are an expert movie explainer script writer. Read this movie transcript and write a highly engaging {self.target_duration} explainer script.

CRITICAL REQUIREMENT:
Your entire output script (all 'text' fields) MUST be written in {self.language}. Do NOT write the voiceover in English unless {self.language} is English.

Return ONLY a valid JSON array of objects. Each object must have:
- "text": The voiceover text (1-3 sentences)
- "start_timestamp": The exact timestamp (HH:MM:SS) in the video from the transcript where the scene occurs.
- "end_timestamp": The exact timestamp (HH:MM:SS) where the scene ends.

Here is the transcript:
{transcript[:50000]} # Limit to 50k chars for safety if not using Gemini
"""
        response_text = self.google_client._generate_text(prompt, as_json=True)
        
        # Bersihkan JSON
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        script_data = json.loads(response_text)
        
        with open(script_file, 'w', encoding='utf-8') as f:
            json.dump(script_data, f, indent=4)
            
        return script_data
        
    def extract_and_sync_clips(self, script_data: list):
        self.log("Membuat TTS dan mengekstrak klip video...", 0.60)
        
        merged_clips = []
        
        for idx, scene in enumerate(script_data):
            self.log(f"Memproses adegan {idx+1}/{len(script_data)}...", 0.60 + (0.20 * (idx/len(script_data))))
            
            final_scene_path = os.path.join(self.workspace_dir, f"scene_{idx}.mp4")
            if os.path.exists(final_scene_path):
                self.log(f"Adegan {idx+1} sudah diproses. Melewati...", 0.60 + (0.20 * (idx/len(script_data))))
                merged_clips.append(final_scene_path)
                continue
            
            text = scene["text"]
            clean_text = text.replace("*", "").replace("#", "").replace('"', '')
            start_ts = scene["start_timestamp"]
            end_ts = scene["end_timestamp"]
            
            # 1. Hasilkan TTS
            tts_path = os.path.join(self.workspace_dir, f"tts_{idx}.mp3")
            
            if not os.path.exists(tts_path):
                if self.audio_engine == "WaveSpeed AI" and self.wavespeed_client:
                    self.wavespeed_client.text_to_speech(
                        self.config.get("WAVESPEED_AUDIO_MODEL", "elevenlabs/text-to-speech"), 
                        clean_text, 
                        tts_path, 
                        voice=self.voice
                    )
                else:
                    self.google_client.generate_tts(text, tts_path, {"SPEAKER1": self.voice})
            
            # Dapatkan durasi TTS
            probe = ffmpeg.probe(tts_path)
            tts_duration = float(probe['format']['duration'])
            
            # Pembantu untuk mengonversi "HH:MM:SS" ke detik
            def ts_to_sec(ts):
                parts = str(ts).split(':')
                if len(parts) == 3: return float(parts[0])*3600 + float(parts[1])*60 + float(parts[2])
                elif len(parts) == 2: return float(parts[0])*60 + float(parts[1])
                return float(ts)
                
            start_sec = ts_to_sec(start_ts)
            end_sec = ts_to_sec(end_ts)
            duration = end_sec - start_sec
            if duration <= 0: duration = 5.0
            
            # Buat File Subtitel untuk adegan ini
            import pysubs2
            import textwrap
            subs = pysubs2.SSAFile()
            
            font = self.config.get("CAPTION_FONT", "Arial")
            theme = self.config.get("CAPTION_THEME", "default")
            
            subs.styles["Default"].fontname = font
            subs.styles["Default"].fontsize = 24
            subs.styles["Default"].alignment = 2
            subs.styles["Default"].marginv = 30
            subs.styles["Default"].borderstyle = 1
            
            if theme == "viral_yellow":
                subs.styles["Default"].primarycolor = pysubs2.Color(255, 255, 0)
                subs.styles["Default"].outlinecolor = pysubs2.Color(0, 0, 0)
                subs.styles["Default"].backcolor = pysubs2.Color(0, 0, 0, 128)
                subs.styles["Default"].outline = 3
            elif theme == "neon_cyber":
                subs.styles["Default"].primarycolor = pysubs2.Color(0, 255, 255)
                subs.styles["Default"].outlinecolor = pysubs2.Color(255, 0, 255)
                subs.styles["Default"].backcolor = pysubs2.Color(0, 0, 0, 0)
                subs.styles["Default"].outline = 4
            elif theme == "black_white":
                subs.styles["Default"].primarycolor = pysubs2.Color(0, 0, 0)
                subs.styles["Default"].outlinecolor = pysubs2.Color(255, 255, 255)
                subs.styles["Default"].backcolor = pysubs2.Color(255, 255, 255, 128)
                subs.styles["Default"].outline = 3
            else:
                subs.styles["Default"].primarycolor = pysubs2.Color(255, 255, 255)
                subs.styles["Default"].outlinecolor = pysubs2.Color(0, 0, 0)
                subs.styles["Default"].backcolor = pysubs2.Color(0, 0, 0, 128)
                subs.styles["Default"].outline = 2
            
            wrapped_text = "\\N".join(textwrap.wrap(clean_text, width=45))
            subs.append(pysubs2.SSAEvent(start=0, end=int(tts_duration * 1000), text=wrapped_text))
            
            ass_path = os.path.join(self.workspace_dir, f"captions_{idx}.ass")
            subs.save(ass_path)
            
            ass_path_abs = os.path.abspath(ass_path).replace('\\', '/')
            ass_path_ff = ass_path_abs.replace(':', '\\:')
            
            # 2. Ekstrak klip video dan bakar subtitel
            clip_path = os.path.join(self.workspace_dir, f"clip_{idx}.mp4")
            subprocess.run([
                "ffmpeg", "-y", "-ss", str(start_sec), "-i", self.video_path,
                "-t", str(tts_duration),
                "-an", # Remove original audio
                "-vf", f"subtitles='{ass_path_ff}'",
                "-c:v", "libx264", "-preset", "ultrafast",
                clip_path
            ], check=True)
            
            # 3. Gabungkan TTS + Video Tersinkron
            final_scene_path = os.path.join(self.workspace_dir, f"scene_{idx}.mp4")
            subprocess.run([
                "ffmpeg", "-y", "-i", clip_path, "-i", tts_path,
                "-c:v", "copy", "-c:a", "aac", "-map", "0:v:0", "-map", "1:a:0",
                final_scene_path
            ], check=True)
            
            merged_clips.append(final_scene_path)
            
            # Atur jarak permintaan untuk mencegah batas laju API (tier gratis Gemini mengizinkan ~15 RPM)
            if idx < len(script_data) - 1:
                time.sleep(2.5)
            
        return merged_clips
        
    def merge_all(self, clip_paths: list):
        if os.path.exists(self.final_path):
            self.log("Video penjelas sudah selesai!", 1.0)
            return self.final_path
            
        self.log("Menggabungkan video akhir...", 0.90)
        
        list_file = os.path.join(self.workspace_dir, "clips.txt")
        with open(list_file, 'w') as f:
            for cp in clip_paths:
                f.write(f"file '{os.path.basename(cp)}'\n")
                
        subprocess.run([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_file,
            "-c", "copy",
            self.final_path
        ], check=True)
        
        self.log("Video penjelas selesai!", 1.0)
        return self.final_path

    def process(self):
        try:
            self.download_video()
            self.extract_audio()
            transcript = self.transcribe_audio()
            script_data = self.generate_script(transcript)
            clips = self.extract_and_sync_clips(script_data)
            return self.merge_all(clips)
        except Exception as e:
            self.log(f"Gagal: {str(e)}", 1.0)
            raise e
