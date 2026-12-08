import os
import time
import base64
import logging
from playwright.sync_api import sync_playwright, TimeoutError

class VideoFXClient:
    """Klien untuk menghasilkan video menggunakan Google VideoFX melalui otomasi browser."""
    
    def __init__(self, user_data_dir: str):
        self.user_data_dir = user_data_dir
        self.url = "https://aitestkitchen.withgoogle.com/tools/video-fx"

    def login_if_needed(self):
        """Membuka browser berjendela agar pengguna dapat login jika belum."""
        with sync_playwright() as p:
            logging.info(f"Membuka browser untuk login (Profil: {self.user_data_dir})...")
            browser = p.chromium.launch_persistent_context(
                user_data_dir=self.user_data_dir,
                headless=False,
                channel="chrome",
                args=["--disable-blink-features=AutomationControlled"],
                ignore_default_args=["--enable-automation"]
            )
            page = browser.new_page()
            page.goto(self.url)
            
            logging.info("Silakan masuk ke Akun Google Anda jika diminta.")
            logging.info("Menunggu area input prompt VideoFX muncul...")
            
            try:
                # Tunggu sesuatu yang menandakan kita sudah masuk, mis. textarea prompt
                # Gunakan selector lebih tangguh agar tidak cocok dengan textarea recaptcha tersembunyi
                prompt_locator = page.locator('textarea:not(.g-recaptcha-response), [contenteditable="true"], [role="textbox"], input[type="text"]').locator("visible=true").first
                prompt_locator.wait_for(timeout=300000) # 5 minutes for user to log in
                logging.info("Login berhasil. Area prompt ditemukan!")
            except TimeoutError:
                logging.error("Login habis waktu atau area prompt VideoFX tidak ditemukan.")
            finally:
                browser.close()

    def generate_video(self, prompt: str, output_path: str, on_frame_callback=None, stop_event=None):
        """Menghasilkan video dengan mengotomasi UI VideoFX dan mengunduhnya ke output_path."""
        logging.info(f"Membuat video dengan Google VideoFX (Otomasi Browser): '{prompt}'")
        
        with sync_playwright() as p:
            browser = p.chromium.launch_persistent_context(
                user_data_dir=self.user_data_dir,
                headless=False,
                channel="chrome",
                args=["--disable-blink-features=AutomationControlled"],
                ignore_default_args=["--enable-automation"]
            )
            page = browser.new_page()
            
            # Cegat unduhan
            def handle_download(download):
                logging.info("Unduhan dicegat! Menyimpan video...")
                download.save_as(output_path)
            
            page.on("download", handle_download)
            
            try:
                page.goto(self.url, wait_until="networkidle")
                
                # 1. Masukkan prompt
                # Gunakan selector lebih tangguh agar tidak cocok dengan textarea recaptcha tersembunyi
                prompt_locator = page.locator('textarea:not(.g-recaptcha-response), [contenteditable="true"], [role="textbox"], input[type="text"]').locator("visible=true").first
                prompt_locator.wait_for(timeout=30000)
                
                # Terkadang input memiliki teks placeholder yang perlu dihapus atau ditimpa
                prompt_locator.fill(prompt)
                time.sleep(1)
                
                # 2. Klik "Generate"
                # Tombol generate mungkin tombol dengan teks "Generate" atau ikon
                # Kami akan mencari tombol yang mengandung kata Generate (tanpa membedakan huruf besar-kecil)
                generate_button = page.locator('button:has-text("Generate"), button[aria-label="Generate"], button[title="Generate"]').first
                generate_button.click()
                
                logging.info("Pembuatan dimulai. Menunggu penyelesaian (ini bisa memakan beberapa menit)...")
                
                # 3. Tunggu pembuatan video selesai
                # VideoFX menampilkan bilah progres atau spinner. Saat selesai, elemen video biasanya muncul dan diputar
                # Kami menunggu elemen video yang baru ditambahkan atau tombol unduh.
                # Karena DOM persisnya rumit, kami dapat menunggu tombol unduh.
                # Tombol unduh biasanya 'button:has-text("Download")' atau memiliki ikon unduh.
                # Jika tombol unduh tidak ditemukan, kami dapat mengekstrak src video.
                
                # Mari tunggu tombol unduh atau elemen video
                # Pembuatan video di Veo biasanya butuh 1-2 menit.
                download_btn_selector = 'button:has-text("Download"), button[aria-label*="Download"], a[download]'
                
                try:
                    start_time = time.time()
                    download_found = False
                    
                    while time.time() - start_time < 300: # Wait up to 5 minutes
                        if stop_event and stop_event.is_set():
                            raise InterruptedError("VideoFX generation was cancelled by the user.")
                            
                        if on_frame_callback:
                            try:
                                screenshot_bytes = page.screenshot(type="jpeg", quality=40)
                                b64_str = base64.b64encode(screenshot_bytes).decode("utf-8")
                                on_frame_callback(b64_str)
                            except Exception:
                                pass
                        
                        try:
                            page.wait_for_selector(download_btn_selector, timeout=1000)
                            download_found = True
                            break
                        except TimeoutError:
                            pass
                    
                    if not download_found:
                        raise TimeoutError("Download button not found after 5 minutes.")
                        
                    logging.info("Tombol unduh ditemukan, memulai unduhan...")
                    
                    with page.expect_download(timeout=60000) as download_info:
                        page.locator(download_btn_selector).first.click()
                    
                    download_info.value.save_as(output_path)
                    logging.info(f"Video disimpan ke {output_path}")
                    
                except TimeoutError:
                    logging.warning("Tombol unduh tidak ditemukan. Mencoba mengekstrak sumber video secara langsung...")
                    # Fallback: cari tag video
                    page.wait_for_selector("video", timeout=30000)
                    video_element = page.locator("video").first
                    video_url = video_element.get_attribute("src")
                    
                    if video_url:
                        logging.info(f"Sumber video ditemukan: {video_url[:50]}...")
                        # Jika blob, kami harus mengevaluasi JS untuk mengunduhnya
                        if video_url.startswith("blob:"):
                            script = """
                            async () => {
                                const video = document.querySelector('video');
                                const response = await fetch(video.src);
                                const blob = await response.blob();
                                return new Promise(resolve => {
                                    const reader = new FileReader();
                                    reader.onloadend = () => resolve(reader.result);
                                    reader.readAsDataURL(blob);
                                });
                            }
                            """
                            data_url = page.evaluate(script)
                            import urllib.request
                            import base64
                            response = urllib.request.urlopen(data_url)
                            with open(output_path, 'wb') as f:
                                f.write(response.file.read())
                            logging.info(f"Video disimpan ke {output_path} melalui ekstraksi Blob.")
                        else:
                            import requests
                            response = requests.get(video_url)
                            with open(output_path, 'wb') as f:
                                f.write(response.content)
                            logging.info(f"Video disimpan ke {output_path} melalui URL standar.")
                    else:
                        raise RuntimeError("Could not find video element or download button.")
                
            except Exception as e:
                logging.error(f"Pembuatan VideoFX gagal: {e}")
                # Simpan screenshot untuk debugging
                debug_path = output_path.replace(".mp4", "_debug_error.png")
                page.screenshot(path=debug_path)
                logging.info(f"Screenshot debug disimpan ke {debug_path}")
                raise e
            finally:
                browser.close()

