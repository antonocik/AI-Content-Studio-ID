"use client";

import { apiFetch } from "@/lib/api";

import { useState, useEffect } from "react";
import { Palette, Upload, Sparkles, Film, Trash2, Layers, Type, Volume2, Camera, Save, Loader2, Check } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

interface CaptionStyle {
  words_per_group: number;
  font_name: string;
  font_size: number;
  primary_color: string;
  highlight_color: string;
  position: string;
  animation: string;
}

interface EditingRules {
  avg_shot_duration_sec: number;
  cut_frequency_per_min: number;
  adaptive_cutting: boolean;
  semantic_zoom: boolean;
  broll_interval_sec: number;
  preserve_natural_pauses: boolean;
}

interface AudioStyle {
  duck_music_under_dialogue: boolean;
  music_volume_ducked: number;
  normalize_loudness: boolean;
  target_lufs: number;
}

interface StyleProfile {
  id: string;
  name: string;
  description?: string;
  target_duration: number;
  caption_style: CaptionStyle;
  editing: EditingRules;
  audio: AudioStyle;
}

async function loadStyles(): Promise<StyleProfile[]> {
  const response = await apiFetch(`${API_BASE_URL}/api/styles`);
  if (!response.ok) throw new Error("Gagal memuat gaya");
  return response.json();
}

const WATERMARK_POSITION_LABELS: Record<string, string> = {
  "Top-Left": "Kiri Atas",
  "Top-Right": "Kanan Atas",
  "Bottom-Left": "Kiri Bawah",
  "Bottom-Right": "Kanan Bawah",
};

export default function BrandStudioPage() {
  const [activeTab, setActiveTab] = useState<"brand" | "styles">("styles");
  
  // Status Kit Merek
  const [channelName, setChannelName] = useState("Alpha Tech Studio");
  const [primaryColor, setPrimaryColor] = useState("#66FCF1");
  const [secondaryColor, setSecondaryColor] = useState("#45F3E5");
  const [fontFamily, setFontFamily] = useState("Outfit");
  const [watermarkPos, setWatermarkPos] = useState("Bottom-Right");
  const [watermarkOpacity, setWatermarkOpacity] = useState(80);
  const [logoFilename, setLogoFilename] = useState<string | null>(null);
  const [introFilename, setIntroFilename] = useState<string | null>(null);
  const [brandSaved, setBrandSaved] = useState(false);

  // Status Profil Gaya
  const [styles, setStyles] = useState<StyleProfile[]>([]);
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [refVideoFile, setRefVideoFile] = useState<File | null>(null);
  const [refStyleName, setRefStyleName] = useState("");
  const [savingStyle, setSavingStyle] = useState(false);

  // Formulir Edit Gaya Aktif
  const [editingProfile, setEditingProfile] = useState<StyleProfile | null>(null);

  const fetchStyles = async () => {
    try {
      const data = await loadStyles();
      setStyles(data);
      if (data.length > 0 && !selectedStyleId) {
        setSelectedStyleId(data[0].id);
        setEditingProfile(data[0]);
      }
    } catch (e) {
      console.error("Gagal memuat gaya", e);
    }
  };

  useEffect(() => {
    let active = true;
    loadStyles().then(data => {
      if (!active) return;
      setStyles(data);
      if (data.length > 0) {
        setSelectedStyleId(data[0].id);
        setEditingProfile(data[0]);
      }
    }).catch(error => console.error("Gagal memuat gaya", error));
    apiFetch(`${API_BASE_URL}/api/config`)
      .then(res => (res.ok ? res.json() : null))
      .then(cfg => {
        if (!active || !cfg) return;
        if (cfg.CHANNEL_NAME) setChannelName(cfg.CHANNEL_NAME);
        if (cfg.BRAND_PRIMARY_COLOR) setPrimaryColor(cfg.BRAND_PRIMARY_COLOR);
        if (cfg.BRAND_SECONDARY_COLOR) setSecondaryColor(cfg.BRAND_SECONDARY_COLOR);
        if (cfg.BRAND_HEADING_FONT) setFontFamily(cfg.BRAND_HEADING_FONT);
        if (cfg.BRAND_LOGO_POSITION) setWatermarkPos(cfg.BRAND_LOGO_POSITION);
        if (typeof cfg.BRAND_WATERMARK_OPACITY === "number") setWatermarkOpacity(cfg.BRAND_WATERMARK_OPACITY);
        if (cfg.SOFTWARE_LOGO_PATH) setLogoFilename(cfg.SOFTWARE_LOGO_PATH.split(/[\\/]/).pop() || "logo.png");
        if (cfg.INTRO_VIDEO_PATH) setIntroFilename(cfg.INTRO_VIDEO_PATH.split(/[\\/]/).pop() || "intro.mp4");
      })
      .catch(e => console.error("Gagal memuat konfigurasi merek:", e));
    return () => { active = false; };
  }, []);

  const handleSelectStyle = (profile: StyleProfile) => {
    setSelectedStyleId(profile.id);
    setEditingProfile(JSON.parse(JSON.stringify(profile)));
  };

  const handleAnalyzeReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refVideoFile) {
      alert("Harap unggah file video referensi.");
      return;
    }
    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append("file", refVideoFile);
    formData.append("name", refStyleName || "Gaya Referensi Hasil Ekstraksi");

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/styles/analyze-reference`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.profile) {
        alert("Pola gaya berhasil dianalisis dan diekstraksi!");
        setRefVideoFile(null);
        setRefStyleName("");
        await fetchStyles();
        handleSelectStyle(data.profile);
      } else {
        alert("Analisis referensi gagal: " + (data.detail || "Kesalahan tidak diketahui"));
      }
    } catch {
      alert("Permintaan API gagal.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveEditedStyle = async () => {
    if (!editingProfile) return;
    setSavingStyle(true);
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/styles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProfile)
      });
      if (res.ok) {
        alert("Profil gaya berhasil disimpan!");
        fetchStyles();
      } else {
        alert("Gagal menyimpan profil gaya.");
      }
    } catch {
      alert("Kesalahan API");
    } finally {
      setSavingStyle(false);
    }
  };

  const handleDeleteStyle = async (id: string) => {
    if (id.startsWith("preset_")) {
      alert("Preset sistem bawaan tidak dapat dihapus.");
      return;
    }
    if (!confirm("Apakah Anda yakin ingin menghapus profil gaya kustom ini?")) return;

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/styles/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchStyles();
      } else {
        alert("Gagal menghapus profil gaya.");
      }
    } catch {
      alert("Terjadi kesalahan saat menghapus profil gaya.");
    }
  };

  const handleUploadBrandAsset = async (assetType: "logo" | "intro", file: File | null) => {
    if (!file) return;
    if (assetType === "logo") setLogoFilename(file.name);
    else setIntroFilename(file.name);

    const formData = new FormData();
    formData.append("file", file);
    try {
      await apiFetch(`${API_BASE_URL}/api/brand/upload?type=${assetType}`, {
        method: "POST",
        body: formData
      });
    } catch (e) {
      console.error(`Gagal mengunggah ${assetType}`, e);
    }
  };

  const handleSaveBrandKit = async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          CHANNEL_NAME: channelName,
          BRAND_PRIMARY_COLOR: primaryColor,
          BRAND_SECONDARY_COLOR: secondaryColor,
          BRAND_HEADING_FONT: fontFamily,
          BRAND_LOGO_POSITION: watermarkPos,
          BRAND_WATERMARK_OPACITY: watermarkOpacity,
        })
      });
      if (res.ok) {
        setBrandSaved(true);
        setTimeout(() => setBrandSaved(false), 3000);
      } else {
        alert("Gagal menyimpan Kit Identitas Merek.");
      }
    } catch {
      alert("Terjadi kesalahan saat menghubungkan ke server ketika menyimpan Kit Identitas Merek.");
    }
  };

  return (
    <div className="max-w-[1500px] mx-auto animate-in fade-in duration-500 pb-16 flex flex-col min-h-[calc(100vh-6rem)]">
      
      {/* Judul Halaman & Pemilih Tab */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Palette className="h-8 w-8 text-[#66fcf1]" /> Studio Kit Merek & Gaya
          </h1>
          <p className="text-zinc-400 mt-1">
            Profil gaya yang dirancang, ekstraksi tempo video referensi, dan kit identitas merek universal.
          </p>
        </div>

        {/* Kontrol Tab */}
        <div className="flex bg-black/60 p-1.5 rounded-xl border border-white/10 self-start md:self-auto">
          <button 
            onClick={() => setActiveTab("styles")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "styles" 
                ? "bg-[#66fcf1] text-black shadow-[0_0_15px_rgba(102,252,241,0.25)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Film className="h-4 w-4" /> Profil Gaya Editing
          </button>
          <button 
            onClick={() => setActiveTab("brand")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "brand" 
                ? "bg-[#66fcf1] text-black shadow-[0_0_15px_rgba(102,252,241,0.25)]" 
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4" /> Kit Identitas Merek
          </button>
        </div>
      </div>

      {/* TAB 1: Profil Gaya Editing */}
      {activeTab === "styles" && (
        <div className="space-y-8">
          
          {/* Panel Atas: Pengkloning Video Referensi */}
          <div className="glass-card p-6 border border-white/10 shadow-2xl">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#66fcf1]" /> Kloning Gaya Editing dari Video Referensi
            </h2>
            <p className="text-xs text-zinc-400 mb-6">
              Unggah video kreator berperforma tinggi apa pun (mis. MrBeast, Alex Hormozi, Vox). OpenCV menganalisis ritme potongan, panjang bidikan rata-rata, dan animasi takarir untuk membangun profil gaya kustom.
            </p>

            <form onSubmit={handleAnalyzeReference} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Nama Profil Gaya
                </label>
                <input 
                  type="text"
                  value={refStyleName}
                  onChange={e => setRefStyleName(e.target.value)}
                  placeholder="mis. Penjelas Vox Tempo Cepat"
                  className="modern-input text-xs"
                />
              </div>

              <div className="md:col-span-5">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Video Referensi (.mp4, .mov)
                </label>
                <input 
                  type="file" 
                  accept="video/*" 
                  onChange={e => setRefVideoFile(e.target.files?.[0] || null)}
                  className="modern-input text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-[#66fcf1] file:text-black cursor-pointer"
                />
              </div>

              <div className="md:col-span-3">
                <button 
                  type="submit"
                  disabled={isAnalyzing}
                  className="w-full py-2.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(102,252,241,0.2)] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Menganalisis Tempo...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Ekstrak Profil Gaya
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Kisi Utama: Daftar Profil (Kiri) & Inspektur Kustomisasi (Kanan) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Daftar Profil Gaya */}
            <div className="lg:col-span-4 space-y-4">
              <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#66fcf1]" /> Profil Gaya Tersedia ({styles.length})
              </h2>

              <div className="space-y-3">
                {styles.map(p => (
                  <div 
                    key={p.id}
                    onClick={() => handleSelectStyle(p)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      selectedStyleId === p.id 
                        ? "bg-[#66fcf1]/10 border-[#66fcf1] shadow-[0_0_15px_rgba(102,252,241,0.15)]" 
                        : "bg-black/40 border-white/5 hover:border-white/20 hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white text-sm flex items-center gap-2">
                        {p.name}
                        {p.id.startsWith("preset_") && (
                          <span className="text-[10px] px-2 py-0.5 bg-white/10 text-zinc-400 rounded-md uppercase font-mono">
                            Preset
                          </span>
                        )}
                      </h3>

                      {!p.id.startsWith("preset_") && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteStyle(p.id); }}
                          className="text-zinc-500 hover:text-red-400 p-1 transition-colors"
                          title="Hapus profil kustom"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-zinc-400 mt-2 line-clamp-2">
                      {p.description || "Profil gaya kustom"}
                    </p>

                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <span className="text-[10px] bg-white/5 text-zinc-300 px-2 py-0.5 rounded font-mono">
                        ~{p.editing?.avg_shot_duration_sec ?? 3} dtk / bidikan
                      </span>
                      <span className="text-[10px] bg-white/5 text-zinc-300 px-2 py-0.5 rounded font-mono">
                        {p.editing?.cut_frequency_per_min ?? 20} potongan/menit
                      </span>
                      <span className="text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded">
                        {p.caption_style?.animation ?? "pop"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inspektur & Editor Gaya Terpilih */}
            <div className="lg:col-span-8">
              {editingProfile ? (
                <div className="glass-card p-6 border border-white/10 space-y-6">
                  
                  {/* Kepala & Aksi Simpan */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <h2 className="text-xl font-black text-white">{editingProfile.name}</h2>
                      <p className="text-xs text-zinc-400 mt-1">Atur tempo, tipografi takarir, dan mastering audio.</p>
                    </div>

                    <button 
                      onClick={handleSaveEditedStyle}
                      disabled={savingStyle}
                      className="px-5 py-2.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-black rounded-xl text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(102,252,241,0.25)] transition-all"
                    >
                      <Save className="h-4 w-4" /> Simpan Parameter Gaya
                    </button>
                  </div>

                  {/* Bagian 1: Aturan Tempo Visual & Editing */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-[#66fcf1] uppercase tracking-wider flex items-center gap-2">
                      <Film className="h-4 w-4" /> Tempo Bidikan & Dinamika Kamera
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Durasi Bidikan Rata-rata (Detik)
                        </label>
                        <input 
                          type="number"
                          step="0.1"
                          value={editingProfile.editing.avg_shot_duration_sec}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            editing: { ...editingProfile.editing, avg_shot_duration_sec: parseFloat(e.target.value) || 2.5 }
                          })}
                          className="modern-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Frekuensi Potongan (Per Menit)
                        </label>
                        <input 
                          type="number"
                          step="1"
                          value={editingProfile.editing.cut_frequency_per_min}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            editing: { ...editingProfile.editing, cut_frequency_per_min: parseFloat(e.target.value) || 20 }
                          })}
                          className="modern-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Interval B-Roll (Detik)
                        </label>
                        <input 
                          type="number"
                          step="0.5"
                          value={editingProfile.editing.broll_interval_sec}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            editing: { ...editingProfile.editing, broll_interval_sec: parseFloat(e.target.value) || 5.0 }
                          })}
                          className="modern-input text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={editingProfile.editing.semantic_zoom}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            editing: { ...editingProfile.editing, semantic_zoom: e.target.checked }
                          })}
                          className="accent-[#66fcf1]"
                        />
                        Punch-In Dinamis / Zoom Semantik
                      </label>

                      <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={editingProfile.editing.preserve_natural_pauses}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            editing: { ...editingProfile.editing, preserve_natural_pauses: e.target.checked }
                          })}
                          className="accent-[#66fcf1]"
                        />
                        Pertahankan Jeda Napas Alami
                      </label>
                    </div>
                  </div>

                  {/* Bagian 2: Takarir & Tipografi */}
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <h3 className="text-xs font-bold text-[#66fcf1] uppercase tracking-wider flex items-center gap-2">
                      <Type className="h-4 w-4" /> Desain Subtitel & Takarir
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Kata Per Grup
                        </label>
                        <select 
                          value={editingProfile.caption_style.words_per_group}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            caption_style: { ...editingProfile.caption_style, words_per_group: parseInt(e.target.value) }
                          })}
                          className="modern-select text-xs py-2"
                        >
                          <option className="bg-black" value={1}>1 Kata (Kecepatan Tinggi)</option>
                          <option className="bg-black" value={2}>2 Kata (Standar TikTok)</option>
                          <option className="bg-black" value={3}>3 Kata (Gaya Hormozi)</option>
                          <option className="bg-black" value={4}>4 Kata (Dokumenter)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Keluarga Font
                        </label>
                        <input 
                          type="text"
                          value={editingProfile.caption_style.font_name}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            caption_style: { ...editingProfile.caption_style, font_name: e.target.value }
                          })}
                          className="modern-input text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Warna Sorotan
                        </label>
                        <div className="flex items-center gap-2">
                          <input 
                            type="color"
                            value={editingProfile.caption_style.highlight_color}
                            onChange={e => setEditingProfile({
                              ...editingProfile,
                              caption_style: { ...editingProfile.caption_style, highlight_color: e.target.value }
                            })}
                            className="h-8 w-10 bg-transparent cursor-pointer rounded border border-white/10"
                          />
                          <span className="font-mono text-xs text-white uppercase">{editingProfile.caption_style.highlight_color}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Jenis Animasi
                        </label>
                        <select 
                          value={editingProfile.caption_style.animation}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            caption_style: { ...editingProfile.caption_style, animation: e.target.value }
                          })}
                          className="modern-select text-xs py-2"
                        >
                          <option className="bg-black" value="pop">Pop (Sorotan aktif)</option>
                          <option className="bg-black" value="bounce">Bounce (Dinamis)</option>
                          <option className="bg-black" value="fade">Pudar Halus</option>
                          <option className="bg-black" value="none">Statis</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Bagian 3: Mastering Audio & Ducking Musik */}
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <h3 className="text-xs font-bold text-[#66fcf1] uppercase tracking-wider flex items-center gap-2">
                      <Volume2 className="h-4 w-4" /> Mastering Audio & Target Kenyaringan
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Kenyaringan Target (LUFS)
                        </label>
                        <select 
                          value={editingProfile.audio.target_lufs}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            audio: { ...editingProfile.audio, target_lufs: parseFloat(e.target.value) }
                          })}
                          className="modern-select text-xs py-2"
                        >
                          <option className="bg-black" value={-14.0}>-14,0 LUFS (Standar YouTube / TikTok)</option>
                          <option className="bg-black" value={-16.0}>-16,0 LUFS (Standar Podcast / Apple)</option>
                          <option className="bg-black" value={-13.0}>-13,0 LUFS (Komersial Berdampak)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Volume Ducking Musik
                        </label>
                        <input 
                          type="number"
                          step="0.01"
                          min="0.01"
                          max="0.5"
                          value={editingProfile.audio.music_volume_ducked}
                          onChange={e => setEditingProfile({
                            ...editingProfile,
                            audio: { ...editingProfile.audio, music_volume_ducked: parseFloat(e.target.value) || 0.08 }
                          })}
                          className="modern-input text-xs"
                        />
                      </div>

                      <div className="flex items-center pt-5">
                        <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                          <input 
                            type="checkbox"
                            checked={editingProfile.audio.normalize_loudness}
                            onChange={e => setEditingProfile({
                              ...editingProfile,
                              audio: { ...editingProfile.audio, normalize_loudness: e.target.checked }
                            })}
                            className="accent-[#66fcf1]"
                          />
                          Loudnorm EBU R128 Siaran Aktif
                        </label>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="glass-card p-12 text-center text-zinc-500">
                  Pilih profil gaya di sebelah kiri untuk melihat dan mengubah parameter editingnya.
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: Kit Identitas Merek */}
      {activeTab === "brand" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Formulir Kiri: Warna, Tipografi & Aset */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-card p-6 border border-white/10 space-y-6">
              
              <div className="border-b border-white/10 pb-4">
                <h2 className="text-lg font-bold text-white">Parameter Merek Global</h2>
                <p className="text-xs text-zinc-400 mt-1">Diterapkan pada render short otomatis, penjelas, dan ekspor video.</p>
              </div>

              {/* Info Kanal */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Nama Kanal / Studio
                  </label>
                  <input 
                    type="text" 
                    value={channelName} 
                    onChange={e => setChannelName(e.target.value)}
                    className="modern-input text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Keluarga Font Utama
                  </label>
                  <select 
                    value={fontFamily}
                    onChange={e => setFontFamily(e.target.value)}
                    className="modern-select text-sm py-2"
                  >
                    <option className="bg-black" value="Outfit">Outfit (Modern)</option>
                    <option className="bg-black" value="Inter">Inter (Bersih)</option>
                    <option className="bg-black" value="Montserrat">Montserrat (Sinematik)</option>
                    <option className="bg-black" value="Impact">Impact (Viral)</option>
                  </select>
                </div>
              </div>

              {/* Warna Merek */}
              <div className="space-y-3 pt-2">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Palet Warna Merek
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">Aksen Utama</p>
                      <p className="font-mono text-sm text-white font-bold">{primaryColor}</p>
                    </div>
                    <input 
                      type="color" 
                      value={primaryColor} 
                      onChange={e => setPrimaryColor(e.target.value)}
                      className="h-10 w-12 bg-transparent cursor-pointer rounded border border-white/10"
                    />
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">Aksen Sekunder</p>
                      <p className="font-mono text-sm text-white font-bold">{secondaryColor}</p>
                    </div>
                    <input 
                      type="color" 
                      value={secondaryColor} 
                      onChange={e => setSecondaryColor(e.target.value)}
                      className="h-10 w-12 bg-transparent cursor-pointer rounded border border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Penempatan Watermark */}
              <div className="space-y-4 pt-2">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Posisi Watermark & Bug
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {["Top-Left", "Top-Right", "Bottom-Left", "Bottom-Right"].map(pos => (
                    <button 
                      key={pos}
                      type="button"
                      onClick={() => setWatermarkPos(pos)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                        watermarkPos === pos 
                          ? "bg-[#66fcf1] text-black border-[#66fcf1]" 
                          : "bg-white/5 text-zinc-300 border-white/5 hover:bg-white/10"
                      }`}
                    >
                      {WATERMARK_POSITION_LABELS[pos] || pos}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>Opasitas Watermark</span>
                    <span className="font-mono text-white">{watermarkOpacity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={watermarkOpacity}
                    onChange={e => setWatermarkOpacity(parseInt(e.target.value))}
                    className="w-full accent-[#66fcf1] cursor-pointer"
                  />
                </div>
              </div>

              {/* Unggahan Aset Merek */}
              <div className="space-y-4 pt-2">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Aset Media Merek
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-dashed border-white/15 p-4 rounded-xl flex flex-col items-center justify-center text-center hover:bg-white/5 transition-all cursor-pointer relative">
                    <input 
                      type="file" 
                      accept="image/png,image/svg+xml" 
                      onChange={e => handleUploadBrandAsset("logo", e.target.files?.[0] || null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Upload className="h-5 w-5 text-[#66fcf1] mb-2" />
                    <p className="text-xs font-bold text-white">{logoFilename || "Unggah Logo PNG / Watermark"}</p>
                    <p className="text-[10px] text-zinc-500 mt-1">PNG transparan (maks 2MB)</p>
                  </div>

                  <div className="border border-dashed border-white/15 p-4 rounded-xl flex flex-col items-center justify-center text-center hover:bg-white/5 transition-all cursor-pointer relative">
                    <input 
                      type="file" 
                      accept="video/mp4" 
                      onChange={e => handleUploadBrandAsset("intro", e.target.files?.[0] || null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Film className="h-5 w-5 text-purple-400 mb-2" />
                    <p className="text-xs font-bold text-white">{introFilename || "Unggah Video Intro Stinger"}</p>
                    <p className="text-[10px] text-zinc-500 mt-1">Animasi MP4 2-3 dtk</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <button 
                  onClick={handleSaveBrandKit}
                  className="w-full py-3.5 bg-[#66fcf1] hover:bg-[#45f3e5] text-black font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(102,252,241,0.25)] transition-all"
                >
                  {brandSaved ? (
                    <>
                      <Check className="h-4 w-4" /> Kit Merek Tersimpan!
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" /> Simpan Kit Identitas Merek
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

          {/* Pratinjau Langsung Kanan: Mockup Kartu Studio */}
          <div className="lg:col-span-5">
            <div className="glass-card p-6 border border-white/10 space-y-4">
              <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Pratinjau Merek Langsung
              </h2>

              {/* Kartu Pratinjau Short 9:16 */}
              <div className="aspect-[9/16] max-w-[280px] mx-auto bg-black rounded-2xl border border-white/10 overflow-hidden relative shadow-2xl flex flex-col justify-between p-4">
                
                {/* Watermark di sudut */}
                <div className={`absolute p-3 ${
                  watermarkPos === "Top-Left" ? "top-0 left-0" :
                  watermarkPos === "Top-Right" ? "top-0 right-0" :
                  watermarkPos === "Bottom-Left" ? "bottom-0 left-0" :
                  "bottom-0 right-0"
                }`}>
                  <div 
                    className="px-2 py-1 bg-black/60 rounded text-[10px] font-bold text-white border border-white/20"
                    style={{ opacity: watermarkOpacity / 100 }}
                  >
                    {logoFilename ? logoFilename.split('.')[0] : channelName}
                  </div>
                </div>

                {/* Bingkai Video Visual Simulasi */}
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center mb-3" style={{ borderColor: primaryColor }}>
                    <Sparkles className="h-6 w-6" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-[10px] tracking-widest uppercase font-mono text-zinc-400">Pratinjau AI</span>
                </div>

                {/* Pop Subtitel Simulasi */}
                <div className="mb-8 text-center">
                  <span className="text-base font-black px-2 py-1 rounded" style={{ 
                    color: "#FFFFFF",
                    fontFamily: fontFamily,
                    textShadow: `0 0 10px ${primaryColor}` 
                  }}>
                    INI <span style={{ color: primaryColor }}>REVOLUSIONER</span>
                  </span>
                </div>

              </div>

              <div className="text-center text-xs text-zinc-500 pt-2">
                Pratinjau diperbarui langsung saat Anda menyesuaikan warna, posisi watermark, dan tipografi.
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}