<div align="center">
  <h1>🎬 AI Content Studio — Generasi Baru (v2.0)</h1>
  <p><strong>Platform Pembuatan Video, Podcast & Konten AI Otonom Open-Source Paling Cerdas</strong></p>

  [![YouTube](https://img.shields.io/badge/Subscribe_on-YouTube-FF0000?style=for-the-badge&logo=youtube)](https://www.youtube.com/@naqashai)
  [![Buy Me A Coffee](https://img.shields.io/badge/Buy_Me_A_Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/naqash)
  [![Patreon](https://img.shields.io/badge/Support_on-Patreon-f96854?style=for-the-badge&logo=patreon)](https://www.patreon.com/c/naqashafzal)
  [![Instagram](https://img.shields.io/badge/Follow_on-Instagram-E4405F?style=for-the-badge&logo=instagram)](https://www.instagram.com/naqashafzal/)
  ![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
  ![Tests](https://img.shields.io/badge/Tests-38%2F38%20Passing-brightgreen?style=for-the-badge)
</div>

---

**AI Content Studio Next-Gen (v2.0)** mengubah pembuatan video dari pipeline kaku skrip-ke-video menjadi sistem produksi kreatif otonom. Dilengkapi sutradara multi-agen pengawas, pemotongan klip viral multimodal, pengkloningan gaya berbasis computer vision, mastering kenyaringan siaran, dan editor ripple transkrip nonlinier, platform ini menangani seluruh alur kerja produksi kreatif Anda dari riset hingga ekspor.

Jika Anda menyukai proyek ini dan ingin mendukung pengembangannya, pertimbangkan untuk **[Membelikan Saya Kopi](https://buymeacoffee.com/naqash)**, mendukung di **[Patreon](https://www.patreon.com/c/naqashafzal)**, atau mengikuti perjalanannya di **[Instagram](https://www.instagram.com/naqashafzal/)**!

---

## 📸 Tangkapan Layar Antarmuka

Seluruh tampilan di bawah ini diambil langsung dari aplikasi yang berjalan (build lokal), jadi tidak ada mockup. Semua gambar tersimpan di [`docs/screenshots/`](docs/screenshots/).

<p align="center">
  <img src="docs/screenshots/01-beranda.png" alt="Dasbor AI Content Studio" width="880">
  <br>
  <sub><strong>Dasbor</strong> — ringkasan proyek, antrean aktif, status mesin AI, dan pintasan ke seluruh rangkaian produksi.</sub>
</p>

| | |
|---|---|
| <img src="docs/screenshots/02-studio.png" width="440" alt="Kreator Cepat"><br><sub><strong>Kreator Cepat</strong> — preset konten, gaya visual, mesin audio, dan monitor progres langsung.</sub> | <img src="docs/screenshots/03-pusat-intelijen.png" width="440" alt="Pusat Intelijen AI"><br><sub><strong>Pusat Intelijen AI</strong> — trending discovery, riset mendalam, dan analisis performa kanal.</sub> |
| <img src="docs/screenshots/04-klip-magis.png" width="440" alt="Klip AI Magis"><br><sub><strong>Klip AI Magis</strong> — potong video panjang menjadi short vertikal dengan fusi titik panas multimodal.</sub> | <img src="docs/screenshots/05-sutradara.png" width="440" alt="Sutradara AI Otonom"><br><sub><strong>Sutradara AI Otonom</strong> — riset, papan cerita, dan kontrol gaya penyutradaraan.</sub> |
| <img src="docs/screenshots/06-penjelas-film.png" width="440" alt="Penjelas Film"><br><sub><strong>Penjelas Film</strong> — kompilasi video penjelas dari berkas film atau URL YouTube.</sub> | <img src="docs/screenshots/07-brand-gaya.png" width="440" alt="Studio Kit Merek"><br><sub><strong>Studio Kit Merek & Gaya</strong> — kloning gaya dari video referensi plus pratinjau 9:16 waktu nyata.</sub> |
| <img src="docs/screenshots/08-videofx.png" width="440" alt="Alur VideoFX"><br><sub><strong>Alur VideoFX</strong> — pembuatan video interaktif dengan bingkai otomasi browser.</sub> | <img src="docs/screenshots/09-riwayat.png" width="440" alt="Riwayat Proyek"><br><sub><strong>Riwayat Proyek & Media</strong> — arsip aset video siap tinjau, putar, dan ekspor.</sub> |
| <img src="docs/screenshots/10-kampanye.png" width="440" alt="Kampanye Autopilot"><br><sub><strong>Kampanye Autopilot</strong> — penjadwalan bot latar belakang 24/7.</sub> | <img src="docs/screenshots/11-alat.png" width="440" alt="Alat Video"><br><sub><strong>Alat Video</strong> — pembuat takarir, konverter rasio aspek, dan TTS studio.</sub> |
| <img src="docs/screenshots/12-publikasi.png" width="440" alt="Publikasi & Distribusi"><br><sub><strong>Publikasi & Distribusi</strong> — perpustakaan konten, metadata SEO, dan ekspor bundel.</sub> | <img src="docs/screenshots/13-pengaturan.png" width="440" alt="Pengaturan & API"><br><sub><strong>Pengaturan Platform & API</strong> — kredensial AI, mode lokal utama, dan penjaga kredit.</sub> |

## 🌟 Fitur Utama (Suite Generasi Baru Lengkap)

### 🎬 1. Sutradara Agen AI Otonom & Papan Cerita Visual
- **Tim Agen Pengawas:** Mengorkestrasi riset, penulisan skrip, penjaminan mutu, dan memori persisten di antara agen-agen khusus (`StrategyAgent`, `TrendDiscoveryAgent`, `ResearchAgent`, `CreativeDirectorAgent`, `QualityAssuranceAgent`, `LearningAgent`).
- **Loop Percobaan Ulang QA yang Memperbaiki Diri:** Secara otomatis memeriksa draf skrip terhadap akurasi faktual, retensi hook, dan tempo naratif. Jika skor QA di bawah 80/100, sutradara secara otonom mengkritik dan menulis ulang adegan lemah sebelum menghasilkan media yang mahal.
- **Kartu Adegan Papan Cerita Interaktif:** Tinjau dan edit narasi skrip per adegan, prompt visual, lencana pembingkaian, serta isyarat musik/SFX.
- **Penguncian Adegan & Regenerasi Selektif:** Kunci adegan yang sudah disetujui agar tetap utuh, dan regenerasi adegan tertentu secara selektif dengan instruksi kustom pengguna (mis. *"Jadikan bidikan ini sebagai establishing shot lebar drone dengan lebih banyak ketegangan"*).

### ✂️ 2. Klip AI Magis 2.0 (Mesin OpusClip Multimodal)
Ubah video YouTube panjang, podcast, atau siaran apa pun menjadi short vertikal dengan retensi tinggi (TikTok, Reels, YouTube Shorts).
- **Fusi Titik Panas Multimodal:** Menggabungkan transkripsi Whisper dengan **puncak volume RMS audio** (mendeteksi tepuk tangan, tawa, lonjakan volume, punchline) dan **potongan histogram HSV OpenCV** untuk mengidentifikasi momen audio-visual dengan intensitas viral sesungguhnya.
- **Pelacakan Pembicara Aktif dengan Histeresis Potongan:** Deteksi wajah dengan histeresis bidikan cerdas (interval minimum 1,5 dtk) mencegah guncangan kamera saat kepala sedikit menoleh.
- **Penyisipan B-Roll Otomatis:** Secara otomatis mengambil stok B-roll kontekstual untuk menutupi jeda talking-head dan meningkatkan retensi penonton.
- **Takarir Dinamis:** Merender subtitel karaoke berakurasi tinggi langsung ke dalam video dengan font, warna, dan pengelompokan kata kustom.

### 🎨 3. Mesin Gaya Cerdas & Pengkloning Video Referensi
- **Kloning Gaya Editing melalui Computer Vision:** Unggah rekaman referensi dari kreator seperti MrBeast, Alex Hormozi, atau Vox. Mesin menghitung durasi bidikan rata-rata, frekuensi potongan, dan animasi takarir menjadi profil gaya yang dapat digunakan ulang tanpa melanggar hak cipta rekaman.
- **Studio Kit Merek Langsung:** Pratinjau short 9:16 waktu nyata dengan palet warna aksen ganda kustom, pemilihan tipografi, penempatan/opasitas watermark, dan intro stinger.

### 🎞️ 4. Linimasa Nonlinier & Editor Ripple Transkrip
- **Linimasa Multi-Trek:** Kanvas berlapis penuh yang mendukung klip Video, overlay B-Roll, trek Audio/SFX, dan peristiwa Subtitel.
- **Editing Ripple Berbasis Teks:** Hapus kata atau kalimat di transkrip, dan video serta audio di bawahnya otomatis terpotong ripple agar sesuai.
- **Asisten Linimasa AI:** Penyesuaian linimasa dengan bahasa alami (mis. *"Percepat tempo"*, *"Bisukan bagian ini"*).

### 🔊 5. Mastering Audio Studio & Dukungan Bahasa Urdu / Roman Urdu
- **Normalisasi Kenyaringan Siaran:** Mastering audio FFmpeg EBU R128 `loudnorm=I=-14:TP=-1.5:LRA=11` terintegrasi di semua render video, sesuai standar kenyaringan YouTube dan TikTok.
- **Mesin Fonetik Urdu & Roman Urdu:** Normalisasi karakter Unicode Urdu yang komprehensif dan kamus fonetik Roman Urdu (mis. *kese -> kaisay*, *kyun -> kyoon*, *mujhe -> mujhey*, *dunya -> duniya*, *acha -> ach-cha*) untuk pengucapan TTS neural yang natural dan bebas gangguan.

### ⚡ 6. Antrean SQLite Tangguh & Gateway Multi-Model
- **Antrean Tugas Tahan Lama:** Mesin tugas berbasis SQLite dengan checkpoint per tahap (`research`, `storyboard`, `qa_review`) dan pemulihan otomatis tugas yang terhenti saat server dimulai ulang.
- **Router Multi-Model:** Gateway penyedia terpadu yang mendukung Google Gemini, endpoint kompatibel OpenAI, dan Ollama lokal dengan failover otomatis serta isolasi kesalahan.
- **Tanpa Eksploitasi Mock:** Manajemen token OAuth sungguhan, penyimpanan kredensial SQLite, dan paket publikasi manual.

### 🤖 7. Kampanye Autopilot & Video Penjelas AI
- **Kampanye Otomatis:** Jadwalkan bot latar belakang 24/7 untuk memindai topik yang sedang tren dan menghasilkan konten sesuai jadwal otomatis.
- **Penjelas Tanpa Wajah:** Tulis skrip, narasikan, dan kompilasi video edukatif serta bercerita berdurasi beberapa menit dari file film atau URL YouTube.

### 🛠️ 8. Utilitas Media Cerdas
- **Pembuat Takarir Otomatis Mandiri:** Bakar takarir animasi ke video MP4 yang sudah ada.
- **Konverter Rasio Aspek:** Pangkas dan skala video secara mulus antara 9:16, 16:9, dan 1:1.
- **Generator TTS Studio:** Generator sulih suara instan dengan preset suara karakter.

---

## 🔋 Tutorial Cara Menggunakan
🔥 **TUTORIAL VIDEO LENGKAP DAN DETAIL BARU SEGERA HADIR!** 🔥
Video langkah demi langkah lengkap untuk versi Next-Gen v2.0 ini sedang dalam produksi. Pastikan Anda **[Berlangganan Kanal YouTube kami (@naqashai)](https://www.youtube.com/@naqashai)** agar tidak ketinggalan saat dirilis!

**Referensi Versi Lama:**
- Jika Anda mencari basis kode asli, versi lama tersimpan dengan aman di riwayat Git.
- 👉 **<a href="https://youtu.be/9JpSs57RjbY?si=5ihW2Pl_JFtwAz45">Tonton Tutorial Video Versi Lama</a>**

---

## 🛠️ Teknologi & Arsitektur

Dibangun dengan teknologi modern berperforma tinggi yang dirancang untuk kecepatan dan skalabilitas:

### Frontend (UI Web)
- **Kerangka Kerja:** Next.js (React) dengan Turbopack
- **Penataan Gaya:** Sistem desain CSS vanilla + UI Glassmorphism
- **Ikon:** Lucide React
- **Mesin Waktu Nyata:** WebSocket untuk log agen langsung, pembaruan progres, dan sinkronisasi linimasa

### Backend (Mesin API)
- **Server:** FastAPI (Python 3.12) & Uvicorn
- **Basis Data / Antrean:** SQLite + SQLAlchemy ORM dengan checkpoint tahap
- **Pemrosesan Video:** FFmpeg (pemotongan multimodal, pemangkasan, mastering loudnorm, pembakaran takarir)
- **Pengunduhan:** `yt-dlp` (melewati blokir YouTube dan mengunduh media sumber)
- **Transkripsi:** OpenAI Whisper (offline, transkripsi audio-ke-teks tingkat kata)
- **Subtitel:** `pysubs2` (menghasilkan dan menata file subtitel `.ass`)
- **Otak AI:** Gateway Multi-Model (Google Gemini, API kompatibel OpenAI, Ollama lokal)
- **Computer Vision:** OpenCV (`cv2`) untuk pelacakan pembicara aktif dan analisis potongan adegan berbasis histogram

---

## Deployment produksi dan keamanan

Lihat [DEPLOYMENT.md](DEPLOYMENT.md) untuk penyiapan terautentikasi, konfigurasi proxy HTTPS,
migrasi data lama, penyimpanan persisten, OAuth, pemulihan tugas, dan pemeriksaan rilis.
Studio menggunakan satu akun administrator bersama dan satu proses worker backend.

## 🚀 Memulai

### Prasyarat
Sebelum menjalankan aplikasi, pastikan Anda telah menginstal hal-hal berikut di sistem Anda:
1. **Python 3.12** (Pastikan mencentang "Add Python to PATH" saat instalasi)
2. **Node.js (v22+)** & npm
3. **FFmpeg** (Harus diinstal dan ditambahkan ke variabel PATH sistem Anda)
   - *Windows via winget:* `winget install Gyan.FFmpeg`
   - *macOS via homebrew:* `brew install ffmpeg`
   - *Ubuntu/Debian:* `sudo apt update && sudo apt install -y ffmpeg`
4. **Kunci API Google Gemini** (Diatur melalui tab Pengaturan di UI)

---

### Instalasi

1. **Klon repositori:**
   ```bash
   git clone https://github.com/naqashafzal/AI-Content-Studio.git
   cd AI-Content-Studio
   ```

2. **Siapkan Backend Python:**
   ```bash
   # Buat virtual environment
   python -m venv .venv

   # Aktifkan (Windows)
   .venv\Scripts\activate
   # Aktifkan (Mac/Linux)
   source .venv/bin/activate

   # Instal dependensi backend
   pip install -r requirements.txt
   ```

3. **Siapkan Frontend Next.js:**
   ```bash
   cd web
   npm ci
   cd ..
   ```

---

### Menjalankan Aplikasi

#### ⚡ Peluncuran 1-Klik (Windows - Direkomendasikan)
Cukup jalankan atau klik ganda **`start.bat`**:
```cmd
start.bat
```
Peluncur otomatis akan memverifikasi Python 3.12, Node.js 18+, dan FFmpeg, menginisialisasi folder penyimpanan, mengaktifkan `.venv`, memeriksa dependensi, meluncurkan kedua konsol server, dan otomatis membuka browser ke `http://localhost:3000`!

#### 🛠️ Peluncuran Manual (Semua Platform)
Anda dapat menjalankan kedua server secara manual di jendela terminal terpisah:

**1. Mulai API Backend (dari direktori root):**
```bash
# Pastikan virtual environment Anda aktif
python server/main.py
# Server FastAPI akan berjalan di http://localhost:8008
```

**2. Mulai UI Frontend (dari direktori `/web`):**
```bash
cd web
npm run dev
# Aplikasi Next.js akan berjalan di http://localhost:3000
```

Buka browser Anda dan navigasikan ke `http://localhost:3000` untuk mulai berkarya! Tampilan setiap halaman dapat Anda lihat lebih dulu di bagian [Tangkapan Layar Antarmuka](#-tangkapan-layar-antarmuka).

---

## 🧪 Pengujian

Repositori menyertakan rangkaian pengujian otomatis yang komprehensif yang mencakup antrean tugas, pemrosesan media, loop orkestrator AI, penyamaran rahasia, dan penemuan topik viral:

```bash
# Jalankan seluruh rangkaian pengujian
pytest tests/
# 38 lulus
```

---

## 🤝 Dukungan & Terhubung

Membangun dan memelihara proyek open-source ini membutuhkan banyak waktu dan tenaga! Jika alat ini membantu Anda mengembangkan kanal, mengotomatiskan alur kerja, atau menghasilkan uang, pertimbangkan untuk mendukung saya:

- ☕ **Traktir Saya Kopi:** [buymeacoffee.com/naqash](https://buymeacoffee.com/naqash)
- 💖 **Dukung di Patreon:** [patreon.com/c/naqashafzal](https://www.patreon.com/c/naqashafzal)
- 📸 **Ikuti di Instagram:** [@naqashafzal](https://www.instagram.com/naqashafzal/)
- 📺 **Berlangganan di YouTube:** [@naqashai](https://www.youtube.com/@naqashai)

Dukungan Anda membantu saya terus memperbarui alat ini, menambahkan fitur AI baru, dan menjaga inti tetap open-source untuk semua orang!

---

## ⚠️ Pemecahan Masalah

- **Audio Clipper tidak sinkron:** Pastikan Anda menggunakan kode backend terbaru. Kami memaksa `-c:a aac` saat ekstraksi FFmpeg untuk mencegah pergeseran PTS audio.
- **Klip 0,00 dtk dihasilkan:** Ini berarti AI tidak dapat mengurai stempel waktu. Pastikan `pipeline_shorts.py` memformat potongan transkrip dengan tanda kurung `[start - end]`.
- **Error FFmpeg / "Subtitles not found":** Pastikan FFmpeg terinstal secara global di mesin Anda dan `ffmpeg` dikenali sebagai perintah di terminal Anda.
- **Kunci Rahasia Tampil sebagai `sk-***`:** Ini adalah fitur pengerasan keamanan yang disengaja. Saat memperbarui kolom konfigurasi lain, kunci yang tersimpan dipertahankan dengan aman tanpa ditimpa oleh nilai yang disamarkan.

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah Lisensi MIT.
