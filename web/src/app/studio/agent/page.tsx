"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, API_BASE_URL } from "@/lib/api";
import {
  Brain,
  TrendingUp,
  Search,
  Sparkles,
  Image as ImageIcon,
  Share2,
  Cpu,
  ExternalLink,
  CheckCircle2,
  Copy,
  RefreshCw,
  Wrench,
  BarChart3,
  Plus,
} from "lucide-react";

type TabId = "trends" | "packaging" | "omnichannel" | "brain" | "telemetry";

export default function IntelligenceHubPage() {
  const [activeTab, setActiveTab] = useState<TabId>("trends");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  // Tren & Riset
  const [niche, setNiche] = useState("AI & Technology");
  const [region, setRegion] = useState("Global");
  const [trends, setTrends] = useState<any[]>([]);
  const [researchTopic, setResearchTopic] = useState("");
  const [researchLedger, setResearchLedger] = useState<any | null>(null);

  // Lab Kemasan & Thumbnail
  const [pkgTopic, setPkgTopic] = useState("");
  const [pkgNiche, setPkgNiche] = useState("Tech & AI");
  const [pkgSummary, setPkgSummary] = useState("");
  const [packaging, setPackaging] = useState<any | null>(null);

  // Pabrik Omnikanal 1-ke-10
  const [omniTopic, setOmniTopic] = useState("");
  const [omniScript, setOmniScript] = useState("");
  const [omniPack, setOmniPack] = useState<any | null>(null);

  // Otak Performa Kanal
  const [brain, setBrain] = useState<any | null>(null);
  const [snapTitle, setSnapTitle] = useState("");
  const [snapViews, setSnapViews] = useState("15000");
  const [snapCtr, setSnapCtr] = useState("8.4");
  const [snapRet, setSnapRet] = useState("68");
  const [snapStyle, setSnapStyle] = useState("Cinematic Documentary");

  // Telemetri & MCP
  const [telemetry, setTelemetry] = useState<any | null>(null);
  const [mcpTools, setMcpTools] = useState<any[]>([]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1600);
  };

  const loadTelemetryAndBrain = async () => {
    try {
      const [telRes, mcpRes, brainRes] = await Promise.all([
        apiFetch(`${API_BASE_URL}/api/intelligence/telemetry`),
        apiFetch(`${API_BASE_URL}/api/intelligence/mcp/tools`),
        apiFetch(`${API_BASE_URL}/api/intelligence/brain`),
      ]);
      if (telRes.ok) setTelemetry(await telRes.json());
      if (mcpRes.ok) {
        const d = await mcpRes.json();
        setMcpTools(d.tools || []);
      }
      if (brainRes.ok) setBrain(await brainRes.json());
    } catch {
      // Pemuatan awal tanpa memblokir
    }
  };

  useEffect(() => {
    loadTelemetryAndBrain();
  }, []);

  const runTrends = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/intelligence/trends`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, region, count: 4, live_grounding: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal memindai tren");
      setTrends(data.opportunities || []);
    } catch (e: any) {
      setError(e.message || "Penemuan tren gagal");
    } finally {
      setLoading(false);
    }
  };

  const runResearch = async (topicOverride?: string) => {
    const target = (topicOverride ?? researchTopic).trim();
    if (!target) return;
    setResearchTopic(target);
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/intelligence/research`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: target, live_grounding: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Riset gagal");
      setResearchLedger(data);
    } catch (e: any) {
      setError(e.message || "Riset gagal");
    } finally {
      setLoading(false);
    }
  };

  const runPackaging = async () => {
    if (!pkgTopic.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/intelligence/packaging`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: pkgTopic,
          niche: pkgNiche,
          script_summary: pkgSummary,
          platform: "YouTube",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Pembuatan kemasan gagal");
      setPackaging(data);
    } catch (e: any) {
      setError(e.message || "Pembuatan kemasan gagal");
    } finally {
      setLoading(false);
    }
  };

  const runRepurpose = async () => {
    if (!omniTopic.trim() || !omniScript.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/intelligence/repurpose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: omniTopic, script_text: omniScript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Penggunaan ulang gagal");
      setOmniPack(data);
    } catch (e: any) {
      setError(e.message || "Penggunaan ulang omnikanal gagal");
    } finally {
      setLoading(false);
    }
  };

  const saveSnapshot = async () => {
    if (!snapTitle.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/intelligence/brain/snapshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "youtube",
          video_id: `vid_${Date.now()}`,
          title: snapTitle,
          views: parseInt(snapViews || "0", 10),
          ctr: parseFloat(snapCtr || "0"),
          avg_retention: parseFloat(snapRet || "0"),
          style: snapStyle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal merekam snapshot");
      setBrain(data.brain);
      setSnapTitle("");
    } catch (e: any) {
      setError(e.message || "Penyimpanan snapshot gagal");
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: "trends", label: "Tren & Riset", icon: TrendingUp },
    { id: "packaging", label: "Lab Thumbnail", icon: ImageIcon },
    { id: "omnichannel", label: "Omnikanal 1→10", icon: Share2 },
    { id: "brain", label: "Otak Kanal", icon: Brain },
    { id: "telemetry", label: "Model & MCP", icon: Cpu },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Kepala Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-black text-white tracking-tight">Pusat Intelijen AI</h1>
            <span className="px-2 py-0.5 rounded-md bg-[#66fcf1]/15 border border-[#66fcf1]/40 text-xs font-black text-[#66fcf1]">
              v3.0
            </span>
          </div>
          <p className="text-zinc-400 mt-1 text-sm">
            Riset berbasis web langsung, lab thumbnail CTR, pabrik omnikanal 1-ke-10, dan pembelajaran kanal tertutup.
          </p>
        </div>

        {telemetry && (
          <div className="flex flex-wrap items-center gap-3 text-xs bg-zinc-900/80 border border-white/10 rounded-xl px-4 py-2.5">
            <span className="text-zinc-400">
              Encoder: <strong className="text-[#66fcf1] font-mono">{telemetry.hardware_encoder}</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">
              Hit Cache: <strong className="text-emerald-400">{telemetry.cache_hits ?? 0}</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">
              Panggilan: <strong className="text-white">{telemetry.total_calls}</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">
              Estimasi Biaya: <strong className="text-emerald-400">${telemetry.total_estimated_cost_usd}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Bilah Tab */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 bg-zinc-950/75 p-1.5 rounded-2xl border border-white/10">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                setError("");
                if (t.id === "telemetry" || t.id === "brain") loadTelemetryAndBrain();
              }}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                active
                  ? "bg-[#66fcf1] text-black shadow-[0_0_18px_rgba(102,252,241,0.3)]"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
          {error}
        </div>
      )}

      {/* TAB 1: TREN & RISET BERBASIS DATA */}
      {activeTab === "trends" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#66fcf1]" /> Pemindai Tren Berbasis Data Langsung
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Niche (mis. Agen AI, Keuangan)"
                className="bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Wilayah (mis. Global, AS, Pakistan)"
                className="bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              onClick={runTrends}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#66fcf1] text-black font-bold text-sm hover:bg-[#45f3e5] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Pindai Peluang Viral Langsung
            </button>

            <div className="space-y-3 pt-2">
              {trends.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-black shrink-0">
                      {item.opportunity_score}/100
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">{item.why_it_works}</p>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                      {item.grounded && (
                        <span className="px-1.5 py-0.5 rounded bg-[#66fcf1]/15 text-[#66fcf1] font-bold">
                          BERBASIS DATA
                        </span>
                      )}
                      <span>Velocity: {item.velocity_score}</span>
                      <span>Kompetisi: {item.competition_estimate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#66fcf1] hover:underline flex items-center gap-1"
                        >
                          Sumber <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        onClick={() => runResearch(item.title)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
                      >
                        Riset Mendalam →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Search className="h-5 w-5 text-[#66fcf1]" /> Buku Riset Fakta Terverifikasi
            </h2>
            <div className="flex gap-2">
              <input
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="Topik untuk diriset & dikutip..."
                className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <button
                onClick={() => runResearch()}
                disabled={loading || !researchTopic.trim()}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs disabled:opacity-50"
              >
                Verifikasi
              </button>
            </div>

            {researchLedger && (
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-[#66fcf1] font-bold mb-1">
                    Ringkasan Eksekutif
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">{researchLedger.summary}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-zinc-400">Klaim Terverifikasi</div>
                  {(researchLedger.facts_ledger || []).map((f: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-black/30 border border-white/5 text-xs space-y-1">
                      <div className="text-white font-medium">{f.claim}</div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span>Sumber: {f.source_reference} ({f.confidence}% keyakinan)</span>
                        {f.source_url && (
                          <a href={f.source_url} target="_blank" rel="noreferrer" className="text-[#66fcf1] hover:underline">
                            Buka Tautan
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LAB KEMASAN & THUMBNAIL */}
      {activeTab === "packaging" && (
        <div className="glass-card p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              value={pkgTopic}
              onChange={(e) => setPkgTopic(e.target.value)}
              placeholder="Topik video (mis. Mengapa Chip Kuantum Mengubah AI)"
              className="md:col-span-2 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={pkgNiche}
              onChange={(e) => setPkgNiche(e.target.value)}
              placeholder="Niche"
              className="bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <textarea
            value={pkgSummary}
            onChange={(e) => setPkgSummary(e.target.value)}
            rows={2}
            placeholder="Ringkasan skrip atau sudut pandang opsional..."
            className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
          />
          <button
            onClick={runPackaging}
            disabled={loading || !pkgTopic.trim()}
            className="px-6 py-2.5 rounded-xl bg-[#66fcf1] text-black font-bold text-sm hover:bg-[#45f3e5] disabled:opacity-50"
          >
            {loading ? "Merancang Kemasan..." : "Buat Judul A/B & Konsep Thumbnail"}
          </button>

          {packaging && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">Varian Judul A/B (Peringkat CTR)</h3>
                {(packaging.title_variants || []).map((tv: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-white">{tv.title}</div>
                      <div className="text-[11px] text-zinc-400">Sudut: {tv.angle}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-black">
                      CTR {tv.predicted_ctr_score}
                    </span>
                  </div>
                ))}
                <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5">
                  <div className="font-bold text-[#66fcf1]">Hook Komentar Disematkan</div>
                  <p className="text-zinc-300">{packaging.pinned_comment}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">Konsep Thumbnail</h3>
                {(packaging.thumbnail_concepts || []).map((tc: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#66fcf1] uppercase">{tc.concept_name}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                        Overlay: &ldquo;{tc.overlay_text}&rdquo; • CTR {tc.predicted_ctr_score}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-200">{tc.visual_prompt}</p>
                    <p className="text-[11px] text-zinc-400">Mengapa menarik: {tc.why_it_clicks}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PABRIK OMNIKANAL 1-KE-10 */}
      {activeTab === "omnichannel" && (
        <div className="glass-card p-6 space-y-4">
          <input
            value={omniTopic}
            onChange={(e) => setOmniTopic(e.target.value)}
            placeholder="Judul atau topik video"
            className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
          />
          <textarea
            value={omniScript}
            onChange={(e) => setOmniScript(e.target.value)}
            rows={5}
            placeholder="Tempel skrip atau transkrip video Anda di sini untuk diubah menjadi hook Shorts, utas X, postingan LinkedIn, Buletin, dan takarir IG..."
            className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
          />
          <button
            onClick={runRepurpose}
            disabled={loading || !omniTopic.trim() || !omniScript.trim()}
            className="px-6 py-2.5 rounded-xl bg-[#66fcf1] text-black font-bold text-sm hover:bg-[#45f3e5] disabled:opacity-50"
          >
            {loading ? "Membuat Paket Omnikanal..." : "Buat Paket Konten 1-ke-10"}
          </button>

          {omniPack && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#66fcf1]">Utas X / Twitter</span>
                  <button onClick={() => copyText("x", (omniPack.x_thread || []).join("\n\n"))} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                    <Copy className="h-3.5 w-3.5" /> {copiedKey === "x" ? "Tersalin" : "Salin"}
                  </button>
                </div>
                {(omniPack.x_thread || []).map((t: string, i: number) => (
                  <p key={i} className="text-xs text-zinc-200 border-l-2 border-[#66fcf1]/40 pl-2.5">{t}</p>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#66fcf1]">Postingan Otoritas LinkedIn</span>
                  <button onClick={() => copyText("li", omniPack.linkedin_post || "")} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1">
                    <Copy className="h-3.5 w-3.5" /> {copiedKey === "li" ? "Tersalin" : "Salin"}
                  </button>
                </div>
                <p className="text-xs text-zinc-200 whitespace-pre-line">{omniPack.linkedin_post}</p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-xs font-bold text-[#66fcf1]">Hook Short Vertikal (3 dtk)</span>
                <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-200">
                  {(omniPack.short_hooks || []).map((h: string, i: number) => <li key={i}>{h}</li>)}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-xs font-bold text-[#66fcf1]">Buletin & Takarir IG</span>
                <p className="text-xs text-zinc-200">{omniPack.newsletter_summary}</p>
                <p className="text-xs text-zinc-400 pt-1">{omniPack.instagram_caption}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: OTAK PERFORMA KANAL */}
      {activeTab === "brain" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#66fcf1]" /> Rekam Snapshot Performa Video
            </h2>
            <p className="text-xs text-zinc-400">
              Masukkan metrik CTR & retensi YouTube/TikTok nyata ke Otak Kanal Anda agar setiap skrip & hook berikutnya otomatis beradaptasi dengan yang paling berhasil.
            </p>
            <input
              value={snapTitle}
              onChange={(e) => setSnapTitle(e.target.value)}
              placeholder="Judul Video yang Dipublikasikan"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-zinc-400 uppercase font-bold">Tayangan</label>
                <input value={snapViews} onChange={(e) => setSnapViews(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="text-[10px] text-zinc-400 uppercase font-bold">CTR (%)</label>
                <input value={snapCtr} onChange={(e) => setSnapCtr(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="text-[10px] text-zinc-400 uppercase font-bold">Retensi (%)</label>
                <input value={snapRet} onChange={(e) => setSnapRet(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white" />
              </div>
            </div>
            <input
              value={snapStyle}
              onChange={(e) => setSnapStyle(e.target.value)}
              placeholder="Gaya yang digunakan (mis. Dokumenter Sinematik)"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <button
              onClick={saveSnapshot}
              disabled={loading || !snapTitle.trim()}
              className="w-full py-2.5 rounded-xl bg-[#66fcf1] text-black font-bold text-sm hover:bg-[#45f3e5] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Latih Otak Kanal
            </button>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#66fcf1]" /> Aturan Terpelajari Aktif
            </h2>
            {brain ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-xl font-black text-white">{brain.snapshots_analyzed}</div>
                    <div className="text-[10px] text-zinc-400 uppercase">Video Dianalisis</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-xl font-black text-[#66fcf1]">{brain.avg_ctr}%</div>
                    <div className="text-[10px] text-zinc-400 uppercase">Rata-rata CTR</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <div className="text-xl font-black text-emerald-400">{brain.avg_retention}%</div>
                    <div className="text-[10px] text-zinc-400 uppercase">Rata-rata Retensi</div>
                  </div>
                </div>
                <div className="space-y-2">
                  {(brain.winning_rules || []).length > 0 ? (
                    brain.winning_rules.map((r: string, i: number) => (
                      <div key={i} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                        <span>{r}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-500">Rekam snapshot video pertama yang dipublikasikan untuk mengaktifkan pembelajaran tertutup.</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">Memuat Otak Kanal...</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: TELEMETRI, GPU & ALAT MCP */}
      {activeTab === "telemetry" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="h-5 w-5 text-[#66fcf1]" /> Penyedia Model Gateway v3
            </h2>
            <div className="space-y-2">
              {(telemetry?.providers || []).map((p: any) => (
                <div key={p.key} className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[11px] text-zinc-400 font-mono">{p.model}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.multimodal && <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">VISI</span>}
                    {p.search_grounding && <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold">PENCARIAN</span>}
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${p.available ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-800 text-zinc-500"}`}>
                      {p.available ? "SIAP" : "BELUM DIATUR"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2 whitespace-nowrap">
              <Wrench className="h-5 w-5 text-[#66fcf1] shrink-0" /> Alat Studio MCP ({mcpTools.length})
            </h2>
            <div className="space-y-2">
              {mcpTools.map((tool: any) => (
                <div key={tool.name} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white font-mono">{tool.name}</span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-zinc-300 text-[10px] uppercase">{tool.category}</span>
                  </div>
                  <p className="text-zinc-400 text-[11px]">{tool.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
