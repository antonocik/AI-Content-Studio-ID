# Validasi

Perubahan menangani tinjauan produksi pada commit dasar `e5d73bc`.

- Rangkaian backend: 38 lulus secara lokal pada Python 3.12 dan di container backend
  non-root dengan sumber server/config/test final di-mount hanya-baca.
- Frontend: build produksi Next.js 16.4.3 lulus; lint lulus dengan 0 error
  dan 0 peringatan. Perintah lint menerapkan batas nol peringatan.
- Audit dependensi npm produksi: 0 kerentanan.
- Konsistensi dependensi Python: `pip check` lulus.
- Image Docker backend dan frontend berhasil dibangun. CA proxy lingkungan terkelola
  disediakan sebagai BuildKit secret untuk langkah instalasi berjaringan.
- Validasi konfigurasi Nginx dan validasi konfigurasi Compose lulus.
- Uji asap HTTP melalui proxy frontend Next.js: halaman login 200,
  API tanpa autentikasi 401, masuk 303, API terautentikasi 200, unduhan database
  403, daftar tugas terautentikasi 200.
- `git diff --check` lulus.

Generasi AI eksternal, persetujuan/unggahan Google nyata, ingress HTTPS operator,
dan akses desktop/browser VideoFX memerlukan validasi staging dengan kredensial dan
infrastruktur nyata. Login interaktif VideoFX memerlukan browser desktop; container
backend standar tidak menyediakan sesi desktop.
Rilis ini memberlakukan satu proses backend dan akses administrator bersama;
tidak menambahkan isolasi penyewa atau worker terdistribusi.
