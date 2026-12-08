@echo off
setlocal EnableDelayedExpansion
TITLE AI Content Studio Next-Gen - Peluncur 1-Klik
color 0b

:: Pastikan eksekusi dari direktori skrip
cd /d "%~dp0"

echo ===============================================================================
echo                AI CONTENT STUDIO - NEXT GENERATION v2.0
echo       Produksi Kreatif AI Otonom, Editing Video ^& Publikasi
echo ===============================================================================
echo.

:: 1. Periksa Python
echo [1/6] Memeriksa runtime Python...
python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python tidak terinstal atau tidak ada di PATH Anda!
    echo Silakan instal Python 3.10+ dari https://www.python.org/downloads/
    echo Pastikan mencentang "Add Python to PATH" saat instalasi.
    echo.
    pause
    exit /b 1
)
for /f "tokens=2 delims= " %%v in ('python --version 2^>^&1') do set PY_VER=%%v
echo       Ditemukan Python %PY_VER% (OK)

:: 2. Periksa Node.js & npm
echo.
echo [2/6] Memeriksa runtime Node.js...
node --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js tidak terinstal atau tidak ada di PATH Anda!
    echo Silakan instal Node.js 18+ dari https://nodejs.org/
    echo.
    pause
    exit /b 1
)
for /f "tokens=1 delims= " %%v in ('node --version 2^>^&1') do set NODE_VER=%%v
echo       Ditemukan Node.js %NODE_VER% (OK)

:: 3. Periksa FFmpeg
echo.
echo [3/6] Memeriksa mesin multimedia FFmpeg...
ffmpeg -version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [WARNING] FFmpeg tidak ditemukan di PATH sistem Anda!
    echo Render video, analisis gelombang, dan loudnorm audio memerlukan FFmpeg.
    echo Unduh FFmpeg dari https://ffmpeg.org/download.html atau instal via winget:
    echo   winget install Gyan.FFmpeg
    echo.
    echo Melanjutkan, tetapi beberapa langkah pembuatan video mungkin gagal tanpa FFmpeg.
    timeout /t 3 >nul
) ELSE (
    echo       Ditemukan FFmpeg [OK]
)

:: 4. Pastikan Direktori Ruang Kerja
echo.
echo [4/6] Menginisialisasi direktori penyimpanan...
if not exist "workspace" mkdir workspace
if not exist "outputs" mkdir outputs
if not exist "assets" mkdir assets
echo       Direktori ruang kerja siap.

:: 5. Siapkan Virtual Environment Python & Dependensi
echo.
echo [5/6] Memeriksa virtual environment Python dan paket...
IF NOT EXIST ".venv\Scripts\python.exe" (
    echo       Membuat Virtual Environment Python...
    python -m venv .venv
    IF %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Gagal membuat virtual environment!
        pause
        exit /b 1
    )
)

call .venv\Scripts\activate.bat
echo       Memverifikasi dependensi inti...
python -m pip install -q -r requirements.txt
IF %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Beberapa paket python gagal diinstal. Mencoba ulang dengan output verbose...
    python -m pip install -r requirements.txt
)
echo       Lingkungan Python siap.

:: 6. Periksa Dependensi Frontend
echo.
echo [6/6] Memeriksa dependensi web Frontend...
cd web
IF NOT EXIST "node_modules" (
    echo       Menginstal paket frontend...
    call npm install
) ELSE (
    echo       Dependensi frontend siap.
)
cd ..

:: Luncurkan Server
echo.
echo ===============================================================================
echo     Semua Sistem Beroperasi! Meluncurkan Studio Generasi Baru...
echo ===============================================================================
echo.
echo   - Backend API:  http://localhost:8008
echo   - Frontend UI:  http://localhost:3000
echo   - Dokumentasi Swagger: http://localhost:8008/docs
echo.

:: Mulai Server API Backend di jendela khusus
echo [INFO] Memulai Server API Backend (FastAPI / Uvicorn di :8008)...
start "AI Content Studio - API Backend [:8008]" cmd /k "title AI Content Studio - API Backend [:8008] && color 0a && cd /d "%~dp0" && call .venv\Scripts\activate.bat && python server\main.py"

:: Mulai Server Dev Next.js Frontend di jendela khusus
echo [INFO] Memulai Studio Frontend (Next.js Turbopack di :3000)...
start "AI Content Studio - Web UI [:3000]" cmd /k "title AI Content Studio - Web UI [:3000] && color 09 && cd /d "%~dp0\web" && npm run dev"

:: Tunggu 3 detik lalu luncurkan browser
echo [INFO] Membuka UI Web di browser bawaan...
timeout /t 3 /nobreak >nul
start http://localhost:3000

echo.
echo ===============================================================================
echo   Server berjalan di jendela latar belakang!
echo   Tutup jendela tersebut atau tekan Ctrl+C di dalamnya untuk menghentikan.
echo ===============================================================================
echo.
echo Tekan tombol apa pun untuk keluar dari jendela peluncur ini...
pause >nul
