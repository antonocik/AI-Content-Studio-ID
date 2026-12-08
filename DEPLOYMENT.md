# Deployment

Deployment ini adalah Studio administrator tunggal. Semua browser yang terautentikasi berbagi
konfigurasi, tugas, media, dan akun publikasi. Deployment ini tidak menyediakan isolasi
penyewa (tenant). Jalankan satu proses backend per direktori data; saat startup aturan ini ditegakkan.

## Instalasi yang sudah ada

Hentikan server lama dan cadangkan data hasil generasi repositori terlebih dahulu. Jalankan:

```sh
python scripts/migrate_data.py
```

Perintah ini menyalin database SQLite lama, konfigurasi, token OAuth, kampanye, dan
profil browser VideoFX ke `data/` tanpa mengganti file tujuan yang sudah ada.
Kredensial klien Google diimpor ke konfigurasi privat. Simpan file lama
sebagai cadangan hingga deployment baru terverifikasi. Jangan pernah menyajikan `data/` sebagai
direktori statis. Rute unduhan media juga menolak file database dan JSON.

## Compose

1. Salin `.env.example` ke `.env`. Atur `STUDIO_API_TOKEN` acak yang panjang dan
   `STUDIO_PUBLIC_ORIGIN` sebenarnya (misalnya `https://studio.example.com`). Hasilkan
   token dengan `python -c 'import secrets; print(secrets.token_urlsafe(32))'`.
2. Buat `data`, `workspace`, `outputs`, `assets`, `agent_workspace`, dan
   `videofx_outputs`. Backend berjalan sebagai UID/GID 1000; buat direktori tersebut
   dapat ditulis oleh akun itu. Jaga `data/` tetap privat (`0700`).
3. Jalankan `docker compose up --build -d`. Port backend dan frontend bersifat internal;
   proxy hanya mendengarkan di port loopback host 8080.
4. Letakkan reverse proxy HTTPS Anda di depan `127.0.0.1:8080`, dengan mempertahankan
   header Host dan WebSocket upgrade. Masuk di `/login` menggunakan token Studio. Cookie
   aman aktif secara bawaan. Untuk evaluasi HTTP lokal saja, atur
   `STUDIO_SECURE_COOKIES=false` dan origin `http://localhost:8080`.

URL frontend menggunakan origin browser. Panggilan API, media, dan WebSocket semuanya
melalui proxy yang sama; tidak ada token API publik yang dikompilasi ke JavaScript. Proxy
membatasi unggahan dan percobaan login. Aplikasi juga membatasi badan permintaan, termasuk
unggahan chunked, dan menghapus file parsial yang kelebihan ukuran.

Semua direktori persisten di-mount. Cadangkan `data/` dan media bersamaan saat
tugas dihentikan; gunakan API backup SQLite untuk pencadangan database langsung. Merotasi
`STUDIO_API_TOKEN` dan memulai ulang backend akan membatalkan sesi yang ada.

## Pengembangan lokal

Gunakan Python 3.12, Node 22+, dan FFmpeg. Instal `requirements.lock` dan jalankan
`npm ci` di dalam `web/`. Atur `STUDIO_SECURE_COOKIES=false` untuk pengembangan HTTP,
lalu jalankan backend di port 8008 dan frontend di port 3000. Next.js mem-proxy
`/api/` ke `127.0.0.1:8008`. Atur `CORS_ORIGINS=http://localhost:3000` bila diperlukan.
Saat `STUDIO_API_TOKEN` tidak diatur, token privat dibuat di
`data/studio-token`; gunakan di `/login`. Autentikasi tidak pernah dinonaktifkan.

Untuk backend di tempat lain, atur `STUDIO_BACKEND_URL` sebelum membangun Next.js. Reverse
proxy Compose merutekan WebSocket secara langsung; gunakan proxy itu jika server Next.js
pengembangan tidak meneruskan upgrade WebSocket di lingkungan Anda.

## YouTube

Konfigurasikan `YOUTUBE_CLIENT_ID` dan `YOUTUBE_CLIENT_SECRET` melalui endpoint
`POST /api/config` yang terautentikasi (atau migrasikan `client_secrets.json` yang ada). Daftarkan
`${STUDIO_PUBLIC_ORIGIN}/api/social/youtube/callback` sebagai URI redirect web Google OAuth
persis. Compose mengatur `YOUTUBE_REDIRECT_URI` ke URL tersebut. Callback menggunakan
GET, nilai state kedaluwarsa yang terikat browser, dan konsumsi state sekali pakai.
OAuth dan unggahan sebenarnya memerlukan kredensial Google dan penyiapan persetujuan Anda.

## Pemulihan tugas

Pekerjaan dikomit ke SQLite sebelum diajukan. Tugas dalam antrean diajukan ulang saat
server dimulai. Pekerjaan berjalan yang terhenti ditandai `interrupted`; tidak pernah
diulang otomatis karena panggilan penyedia dapat menagih biaya atau menimbulkan efek samping.
Gunakan `POST /api/jobs/{job_id}/retry` yang terautentikasi untuk mencoba ulang tugas gagal
atau terhenti dari argumen yang tersimpan. Orkestrasi papan cerita mempertahankan checkpoint
tahap yang ada; pipeline lain dapat mengulang pekerjaan sebelumnya bila dicoba ulang secara eksplisit.
Sebuah tugas tidak boleh memiliki dua tugas aktif. Penerimaan antrean dibatasi 100 tugas dan dua
thread worker. Saat mati, server menunggu worker sebelum melepaskan kunci proses.

## Pemeriksaan

```sh
pip install -r requirements.lock
pip check
pytest tests/ -q
cd web
npm ci
npm run lint
npm run build
npm audit --omit=dev --audit-level=high
```

GitHub Actions menjalankan pemeriksaan ini. Lint gagal pada error atau peringatan.
Perubahan tetap memerlukan uji staging dengan kredensial penyedia nyata sebelum peluncuran.
