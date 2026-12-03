SORTIFY - STUDENT ANALYTICS (FLASK)

CARA MENJALANKAN DI WINDOWS
1. Ekstrak folder Sortify_Flask.zip.
2. Pastikan Python sudah terpasang. Cek dengan: python --version
3. Buka folder Sortify_Flask di Visual Studio Code.
4. Buka Terminal > New Terminal.
5. (Disarankan) Buat virtual environment:
   python -m venv venv
6. Aktifkan:
   venv\Scripts\activate
7. Install Flask:
   pip install -r requirements.txt
8. Jalankan:
   python app.py
9. Buka browser dan akses:
   http://127.0.0.1:5000

DATA CSV
- File data_nilai_mahasiswa_10000.csv harus berada satu folder dengan app.py.
- Kolom wajib: NIM, Nama, Prodi, Nilai.
- File CSV di dalam paket ini hanya berisi 20 baris contoh agar aplikasi bisa langsung dicoba.
- Ganti/isi dengan dataset asli 10.000 data milikmu jika ingin menguji dataset tersebut.
- Jangan mengubah nama header kolom.

FITUR
- Dashboard dengan total mahasiswa, rata-rata, nilai tertinggi, dan terendah.
- Pencarian NIM, nama, dan program studi.
- Pengurutan ascending/descending dengan Bubble, Selection, Insertion, Merge, dan Quick Sort.
- Pagination data mahasiswa.
- Tabel analisis kompleksitas.
- Benchmark waktu eksekusi lima algoritma.
- Grafik perbandingan dan infografis hasil pengujian.
- Cetak infografis melalui fitur Print browser.

CATATAN
- Ini adalah server lokal. Alamat localhost hanya dapat diakses dari komputer yang menjalankan server.
- Pengujian algoritma O(n^2) pada 10.000 data bisa membutuhkan waktu cukup lama. Tunggu sampai status pengujian selesai.
- Chart.js dan font Inter menggunakan CDN sehingga tampilan grafik/font membutuhkan koneksi internet. Fitur utama Flask tetap berjalan secara lokal.
- Untuk menghentikan server, tekan Ctrl+C pada terminal.
