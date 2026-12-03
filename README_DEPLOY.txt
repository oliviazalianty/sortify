SORTIFY - DEPLOY ONLINE KE RENDER

TUJUAN
Setelah deploy berhasil, Sortify mendapat alamat publik berakhiran onrender.com.
Kamu tidak perlu menyalakan VS Code, Python, atau laptop setiap kali membuka link.
Catatan: paket Free Render dapat tidur setelah 15 menit tidak aktif; kunjungan pertama
setelah tidur mungkin perlu menunggu aplikasi aktif kembali.

LANGKAH DEPLOY (PERLU AKUN GITHUB DAN RENDER)
1. Ekstrak ZIP ini di HP atau laptop.
2. Buat akun / masuk ke https://github.com
3. Buat repository baru, misalnya bernama sortify.
4. Unggah SEMUA isi folder proyek ke repository tersebut:
   app.py, requirements.txt, render.yaml, folder static, folder templates,
   dan data_nilai_mahasiswa_10000.csv.
   Pastikan app.py berada di root repository, bukan di dalam folder tambahan.
5. Buka https://render.com dan daftar / masuk.
6. Pilih New > Web Service.
7. Hubungkan akun GitHub, lalu pilih repository sortify yang tadi dibuat.
8. Pastikan pengaturan:
   Runtime / Language: Python
   Build Command: pip install -r requirements.txt
   Start Command: gunicorn app:app
   Plan: Free (jika tersedia untuk akunmu)
   Jika Render membaca render.yaml, pengaturan ini dapat terisi otomatis.
9. Klik Deploy Web Service dan tunggu sampai statusnya Live.
10. Buka alamat onrender.com yang diberikan Render. Bagikan alamat itu ke HP,
    laptop, dosen, atau teman kelompok.

PENTING
- Jangan menghapus file CSV dari repository. File itu dipakai untuk menampilkan data.
- CSV di ZIP awal ini hanya berisi 20 baris contoh, sesuai README asli.
  Ganti dengan CSV berisi 10.000 data jika ingin menampilkan dataset lengkap.
- Jangan mengganti nama header CSV: NIM, Nama, Prodi, Nilai.
- Jangan mengunggah data mahasiswa asli yang bersifat pribadi ke repository publik.
  Jika datanya sensitif, gunakan repository private dan pastikan aksesnya dibatasi.
- Render Free dapat menidurkan service setelah 15 menit tanpa aktivitas dan dapat
  membutuhkan sekitar satu menit untuk bangun lagi. Layanan gratis juga dapat restart.
- Hosting dan link online belum dibuat otomatis dari ZIP ini. Kamu tetap perlu
  menghubungkan repository GitHub ke akun Render dan menekan Deploy.

MENJALANKAN LOKAL (OPSIONAL)
pip install -r requirements.txt
python app.py
Lalu buka http://127.0.0.1:5000
