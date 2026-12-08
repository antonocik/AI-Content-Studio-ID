# 🛠️ AI Content Studio - Panduan Instalasi Lengkap

Panduan ini akan memandu Anda melalui proses instalasi lengkap dari awal, termasuk cara menginstal dependensi sistem yang dibutuhkan seperti FFmpeg.

## Langkah 1: Persyaratan Sistem

Sebelum menyentuh kode, Anda perlu memastikan tiga dependensi inti terinstal di komputer Anda:

### 1. Python 3.10+
- **Windows:** Unduh dari [python.org](https://www.python.org/downloads/). Saat installer berjalan, **pastikan Anda mencentang kotak "Add Python to PATH"**.
- **Mac:** Instal melalui Homebrew: `brew install python`

### 2. Node.js (v18+)
- Unduh dan instal versi LTS dari [nodejs.org](https://nodejs.org/). Ini akan menginstal `node` dan `npm` sekaligus.

### 3. FFmpeg (Langkah Krusial)
FFmpeg adalah mesin pemrosesan video yang memotong, memangkas, dan membakar subtitel ke dalam video. Jika tidak terinstal, aplikasi **akan crash** saat pembuatan video.

**Instalasi Windows:**
1. Unduh build Windows dari [gyan.dev](https://www.gyan.dev/ffmpeg/builds/ffmpeg-git-full.7z).
2. Ekstrak folder menggunakan 7-Zip atau WinRAR.
3. Ganti nama folder hasil ekstrak menjadi `ffmpeg` dan pindahkan ke akar drive `C:\` Anda (sehingga berada di `C:\ffmpeg`).
4. **Tambahkan ke PATH:**
   - Tekan tombol Windows dan cari "Environment Variables".
   - Klik "Edit the system environment variables".
   - Klik tombol "Environment Variables..." di bagian bawah.
   - Di bawah "System variables", temukan variabel bernama `Path`, pilih, lalu klik "Edit".
   - Klik "New" dan tempel: `C:\ffmpeg\bin`
   - Klik OK di semua jendela untuk menyimpan.
   - *Mulai ulang komputer atau terminal Anda agar perubahan berlaku.*

**Instalasi Mac:**
```bash
brew install ffmpeg
```

---

## Langkah 2: Penyiapan Backend (FastAPI & Pipeline AI)

Backend menangani pemrosesan video AI, pengunduhan, dan interaksi API.

1. Buka terminal dan navigasikan ke direktori root proyek ini:
   ```bash
   cd AI-Content-Studio
   ```

2. Buat virtual environment untuk mengisolasi dependensi Python:
   ```bash
   python -m venv .venv
   ```

3. Aktifkan virtual environment:
   - **Windows:** `.venv\Scripts\activate`
   - **Mac/Linux:** `source .venv/bin/activate`

4. Instal semua paket Python yang dibutuhkan (FastAPI, yt-dlp, whisper, dll.):
   ```bash
   pip install -r requirements.txt

   # Catatan: Pastikan python-multipart terinstal agar unggahan file berfungsi:
   pip install python-multipart
   ```

---

## Langkah 3: Penyiapan Frontend (Dasbor Next.js)

Frontend menyediakan UI dan dasbor modern untuk mengendalikan alat-alat AI.

1. Buka **jendela terminal baru yang terpisah** (biarkan terminal backend tetap terbuka).
2. Navigasikan ke folder `web` di dalam proyek:
   ```bash
   cd AI-Content-Studio/web
   ```
3. Instal modul Node:
   ```bash
   npm install
   ```

---

## Langkah 4: Menjalankan Studio

Untuk menjalankan AI Content Studio, Anda perlu menjalankan **kedua** server secara bersamaan.

**Terminal 1 (Backend):**
Pastikan virtual environment Anda aktif (Anda akan melihat `(.venv)` di prompt), lalu jalankan:
```bash
python server/main.py
```
*(Backend berjalan di http://localhost:8008)*

**Terminal 2 (Frontend):**
Navigasikan ke folder `web`, lalu jalankan:
```bash
npm run dev
```
*(Frontend berjalan di http://localhost:3000)*

---

## Langkah 5: Menyiapkan Kunci API Anda

1. Buka browser dan kunjungi `http://localhost:3000`.
2. Klik tab **Pengaturan** di bilah samping.
3. Tempel **Kunci API Google Gemini** Anda (Anda bisa mendapatkannya gratis dari [Google AI Studio](https://aistudio.google.com/)).
4. Klik **Simpan Konfigurasi**.

**🎉 Semua sudah siap! Kunjungi tab Klip Magis atau Studio Podcast untuk mulai membuat konten AI viral!**
