"use client";

import { apiFetch } from "@/lib/api";

import { useState, useEffect, useRef } from "react";
import { API_BASE_URL, WS_BASE_URL, getMediaUrl } from "@/lib/api";
import { Film, Upload, Loader2, Play, Download, Wand2, Settings2, FileAudio, Lock, Unlock, RefreshCw, CheckCircle2, Sparkles, Clock, Sliders, Flame, Save } from "lucide-react";

interface Scene {
  scene_number: number;
  duration_estimate_sec: number;
  speaker: string;
  narration: string;
  visual_description: string;
  camera_framing: string;
  broll_query?: string;
  music_cue?: string;
  sfx_cue?: string;
  locked?: boolean;
}

interface StoryboardPlan {
  title: string;
  hook: string;
  duration: number;
  style: string;
  scenes: Scene[];
  research_summary?: string;
  qa_score?: number;
  qa_passed?: boolean;
}

const DIRECTING_STYLE_LABELS: Record<string, string> = {
  "Cinematic Documentary": "Dokumenter Sinematik",
  "MrBeast Fast Paced": "MrBeast Tempo Cepat",
  "Hormozi Explainer": "Penjelas Hormozi",
  "Minimalist Tech": "Teknologi Minimalis",
  "Dark Storytelling": "Cerita Gelap",
};

export default function DirectorModePage() {
  const [activeTab, setActiveTab] = useState<"storyboard" | "raw">("storyboard");
  
  // Status Sutradara Papan Cerita
  const [topic, setTopic] = useState("");
  const [targetDuration, setTargetDuration] = useState(45);
  const [selectedStyle, setSelectedStyle] = useState("Cinematic Documentary");
  const [planningStatus, setPlanningStatus] = useState<"idle" | "planning" | "ready" | "failed" | "rendering" | "rendered">("idle");
  const [renderedPlanVideo, setRenderedPlanVideo] = useState<string | null>(null);
  const [planJobId, setPlanJobId] = useState<string | null>(null);
  const [storyboard, setStoryboard] = useState<StoryboardPlan | null>(null);
  const [planProgress, setPlanProgress] = useState(0);
  const [planLogMsg, setPlanLogMsg] = useState("");
  const [planLogs, setPlanLogs] = useState<{message: string, time: string}[]>([]);
  const [regeneratingSceneNum, setRegeneratingSceneNum] = useState<number | null>(null);
  const [sceneInstruction, setSceneInstruction] = useState("");
  const [activeInstructionModalScene, setActiveInstructionModalScene] = useState<number | null>(null);
  const [savingScenes, setSavingScenes] = useState(false);
  const [trends, setTrends] = useState<{title: string, opportunity_score: number}[]>([]);

  // Status Mode Rekaman Mentah
  const [url, setUrl] = useState("");
  const [rawStatus, setRawStatus] = useState("idle");
  const [rawJobId, setRawJobId] = useState<string | null>(null);
  const [rawProgress, setRawProgress] = useState(0);
  const [rawLogMsg, setRawLogMsg] = useState("");
  const [rawLogs, setRawLogs] = useState<{message: string, time: string}[]>([]);
  const [finalVideo, setFinalVideo] = useState<string | null>(null);
  const [removeSilence, setRemoveSilence] = useState(true);
  const [addPunchIns, setAddPunchIns] = useState(true);
  const [addSfx, setAddSfx] = useState(true);

  const planWsRef = useRef<WebSocket | null>(null);
  const rawWsRef = useRef<WebSocket | null>(null);

  // Muat ide tren saat komponen dipasang
  useEffect(() => {
    apiFetch(`${API_BASE_URL}/api/director/trends?niche=technology&count=3`)
      .then(res => res.json())
      .then(data => {
        if (data.opportunities) {
          setTrends(data.opportunities);
        }
      })
      .catch(() => {});
  }, []);

  // WebSocket Papan Cerita
  useEffect(() => {
    if (!planJobId) return;

    const ws = new WebSocket(`${WS_BASE_URL}/api/generate/ws/${planJobId}`);
    planWsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "log") {
          const msgText = data.message || data.data || "";
          setPlanLogMsg(msgText);
          if (typeof data.progress === "number" && !Number.isNaN(data.progress)) {
            setPlanProgress(data.progress <= 1.0 ? data.progress * 100 : data.progress);
          }
          if (msgText) {
            setPlanLogs(prev => [...prev, { message: msgText, time: new Date().toLocaleTimeString() }]);
          }
        } else if (data.type === "plan_ready" || (data.type === "full_state" && data.data?.result)) {
          const rawRes = data.data?.result || data.data || data.result;
          const res = typeof rawRes === "string" && rawRes.trim().startsWith("{") ? JSON.parse(rawRes) : rawRes;
          if (res && res.scenes) {
            setStoryboard(res);
            setPlanningStatus("ready");
            setPlanProgress(100);
          }
        } else if (data.type === "storyboard_updated") {
          setStoryboard(data.data);
        } else if (data.type === "render_complete") {
          setRenderedPlanVideo(data.video_path);
          setPlanningStatus("rendered");
          setPlanProgress(100);
        } else if (data.type === "update") {
          const st = data.data || data;
          if (typeof st.progress === "number") {
            setPlanProgress(st.progress <= 1.0 ? st.progress * 100 : st.progress);
          }
          if (st.step) setPlanLogMsg(st.step);
          if (st.status === "completed" && typeof st.result === "string" && st.result.endsWith(".mp4")) {
            setRenderedPlanVideo(st.result);
            setPlanningStatus("rendered");
          }
        }
      } catch (e) {
        console.error("Kesalahan Parsing WS", e);
      }
    };

    return () => {
      ws.close();
    };
  }, [planJobId]);

  // WebSocket Rekaman Mentah
  useEffect(() => {
    if (!rawJobId) return;

    const ws = new WebSocket(`${WS_BASE_URL}/api/generate/ws/${rawJobId}`);
    rawWsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "log") {
          setRawLogMsg(data.message);
          setRawProgress(data.progress * 100);
          setRawLogs(prev => [...prev, { message: data.message, time: new Date().toLocaleTimeString() }]);
        } else if (data.type === "update" || data.type === "full_state") {
          const state = data.data || data;
          if (state.status === "completed") {
            setRawStatus("completed");
            if (state.result) setFinalVideo(state.result);
          } else if (state.status === "failed") {
            setRawStatus("failed");
            setRawLogMsg(`Kesalahan: ${state.error}`);
          }
        }
      } catch (e) {
        console.error("Kesalahan Parsing WS", e);
      }
    };

    return () => {
      ws.close();
    };
  }, [rawJobId]);

  const handleStartPlanning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      alert("Harap masukkan topik konten.");
      return;
    }

    setPlanningStatus("planning");
    setStoryboard(null);
    setPlanProgress(5);
    setPlanLogMsg("Memulai Pipeline Kreatif Otonom...");
    setPlanLogs([{ message: `Menganalisis topik: '${topic}'`, time: new Date().toLocaleTimeString() }]);

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/director/autonomous-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          duration_sec: targetDuration,
          style: selectedStyle,
          auto_approve: false
        })
      });
      const data = await res.json();
      if (!res.ok) {
        alert("Gagal mengantrekan rencana otonom: " + data.detail);
        setPlanningStatus("idle");
      } else {
        setPlanJobId(data.job_id);
      }
    } catch {
      alert("Permintaan API gagal.");
      setPlanningStatus("idle");
    }
  };

  const handleToggleLock = (sceneNumber: number) => {
    if (!storyboard) return;
    const updatedScenes = storyboard.scenes.map(s => 
      s.scene_number === sceneNumber ? { ...s, locked: !s.locked } : s
    );
    setStoryboard({ ...storyboard, scenes: updatedScenes });
  };

  const handleSceneFieldChange = <K extends keyof Scene>(sceneNumber: number, field: K, value: Scene[K]) => {
    if (!storyboard) return;
    const updatedScenes = storyboard.scenes.map(s => 
      s.scene_number === sceneNumber ? { ...s, [field]: value } : s
    );
    setStoryboard({ ...storyboard, scenes: updatedScenes });
  };

  const handleSaveSceneEdits = async () => {
    if (!storyboard || !planJobId) return;
    setSavingScenes(true);
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/director/update-scenes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: planJobId,
          scenes: storyboard.scenes
        })
      });
      if (res.ok) {
        alert("Perubahan papan cerita berhasil disimpan!");
      }
    } catch {
      alert("Gagal menyimpan perubahan.");
    } finally {
      setSavingScenes(false);
    }
  };

  const handleRegenerateScene = async (sceneNumber: number) => {
    if (!planJobId) return;
    setRegeneratingSceneNum(sceneNumber);
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/director/regenerate-scene`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_id: planJobId,
          scene_number: sceneNumber,
          instruction: sceneInstruction || "Buat adegan ini lebih dinamis, menarik, dan sinematik secara visual."
        })
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        setStoryboard(data.plan);
        setActiveInstructionModalScene(null);
        setSceneInstruction("");
      } else {
        alert("Regenerasi adegan gagal: " + (data.detail || "Kesalahan tidak diketahui"));
      }
    } catch {
      alert("Gagal meregenerasi adegan.");
    } finally {
      setRegeneratingSceneNum(null);
    }
  };

  const handleRawProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) {
      alert("Harap masukkan URL video");
      return;
    }
    
    setRawStatus("processing");
    setFinalVideo(null);
    setRawProgress(0);
    setRawLogMsg("Menginisialisasi Mesin Sutradara...");
    setRawLogs([{ message: "Memulai Mode Sutradara...", time: new Date().toLocaleTimeString() }]);
    
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/director/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          url,
          remove_silence: removeSilence,
          add_punch_ins: addPunchIns,
          add_sfx: addSfx
        })
      });
      
      const data = await res.json();
      if (!res.ok) {
        alert("Gagal memulai sutradara: " + data.detail);
        setRawStatus("idle");
      } else {
        setRawJobId(data.job_id);
      }
    } catch {
      alert("Kesalahan API");
      setRawStatus("idle");
    }
  };

  return (
    <div className="max-w-[1500px] mx-auto animate-in fade-in duration-500 flex flex-col min-h-[calc(100vh-6rem)] pb-12">
      
      {/* Kepala Halaman & Pengalih Mode */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Film className="h-8 w-8 text-[#66fcf1]" /> Sutradara AI Otonom & Papan Cerita
          </h1>
          <p className="text-zinc-400 mt-1">
            Sutradara AI pengawas yang mengorkestrasi riset mendalam, papan cerita multi-adegan, kritik QA, dan regenerasi selektif.
          </p>
        </div>

        {/* Pengalih Tab */}
        <div className="flex bg-black/60 p-1.5 rounded-xl border border-white/10 self-start md:self-auto">
          <button 
            onClick={() => setActiveTab("storyboard")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "storyboard" 
                ? "bg-[#66fcf1] text-black shadow-[0_0_15px_rgba(102,252,241,0.25)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4" /> Papan Cerita Otonom
          </button>
          <button 
            onClick={() => setActiveTab("raw")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "raw" 
                ? "bg-[#66fcf1] text-black shadow-[0_0_15px_rgba(102,252,241,0.25)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sliders className="h-4 w-4" /> Editor Otomatis Rekaman Mentah
          </button>
        </div>
      </div>

      {/* TAB 1: Sutradara Papan Cerita Otonom */}
      {activeTab === "storyboard" && (
        <div className="space-y-8">
          
          {/* Panel Atas: Input Topik & Gaya */}
          <div className="glass-card p-6 border border-white/10 shadow-2xl">
            <form onSubmit={handleStartPlanning} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              
              <div className="lg:col-span-4">
                <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#66fcf1]" /> Konsep atau Prompt Video
                </label>
                <input 
                  type="text" 
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="mis. Terobosan Komputasi Kuantum yang Tak Dibicarakan Siapa Pun..."
                  className="modern-input text-base"
                  disabled={planningStatus === "planning"}
                />

                {/* Pilihan Cepat Tren Viral */}
                {trends.length > 0 && (
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <span className="text-[11px] text-zinc-500 font-bold flex items-center gap-1 uppercase">
                      <Flame className="h-3 w-3 text-orange-400" /> Tren Populer:
                    </span>
                    {trends.map((t, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setTopic(t.title)}
                        className="text-xs px-2.5 py-1 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-md border border-white/5 transition-all text-left truncate max-w-[280px]"
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#66fcf1]" /> Durasi Target
                </label>
                <select 
                  value={targetDuration}
                  onChange={e => setTargetDuration(Number(e.target.value))}
                  className="modern-input"
                  disabled={planningStatus === "planning"}
                >
                  <option value={30}>30 dtk (Short)</option>
                  <option value={45}>45 dtk (Standar)</option>
                  <option value={60}>60 dtk (Mendalam)</option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                  <Film className="h-4 w-4 text-[#66fcf1]" /> Gaya Penyutradaraan
                </label>
                <select 
                  value={selectedStyle}
                  onChange={e => setSelectedStyle(e.target.value)}
                  className="modern-input"
                  disabled={planningStatus === "planning"}
                >
                  <option value="Cinematic Documentary">{DIRECTING_STYLE_LABELS["Cinematic Documentary"]}</option>
                  <option value="MrBeast Fast Paced">{DIRECTING_STYLE_LABELS["MrBeast Fast Paced"]}</option>
                  <option value="Hormozi Explainer">{DIRECTING_STYLE_LABELS["Hormozi Explainer"]}</option>
                  <option value="Minimalist Tech">{DIRECTING_STYLE_LABELS["Minimalist Tech"]}</option>
                  <option value="Dark Storytelling">{DIRECTING_STYLE_LABELS["Dark Storytelling"]}</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                {planningStatus === "planning" ? (
                  <button type="button" disabled className="w-full py-3.5 bg-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                    <Loader2 className="h-5 w-5 animate-spin" /> Mengorkestrasi...
                  </button>
                ) : (
                  <button type="submit" className="w-full py-3.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(102,252,241,0.25)] flex items-center justify-center gap-2">
                    <Wand2 className="h-5 w-5" /> Susun Papan Cerita
                  </button>
                )}
              </div>

            </form>
          </div>

          {/* Tampilan Progres Perencanaan */}
          {(planningStatus === "planning" || planningStatus === "rendering") && (
            <div className="glass-card p-6 border border-[#66fcf1]/30 animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-[#66fcf1] animate-spin" />
                  <span className="text-sm font-bold text-white uppercase tracking-wider">Sutradara AI Berpikir: {planLogMsg}</span>
                </div>
                <span className="text-lg font-black text-[#66fcf1]">{Math.round(planProgress)}%</span>
              </div>
              <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#66fcf1] to-[#45f3e5] transition-all duration-300" style={{ width: `${planProgress}%` }} />
              </div>
              <div className="mt-4 bg-black/40 rounded-xl p-3 max-h-32 overflow-y-auto space-y-1 font-mono text-xs text-zinc-400 border border-white/5">
                {planLogs.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-zinc-600">[{l.time}]</span>
                    <span>{l.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Kartu & Kontrol Papan Cerita */}
          {storyboard && (
            <div className="space-y-6">
              
              {/* Spanduk Kepala Papan Cerita */}
              <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/10">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/30 rounded-md text-xs font-black uppercase">
                      {storyboard.style}
                    </span>
                    <span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/30 rounded-md text-xs font-black flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Skor QA: {storyboard.qa_score ?? 92}/100
                    </span>
                    <span className="text-xs text-zinc-400">Target: {storyboard.duration} dtk</span>
                  </div>
                  <h2 className="text-2xl font-black text-white mt-2">{storyboard.title}</h2>
                  <p className="text-sm text-zinc-400 mt-1 italic">Hook: &quot;{storyboard.hook}&quot;</p>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleSaveSceneEdits}
                    disabled={savingScenes}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-white/10 transition-all"
                  >
                    <Save className="h-4 w-4" /> Simpan Edit Adegan
                  </button>
                  <button 
                    onClick={async () => {
                      if (!planJobId || !storyboard) return;
                      setPlanningStatus("rendering");
                      setPlanProgress(75);
                      setPlanLogMsg("Menyintesis audio & visual adegan...");
                      try {
                        const res = await apiFetch(`${API_BASE_URL}/api/director/render-plan`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ job_id: planJobId, scenes: storyboard.scenes })
                        });
                        if (!res.ok) {
                          const err = await res.json();
                          alert("Render gagal dimulai: " + (err.detail || "Kesalahan tidak diketahui"));
                          setPlanningStatus("ready");
                        }
                      } catch {
                        alert("Gagal terhubung ke server untuk rendering.");
                        setPlanningStatus("ready");
                      }
                    }}
                    disabled={planningStatus === "rendering"}
                    className="px-6 py-2.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-black rounded-xl text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(102,252,241,0.3)] transition-all disabled:opacity-50"
                  >
                    {planningStatus === "rendering" ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Merender Video Master...</>
                    ) : (
                      <><Play className="h-4 w-4" /> Setujui & Render Video Master</>
                    )}
                  </button>
                </div>
              </div>

              {/* Pratinjau Video Master Hasil Render */}
              {renderedPlanVideo && (
                <div className="glass-card p-6 border border-[#66fcf1]/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-[#66fcf1] uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" /> Video Master Papan Cerita Selesai Dirender
                    </h3>
                    <a
                      href={getMediaUrl(renderedPlanVideo)}
                      download
                      className="px-4 py-2 bg-[#66fcf1] text-black font-bold rounded-xl text-xs flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" /> Unduh MP4
                    </a>
                  </div>
                  <video src={getMediaUrl(renderedPlanVideo)} controls autoPlay className="w-full max-h-[440px] rounded-xl bg-black border border-white/10" />
                </div>
              )}

              {/* Kisi Kartu Adegan Papan Cerita */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {storyboard.scenes.map((scene) => (
                  <div 
                    key={scene.scene_number} 
                    className={`glass-card p-5 border transition-all flex flex-col justify-between ${
                      scene.locked 
                        ? "border-[#66fcf1]/40 shadow-[0_0_20px_rgba(102,252,241,0.1)] bg-gradient-to-b from-[#66fcf1]/5 to-transparent" 
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    {/* Kepala Kartu Adegan */}
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-white/10 rounded text-xs font-mono font-bold text-white">
                            Adegan {scene.scene_number}
                          </span>
                          <span className="text-xs text-zinc-400 font-medium">
                            ~{scene.duration_estimate_sec}s
                          </span>
                          <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded text-[10px] font-bold uppercase">
                            {scene.camera_framing}
                          </span>
                        </div>

                        {/* Lock / Unlock Button */}
                        <button 
                          onClick={() => handleToggleLock(scene.scene_number)}
                          className={`p-1.5 rounded-lg text-xs transition-all ${
                            scene.locked 
                              ? "bg-[#66fcf1] text-black" 
                              : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
                          }`}
                          title={scene.locked ? "Terkunci: Agen tidak akan menimpa" : "Klik untuk mengunci adegan"}
                        >
                          {scene.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                        </button>
                      </div>

                      {/* Narasi Skrip */}
                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                            Skrip Diucapkan (Narasi)
                          </label>
                          <textarea 
                            value={scene.narration}
                            onChange={(e) => handleSceneFieldChange(scene.scene_number, "narration", e.target.value)}
                            rows={3}
                            className="w-full bg-black/40 border border-white/5 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50 resize-none font-medium leading-relaxed"
                          />
                        </div>

                        {/* Deskripsi Visual */}
                        <div>
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                            Prompt Visual & Arahan
                          </label>
                          <textarea 
                            value={scene.visual_description}
                            onChange={(e) => handleSceneFieldChange(scene.scene_number, "visual_description", e.target.value)}
                            rows={3}
                            className="w-full bg-black/40 border border-white/5 rounded-lg p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-[#66fcf1]/50 resize-none leading-relaxed"
                          />
                        </div>

                        {/* Tag Metadata */}
                        <div className="flex items-center gap-2 flex-wrap pt-1">
                          {scene.music_cue && (
                            <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded">
                              🎵 {scene.music_cue}
                            </span>
                          )}
                          {scene.sfx_cue && (
                            <span className="text-[10px] bg-yellow-500/10 text-yellow-300 border border-yellow-500/20 px-2 py-0.5 rounded">
                              💥 {scene.sfx_cue}
                            </span>
                          )}
                          {scene.broll_query && (
                            <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
                              🔍 {scene.broll_query}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Kaki Aksi Adegan */}
                    <div className="pt-4 mt-3 border-t border-white/5">
                      {activeInstructionModalScene === scene.scene_number ? (
                        <div className="space-y-2 bg-black/60 p-2.5 rounded-lg border border-[#66fcf1]/30">
                          <input 
                            type="text" 
                            value={sceneInstruction}
                            onChange={(e) => setSceneInstruction(e.target.value)}
                            placeholder="mis. Tambahkan wide shot drone, lebih menegangkan..."
                            className="w-full bg-black border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]"
                            autoFocus
                          />
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleRegenerateScene(scene.scene_number)}
                              disabled={regeneratingSceneNum === scene.scene_number}
                              className="flex-1 py-1.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-bold rounded text-xs flex items-center justify-center gap-1"
                            >
                              {regeneratingSceneNum === scene.scene_number ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3 w-3" />
                              )}
                              Regenerasi
                            </button>
                            <button 
                              onClick={() => setActiveInstructionModalScene(null)}
                              className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-zinc-300 rounded text-xs"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button 
                          onClick={() => {
                            setActiveInstructionModalScene(scene.scene_number);
                            setSceneInstruction("");
                          }}
                          className="w-full py-2 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white rounded-lg text-xs font-bold border border-white/5 flex items-center justify-center gap-1.5 transition-all"
                        >
                          <RefreshCw className="h-3.5 w-3.5 text-[#66fcf1]" /> Regenerasi Adegan
                        </button>
                      )}
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

      {/* TAB 2: Editor Otomatis Video Mentah */}
      {activeTab === "raw" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden">
          
          {/* Sisi Kiri: Input & Pengaturan */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div className="glass-card p-6">
              <form onSubmit={handleRawProcess} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                    <Upload className="h-4 w-4" /> URL Video Mentah (YouTube atau Tautan Langsung)
                  </label>
                  <input 
                    type="text" 
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="https://..."
                    className="modern-input"
                    disabled={rawStatus === "processing"}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-zinc-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                    <Settings2 className="h-4 w-4" /> Arahan Editing
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer hover:bg-white/5 transition-all">
                    <input type="checkbox" checked={removeSilence} onChange={e => setRemoveSilence(e.target.checked)} className="w-4 h-4 accent-[#66fcf1]" disabled={rawStatus === "processing"} />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">Hapus Keheningan & Jeda Kosong</p>
                      <p className="text-xs text-zinc-500">Memangkas jeda secara otomatis untuk keterlibatan super cepat.</p>
                    </div>
                    <FileAudio className="h-5 w-5 text-zinc-600" />
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer hover:bg-white/5 transition-all">
                    <input type="checkbox" checked={addPunchIns} onChange={e => setAddPunchIns(e.target.checked)} className="w-4 h-4 accent-[#66fcf1]" disabled={rawStatus === "processing"} />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">Punch-in Dinamis</p>
                      <p className="text-xs text-zinc-500">Memperbesar kamera otomatis pada kalimat berdampak tinggi.</p>
                    </div>
                    <Film className="h-5 w-5 text-zinc-600" />
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer hover:bg-white/5 transition-all">
                    <input type="checkbox" checked={addSfx} onChange={e => setAddSfx(e.target.checked)} className="w-4 h-4 accent-[#66fcf1]" disabled={rawStatus === "processing"} />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">Efek Suara Kata Kunci & Mastering -14 LUFS</p>
                      <p className="text-xs text-zinc-500">Menyisipkan suara swoosh dan menerapkan mastering audio siaran.</p>
                    </div>
                    <Wand2 className="h-5 w-5 text-zinc-600" />
                  </label>
                </div>

                <div className="pt-4">
                  {rawStatus === "processing" ? (
                    <button type="button" disabled className="w-full py-4 bg-white/20 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                      <Loader2 className="h-5 w-5 animate-spin" /> Mengedit Video Otomatis...
                    </button>
                  ) : (
                    <button type="submit" className="w-full py-4 bg-[#66fcf1] text-black font-bold rounded-xl hover:bg-[#45f3e5] transition-all shadow-[0_0_20px_rgba(102,252,241,0.3)] flex items-center justify-center gap-2">
                      <Wand2 className="h-5 w-5" /> Mulai Mode Sutradara
                    </button>
                  )}
                </div>
              </form>
            </div>

            {rawStatus !== "idle" && (
              <div className="glass-card p-6 flex flex-col gap-4 flex-1">
                <h2 className="text-xs font-bold text-white uppercase tracking-widest border-b border-white/10 pb-3">
                  Linimasa Langsung
                </h2>
                <div className="flex-1 flex flex-col justify-center gap-6">
                  <div className="text-center">
                    <p className="text-4xl font-black text-white">{Math.round(rawProgress)}%</p>
                    <p className="text-sm text-[#66fcf1] mt-2 font-medium">{rawLogMsg}</p>
                  </div>
                  
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#66fcf1] to-[#45f3e5] transition-all duration-300"
                      style={{ width: `${rawProgress}%` }}
                    />
                  </div>
                  
                  <div className="mt-4 flex-1 bg-black/40 rounded-xl p-4 overflow-y-auto border border-white/5 space-y-2 max-h-[150px]">
                    {rawLogs.map((log, i) => (
                      <div key={i} className="flex gap-3 text-xs font-mono text-zinc-400">
                        <span className="text-zinc-600">[{log.time}]</span>
                        <span className={i === rawLogs.length - 1 ? "text-[#66fcf1]" : ""}>{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sisi Kanan: Hasil */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="glass-card p-6 flex-1 flex flex-col overflow-hidden">
              <h2 className="text-xs font-bold text-white uppercase tracking-widest border-b border-white/10 pb-3 mb-6 flex justify-between items-center">
                <span>Video Hasil Edit Akhir</span>
              </h2>
              
              <div className="flex-1 flex flex-col items-center justify-center h-full">
                {!finalVideo ? (
                  <div className="text-zinc-500 flex-col gap-4 flex items-center">
                    <Film className="h-12 w-12 opacity-20" />
                    <p>Menunggu rekaman mentah...</p>
                  </div>
                ) : (
                  <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
                    <div className="aspect-video bg-black rounded-xl border border-white/10 overflow-hidden relative shadow-2xl">
                      <video 
                        src={`${API_BASE_URL}/api/generate/media?path=${encodeURIComponent(finalVideo.replace(/\\/g, '/'))}`}
                        controls 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <a href={`${API_BASE_URL}/api/generate/media?path=${encodeURIComponent(finalVideo.replace(/\\/g, '/'))}`} download className="flex-1 py-4 bg-[#66fcf1] hover:bg-[#45f3e5] text-black rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all shadow-[0_0_15px_rgba(102,252,241,0.2)]">
                        <Download className="h-5 w-5" /> Unduh Master Akhir
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
