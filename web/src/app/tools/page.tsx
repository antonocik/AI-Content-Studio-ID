"use client";

import { apiFetch } from "@/lib/api";

import { useState } from "react";
import { Type, Crop, Mic, Upload, Download, Loader2 } from "lucide-react";
import { API_BASE_URL, getMediaUrl } from "@/lib/api";

export default function ToolsPage() {
  // Status Takarir
  const [captionFile, setCaptionFile] = useState<File | null>(null);
  const [captionStyle, setCaptionStyle] = useState("Podcast");
  const [captionLang] = useState("English");
  const [captionStatus, setCaptionStatus] = useState("idle");
  const [captionResult, setCaptionResult] = useState("");

  // Status Rasio Aspek
  const [arFile, setArFile] = useState<File | null>(null);
  const [targetAr, setTargetAr] = useState("9:16");
  const [arStatus, setArStatus] = useState("idle");
  const [arResult, setArResult] = useState("");

  // Status TTS
  const [ttsText, setTtsText] = useState("");
  const [ttsVoice, setTtsVoice] = useState("Kore");
  const [ttsStatus, setTtsStatus] = useState("idle");
  const [ttsResult, setTtsResult] = useState("");

  const handleCaption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captionFile) return;
    setCaptionStatus("loading");
    
    const formData = new FormData();
    formData.append("file", captionFile);
    formData.append("style", captionStyle);
    formData.append("language", captionLang);

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/tools/caption`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Pembuatan takarir gagal.");
      setCaptionResult(data.path.replace(/\\/g, "/"));
      setCaptionStatus("done");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Pembuatan takarir gagal.");
      setCaptionStatus("idle");
    }
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arFile) return;
    setArStatus("loading");
    
    const formData = new FormData();
    formData.append("file", arFile);
    formData.append("target_ar", targetAr);

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/tools/convert`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Konversi gagal.");
      setArResult(data.path.replace(/\\/g, "/"));
      setArStatus("done");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Konversi gagal.");
      setArStatus("idle");
    }
  };

  const handleTTS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttsText) return;
    setTtsStatus("loading");

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/tools/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ttsText, voice: ttsVoice })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Pembuatan TTS gagal.");
      setTtsResult(data.path.replace(/\\/g, "/"));
      setTtsStatus("done");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Pembuatan TTS gagal.");
      setTtsStatus("idle");
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Alat Video</h1>
        <p className="text-zinc-400 mt-1">Utilitas mandiri untuk manipulasi audio dan video secara cepat.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Alat 1: Pembuat Takarir Otomatis */}
        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-blue-500/20 text-blue-400">
              <Type className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Pembuat Takarir Otomatis</h2>
              <p className="text-xs text-zinc-400">Bakar subtitel animasi ke video apa pun</p>
            </div>
          </div>

          <form onSubmit={handleCaption} className="space-y-4 flex-1 flex flex-col">
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Video Sumber</label>
                <div className="relative">
                  <input type="file" accept="video/mp4" onChange={e => setCaptionFile(e.target.files?.[0] || null)} className="hidden" id="cap-file" />
                  <label htmlFor="cap-file" className="flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-white/20 hover:border-white/50 hover:bg-white/5 transition-all cursor-pointer text-sm font-medium text-zinc-300">
                    <Upload className="h-4 w-4" /> {captionFile ? captionFile.name : 'Unggah MP4...'}
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Gaya</label>
                <select value={captionStyle} onChange={e => setCaptionStyle(e.target.value)} className="modern-select">
                  <option className="bg-black" value="Hormozi">Gaya Hormozi</option>
                  <option className="bg-black" value="Podcast">Gaya Podcast</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-auto">
              {captionStatus === "loading" ? (
                <button disabled className="w-full py-3 bg-white/20 text-white font-bold rounded-xl flex justify-center items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Memproses...
                </button>
              ) : captionStatus === "done" ? (
                <a href={getMediaUrl(captionResult)} download className="w-full py-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold rounded-xl flex justify-center items-center gap-2 hover:bg-emerald-500/30 transition-all">
                  <Download className="h-5 w-5" /> Unduh Hasil
                </a>
              ) : (
                <button type="submit" className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  Buat Takarir
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Alat 2: Konverter Rasio */}
        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-fuchsia-500/20 text-fuchsia-400">
              <Crop className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Konverter Rasio</h2>
              <p className="text-xs text-zinc-400">Ubah ukuran video untuk TikTok / YouTube</p>
            </div>
          </div>

          <form onSubmit={handleConvert} className="space-y-4 flex-1 flex flex-col">
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Video Sumber</label>
                <div className="relative">
                  <input type="file" accept="video/mp4" onChange={e => setArFile(e.target.files?.[0] || null)} className="hidden" id="ar-file" />
                  <label htmlFor="ar-file" className="flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-white/20 hover:border-white/50 hover:bg-white/5 transition-all cursor-pointer text-sm font-medium text-zinc-300">
                    <Upload className="h-4 w-4" /> {arFile ? arFile.name : 'Unggah MP4...'}
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Rasio Target</label>
                <select value={targetAr} onChange={e => setTargetAr(e.target.value)} className="modern-select">
                  <option className="bg-black" value="9:16">9:16 (TikTok / Shorts)</option>
                  <option className="bg-black" value="16:9">16:9 (YouTube)</option>
                  <option className="bg-black" value="1:1">1:1 (Instagram)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-auto">
              {arStatus === "loading" ? (
                <button disabled className="w-full py-3 bg-white/20 text-white font-bold rounded-xl flex justify-center items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Memproses...
                </button>
              ) : arStatus === "done" ? (
                <a href={getMediaUrl(arResult)} download className="w-full py-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold rounded-xl flex justify-center items-center gap-2 hover:bg-emerald-500/30 transition-all">
                  <Download className="h-5 w-5" /> Unduh Hasil
                </a>
              ) : (
                <button type="submit" className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  Konversi Rasio
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Alat 3: Generator TTS */}
        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-amber-500/20 text-amber-400">
              <Mic className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Suara AI (TTS)</h2>
              <p className="text-xs text-zinc-400">Hasilkan sulih suara berkualitas studio</p>
            </div>
          </div>

          <form onSubmit={handleTTS} className="space-y-4 flex-1 flex flex-col">
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Skrip</label>
                <textarea 
                  value={ttsText} 
                  onChange={e => setTtsText(e.target.value)} 
                  className="modern-input min-h-[120px] resize-y" 
                  placeholder="Masukkan teks untuk diucapkan..." 
                  required 
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">Profil Suara</label>
                <select value={ttsVoice} onChange={e => setTtsVoice(e.target.value)} className="modern-select">
                  <option className="bg-black" value="Kore">Kore (Pria Standar)</option>
                  <option className="bg-black" value="Aoede">Aoede (Wanita Standar)</option>
                  <option className="bg-black" value="Charon">Charon (Pria Berat/Serak)</option>
                  <option className="bg-black" value="Fenrir">Fenrir (Pria Antusias)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-auto">
              {ttsStatus === "loading" ? (
                <button disabled className="w-full py-3 bg-white/20 text-white font-bold rounded-xl flex justify-center items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Menghasilkan...
                </button>
              ) : ttsStatus === "done" ? (
                <div className="space-y-3">
                  <audio controls className="w-full h-10" src={getMediaUrl(ttsResult)} />
                  <a href={getMediaUrl(ttsResult)} download className="w-full py-2 bg-white/10 text-white border border-white/20 text-sm font-bold rounded-lg flex justify-center items-center gap-2 hover:bg-white/20 transition-all">
                    <Download className="h-4 w-4" /> Unduh Audio
                  </a>
                </div>
              ) : (
                <button type="submit" className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  Buat Audio
                </button>
              )}
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
