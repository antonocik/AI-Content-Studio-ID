"use client";

import { apiFetch } from "@/lib/api";
import { useState, useEffect, useRef } from "react";
import { Play, Loader2, StopCircle, LogIn, Maximize, AlertCircle, SlidersHorizontal, Download } from "lucide-react";
import Image from "next/image";
import { API_BASE_URL, WS_BASE_URL, getMediaUrl } from "@/lib/api";

const styleLabels: Record<string, string> = {
  Cinematic: "Sinematik",
  Cyberpunk: "Cyberpunk",
  "3D Render": "Render 3D",
  Anime: "Anime",
  Photorealistic: "Fotorealistis",
  Watercolor: "Cat Air",
  Claymation: "Animasi Tanah Liat",
};

export default function VideoFXPage() {
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("idle"); // idle, running, completed, error
  const [jobId, setJobId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [browserFrame, setBrowserFrame] = useState<string | null>(null);
  const [videoResult, setVideoResult] = useState<string | null>(null);
  const [style, setStyle] = useState("Cinematic");
  const [aspectRatio, setAspectRatio] = useState("16:9");

  useEffect(() => {
    let ws: WebSocket;
    if (jobId && status === "running") {
      ws = new WebSocket(`${WS_BASE_URL}/api/videofx/ws/${jobId}`);
      
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "status" || msg.type === "update" || msg.type === "full_state") {
            const data = msg.data || msg;
            if (data.status === "completed") {
              setStatus("completed");
              if (data.result) setVideoResult(data.result);
              ws.close();
            } else if (data.status === "failed") {
              setStatus("error");
              setLogs(prev => [...prev, `Error: ${data.error}`]);
              ws.close();
            }
          } else if (msg.type === "log") {
            setLogs(prev => [...prev, msg.data || msg.message]);
          } else if (msg.type === "browser_frame") {
            setBrowserFrame(msg.data);
          }
        } catch (e) {
          console.error("Kesalahan parsing pesan WebSocket:", e);
        }
      };

      ws.onerror = (e) => {
        console.error("Kesalahan WebSocket:", e);
      };
    }

    return () => {
      if (ws) ws.close();
    };
  }, [jobId, status]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setStatus("running");
    setLogs(["Mengirim tugas ke antrean otomasi..."]);
    setBrowserFrame(null);
    setVideoResult(null);

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/videofx/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, aspect_ratio: aspectRatio })
      });
      const data = await res.json();
      if (res.ok) {
        setJobId(data.job_id);
      } else {
        setStatus("error");
        setLogs(prev => [...prev, `Kesalahan: ${data.detail || "Gagal memulai tugas"}`]);
      }
    } catch (e: any) {
      setStatus("error");
      setLogs(prev => [...prev, `Permintaan gagal: ${e.message}`]);
    }
  };

  const handleStop = async () => {
    if (!jobId) return;
    try {
      await apiFetch(`${API_BASE_URL}/api/videofx/job/${jobId}`, { method: "DELETE" });
      setStatus("error");
      setLogs(prev => [...prev, "Pembuatan dibatalkan oleh pengguna."]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogin = async () => {
    try {
      await apiFetch(`${API_BASE_URL}/api/videofx/login`, { method: "POST" });
      alert("Jendela browser akan segera terbuka di komputer Anda. Silakan masuk ke Akun Google Anda di sana. Sesi Anda akan disimpan permanen, jadi Anda hanya perlu melakukannya sekali!");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500 pb-16">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Alur VideoFX</h1>
          <p className="text-zinc-400 mt-1">Hasilkan klip video berkualitas tinggi menggunakan otomasi browser Google VideoFX.</p>
        </div>
        <button onClick={handleLogin} className="btn-secondary !w-auto text-xs px-4 py-2.5 flex items-center gap-2">
          <LogIn className="h-4 w-4 text-[#66fcf1]" /> Hubungkan Akun Google
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <form onSubmit={handleGenerate} className="glass-card p-6 space-y-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider">Prompt Video</label>
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Jelaskan secara detail video yang ingin Anda hasilkan..."
                className="modern-textarea h-40"
                required
                disabled={status === "running"}
              />
            </div>
            
            <div className="space-y-4 pt-2 border-t border-white/5">
              <div className="flex items-center gap-2 text-zinc-400">
                <SlidersHorizontal className="h-4 w-4 text-[#66fcf1]" />
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-300">Opsi Lanjutan</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Gaya Visual</label>
                  <select value={style} onChange={e => setStyle(e.target.value)} disabled={status === "running"} className="modern-select text-sm py-2">
                    {["Cinematic", "Cyberpunk", "3D Render", "Anime", "Photorealistic", "Watercolor", "Claymation"].map(s => (
                      <option key={s} value={s} className="bg-[#0b0f17] text-white">{styleLabels[s] || s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">Rasio Aspek</label>
                  <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)} disabled={status === "running"} className="modern-select text-sm py-2">
                    <option value="16:9" className="bg-[#0b0f17] text-white">16:9 (Horizontal)</option>
                    <option value="9:16" className="bg-[#0b0f17] text-white">9:16 (Vertikal)</option>
                    <option value="1:1" className="bg-[#0b0f17] text-white">1:1 (Persegi)</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={status === "running"}
                className="btn-primary flex-1 !w-auto"
              >
                {status === "running" ? (
                  <><Loader2 className="h-4 w-4 animate-spin text-black" /> MENGHASILKAN...</>
                ) : (
                  <><Play className="h-4 w-4 fill-black stroke-black" /> HASILKAN VIDEO</>
                )}
              </button>
              
              {status === "running" && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-4 py-2 bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30 rounded-xl transition-all"
                  title="Hentikan Pembuatan"
                >
                  <StopCircle className="h-5 w-5" />
                </button>
              )}
            </div>
            
            {status === "error" && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-3 text-rose-300 text-sm">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
                <p>Pembuatan gagal. Periksa log atau pastikan akun Google Anda sudah masuk.</p>
              </div>
            )}
          </form>

          {/* Log */}
          <div className="glass-card p-4 space-y-2">
            <h3 className="text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider border-b border-white/5 pb-2">Log Otomasi</h3>
            <div className="bg-black/60 border border-white/5 rounded-xl p-3 font-mono text-[11px] text-zinc-400 h-48 overflow-y-auto space-y-1">
              {logs.length === 0 && <div className="text-zinc-600">Menunggu untuk dimulai...</div>}
              {logs.map((log, i) => (
                <div key={i} className="border-b border-white/5 pb-1 mb-1 last:border-0 last:pb-0 last:mb-0">
                  <span className="text-[#66fcf1] opacity-75 mr-2">{">"}</span>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="glass-card p-3 min-h-[500px] flex items-center justify-center relative overflow-hidden group">
            {status === "idle" && !videoResult && (
              <div className="text-zinc-500 flex flex-col items-center gap-3">
                <Maximize className="h-10 w-10 opacity-30" />
                <p className="text-sm font-semibold tracking-wider">MASUKKAN PROMPT UNTUK MEMULAI</p>
              </div>
            )}

            {status === "running" && !browserFrame && (
              <div className="text-[#66fcf1] flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin opacity-75" />
                <p className="text-xs font-bold tracking-widest uppercase animate-pulse">Meluncurkan Browser Otomasi...</p>
              </div>
            )}

            {status === "running" && browserFrame && (
              <div className="w-full h-full relative flex items-center justify-center bg-black rounded-xl overflow-hidden">
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-red-500/30">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-red-400 tracking-widest">OTOMASI LANGSUNG</span>
                </div>
                <Image unoptimized width={1280} height={720}
                  src={`data:image/jpeg;base64,${browserFrame}`} 
                  alt="Umpan Browser Langsung" 
                  className="w-full h-auto object-contain opacity-90 transition-opacity duration-300"
                />
              </div>
            )}
            
            {status === "completed" && videoResult && (
              <div className="w-full h-full relative flex flex-col items-center justify-center bg-black rounded-xl overflow-hidden p-4 gap-4">
                <video src={getMediaUrl(videoResult)} controls className="w-full max-h-[440px] object-contain rounded-lg" autoPlay loop />
                <a href={getMediaUrl(videoResult)} download className="btn-primary !w-auto text-xs px-5 py-2.5 flex items-center gap-2">
                  <Download className="h-4 w-4" /> Unduh Klip VideoFX
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
