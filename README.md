# Mathoria – Petualangan Angka

[Mainkan Mathoria](https://yudika-web.github.io/mathoria/)

Mathoria adalah aplikasi numerasi berbahasa Indonesia untuk anak. Milo si kucing penyihir mengajak pemain berlatih lewat gambar, soal cerita, dan permainan singkat.

## Rancangan belajar

1. Pilih nama panggilan dan avatar dari menu profil. Gunakan profil terpisah jika perangkat dipakai bergantian.
2. Pilih topik dan tingkat Mudah, Sedang, atau Sulit. Setiap ronde berisi lima soal acak. Anak dapat berlatih tanpa batas waktu.
3. Amati benda, kelompok, blok nilai tempat, garis bilangan, model luas, atau potongan pecahan. Buka petunjuk bila diperlukan.
4. Coba lagi jika jawaban pertama meleset. Pelajari cara menghitung sebelum melanjutkan.
5. Cek bintang, lencana, dan hasil per topik di Prestasi. Setiap soal menghasilkan satu bintang jika dijawab tepat pada percobaan pertama.

| Topik | Representasi dan tujuan |
| --- | --- |
| Penjumlahan dan pengurangan | Gabungkan atau ambil benda, lalu beralih ke puluhan dan ratusan |
| Perkalian dan pembagian | Susun kelompok sama banyak dan bagikan secara merata |
| Desimal | Gunakan garis bilangan untuk melompat dalam persepuluhan dan perseratusan |
| Pangkat | Hubungkan persegi dan lapisan kubus dengan perkalian berulang |
| Pecahan | Kenali bagian utuh, jumlahkan pecahan, dan samakan penyebut |
| Soal cerita | Pilih satu topik atau campur konteks sehari-hari |

## Arena permainan

- **Tank Angka** – bidik dan tembak sasaran bernomor.
- **Pancing Pintar** – tangkap ikan yang membawa hasil hitungan.
- **Bom Labirin** – arahkan pemain di labirin dan gunakan bom untuk membuka peti jawaban.
- **Roket Bintang** – pindahkan roket ke jalur yang tepat untuk meraih bintang.

## Menjalankan aplikasi

Unduh ZIP dari GitHub, ekstrak semua berkas, lalu buka `index.html` di peramban modern. Untuk alamat penyimpanan yang konsisten, gunakan GitHub Pages atau jalankan `python -m http.server 8000` dari folder proyek. Aplikasi memakai HTML, CSS, dan JavaScript tanpa proses build.

Progres disimpan dengan localStorage di peramban yang digunakan. Nama dan hasil belajar tidak dikirim oleh aplikasi ke server. Profil pada peramban yang sama bisa dibuka oleh pengguna perangkat lain. Gunakan nama panggilan. Menghapus data situs atau keluar dari sesi privat dapat menghapus simpanan.
