# Empat petualangan baru Mathoria

[**Buka kartu dan coba tantangannya**](https://yudika-web.github.io/mathoria/?v=680#rencana-game)

**Status V6.8** — [Tambang Kristal](https://yudika-web.github.io/mathoria/?v=651#tambang-kristal), [Labirin Bintang](https://yudika-web.github.io/mathoria/?v=660#labirin-bintang), [Menara Kristal](https://yudika-web.github.io/mathoria/?v=670#menara-kristal) dan [Lompat Angka](https://yudika-web.github.io/mathoria/?v=680#lompat-angka) sudah bisa dimainkan. Baca [panduan bermain](README.md). Dokumen ini menyimpan rancangan awal. Tiga contoh interaktif tanpa skor tersedia di bagian Pemanasan.

![Empat konsep arena Mathoria](art/plans.webp)

| Arena | Keputusan pemain | Tujuan belajar | Tanda berhasil |
| --- | --- | --- | --- |
| Tambang Kristal | Pilih jalur dan dua kristal | Pasangan bilangan, operasi balik | Lift terakhir mencapai permukaan |
| Labirin Bintang | Pilih simpang dan urutan bintang | Pola bilangan naik dan turun | Semua lentera menyala dan Lumi tiba di gerbang |
| Menara Kristal | Pilih letak, jenis, dan biaya menara | Perkalian, pembagian, perencanaan anggaran | Gerbang masih berdiri setelah gelombang terakhir |
| Lompat Angka | Pilih batu dan waktu melompat | Kelipatan, faktor, faktorisasi prima | Jembatan utuh dan Milo menyentuh bendera |

## 1. Tambang Kristal

**Misi.** Milo membawa kristal dari terowongan ke lift. Tiap lantai menampilkan satu target dan dua tempat di tas. Anak bisa merencanakan pasangan sambil melihat letak kristal dan rute robot Rone.

- **Gerak.** Panjat tangga antarlantai, bergelantungan pada tali, turun ke pelataran dan gali satu petak tanah di kiri atau kanan bawah. Batu keras menopang tangga dan tidak bisa digali.
- **Lawan dan rintangan.** Rone mengejar lewat tangga terdekat. Ia bisa terjebak di galian selama tiga detik. Tanah berpendar sebelum pulih. Jika Milo tertutup tanah, ia kembali ke pos aman. Di lantai lanjut, gerobak tambang melintas setelah lampu menyala.
- **Matematika.** Target 20, tersedia 7, 12, 9 dan 8. Setelah mengambil 12, indikator menampilkan “12 + ? = 20”. Ambil 8 dan aktifkan lift. Jika membawa 9, lift menunjukkan “21, kelebihan 1”. Pemain dapat menukar kristal di lift tanpa mengulangi lantai.
- **Kontrol.** Tombol arah dan Z/X untuk menggali. Di HP gunakan tombol arah dan dua tombol gali. Menyentuh kristal mengambilnya jika ada ruang di tas.
- **Tahapan.** Penjumlahan sampai 20 dengan satu robot, selisih positif sampai 100, lalu pasangan perkalian dengan dua robot dan gerobak. Untuk pengurangan, letakkan bilangan besar lebih dulu dengan petunjuk urutan di tas.

**Uji utama.** Setiap lift mempunyai pasangan yang bisa dijangkau. Pemain dapat menukar isi tas yang penuh. Lantai yang pulih tidak menghilangkan kristal. Setelah pemain kembali ke pos, pasangan masih bisa diselesaikan.

## 2. Labirin Bintang

**Misi.** Lumi si kelinci menelusuri taman pada malam hari. Ia harus mengumpulkan angka sesuai aturan deret sambil menghindari landak. Jalur buruan dan posisi angka membuat keputusan di setiap simpang berbeda.

- **Gerak.** Lumi berlari terus sampai terhalang dinding. Satu belokan dapat disiapkan sebelum tiba di simpang. Pemain bisa berbalik arah atau memakai terowongan yang menghubungkan dua sisi taman.
- **Lawan dan rintangan.** Landak ungu mengikuti jejak Lumi. Landak jingga memotong jalur di simpang berikutnya. Bunga es memperlambat keduanya selama empat detik. Pintu pagar berkedip sebelum menutup.
- **Matematika.** Mulai dari 4 dengan aturan tambah 4. Ambil 8, 12, lalu 16. Jika pemain mengambil 18 setelah 12, bintang itu memantul dan petunjuk “12 + 4 = ?” muncul. Bintang salah tidak menghapus urutan yang sudah benar.
- **Kontrol.** Tombol arah, usapan singkat, atau tombol layar. Penanda panah menunjukkan belokan yang sudah disiapkan.
- **Tahapan.** Deret naik dengan satu pengejar, hitung mundur dengan dua pengejar, lalu pola bergantian seperti +2, +3, +2, +3. Aturan aktif selalu terlihat. Sesudah lentera terakhir menyala, pemain harus mencapai gerbang.

**Uji utama.** Angka berikutnya selalu bisa dicapai, termasuk jika jalur yang benar melewati angka pengecoh. Pengejar tidak muncul di pintu keluar terowongan saat pemain keluar. Periksa bahwa sentuhan lama tidak memicu belokan ganda.

## 3. Menara Kristal

**Misi.** Lindungi gerbang kastel dari gelombang monster jeli. Pemain memasang dan meningkatkan menara di petak yang tersedia. Setiap pembelian memperlihatkan jangkauan dan sisa kristal sebelum dikonfirmasi.

| Menara | Biaya awal | Peran | Keputusan penting |
| --- | ---: | --- | --- |
| Panah | 30 | 6 poin per tembakan ke satu target | Tempatkan di tikungan panjang |
| Es | 40 | Kurangi kecepatan musuh sebesar 30% selama dua detik | Perlambat musuh sebelum zona tembak |
| Petir | 50 | 4 poin ke masing-masing dari maksimal tiga musuh | Bidik rombongan yang berdekatan |

- **Strategi.** Modal awal 90 kristal. Dua panah dan satu es membutuhkan 100, sehingga pemain harus mengubah rencana. Panah dan petir membutuhkan 80 dan menyisakan 10. Gelombang baru memberi tambahan kristal. Menara bisa ditingkatkan atau dijual saat jeda.
- **Lawan dan rintangan.** Jeli kecil berlari cepat, jeli baja membawa perisai, dan jeli raksasa membelah menjadi dua saat perisainya habis. Musuh yang lolos mengurangi daya gerbang. Gerbang mulai dengan lima hati.
- **Matematika.** Saat jeda, rencanakan jumlah tembakan panah untuk menghancurkan perisai 24 poin. Empat tembakan memberi 4 × 6 = 24. Tiga menyisakan 6 poin. Lima memakai satu tembakan lebih banyak. Perhitungan tepat memberi energi bonus untuk gelombang berikutnya.
- **Kontrol.** Klik atau ketuk petak, pilih menara lalu konfirmasi. Ketuk menara untuk melihat jangkauan, peningkatan dan harga jual. Tombol jeda memberi waktu untuk berhitung.
- **Tahapan.** Tiga gelombang satu jalur, lima gelombang dengan cabang, lalu tujuh gelombang dengan jeli raksasa. Pemain menang jika daya gerbang masih tersisa.

**Uji utama.** Ada strategi menang dengan modal awal tanpa bonus jawaban. Saldo tidak bisa negatif. Tembakan yang telah mengenai target tidak dihitung dua kali. Waktu musuh berhenti selama perencanaan.

## 4. Lompat Angka

**Misi.** Bawa Milo berlari melintasi pulau terapung, pilih angka di jalur atas atau bawah, dan sentuh bendera ungu di puncak. Angka yang tepat menyusun jembatan di depan bendera.

- **Gerak.** Kamera mengikuti Milo dari samping. Tahan tombol lompat untuk melompat lebih tinggi. Pijakan bergerak, angin, lubang, dan lantai rapuh menguji waktu lompatan.
- **Musuh.** Kumbang berpatroli di tanah dan burung melintas setelah bayangannya terlihat. Lompat melewati kumbang atau ambil jalur bawah untuk menghindari burung.
- **Kontrol.** Panah kiri/kanan dan spasi. Di HP, tombol gerak di kiri dan lompat di kanan mendukung dua sentuhan bersamaan.
- **Pemulihan.** Angka yang salah menampilkan alasan singkat tanpa mengurangi nyawa. Jatuh ke lubang atau menyentuh musuh mengembalikan Milo ke pos aman terakhir dengan perlindungan singkat. Angka benar tetap tersimpan. Di tepi jembatan, jalur balik membawa Milo ke angka yang terlewat.

| Misi | Batu yang tersedia | Cara membangun jembatan |
| --- | --- | --- |
| Kelipatan 4 | 8, 10, 12, 15, 16 | Pilih 8, 12, 16. Ketiganya habis dibagi 4. |
| Faktor 18 | 2, 4, 6, 8, 9 | Ambil semua faktor yang tersedia, yaitu 2, 6, 9. Daftar faktor lengkapnya 1, 2, 3, 6, 9, 18. |
| Faktorisasi prima 24 | 2, 4, 2, 3, 6, 2 | Gunakan 2 × 2 × 2 × 3 = 24. Angka 4 dan 6 merupakan faktor, tetapi keduanya bilangan komposit. |

**Uji utama.** Setiap lompatan wajib dapat dilakukan di HP. Setiap batu punya identitas tersendiri, termasuk tiga batu bernilai 2. Tiga batu 2 dan satu batu 3 bisa dipilih dalam urutan apa pun. Bendera baru menandai kemenangan setelah misi bilangan lengkap.

## Panduan pengembangan

1. **Buat satu arena pendek per game.** Uji kontrol sentuh, keterbacaan angka, rute kemenangan dan pemulihan setelah kesalahan.
2. **Pisahkan kesulitan berhitung dan gerak.** Anak dapat mencoba angka yang sulit dengan gerak lambat. Sediakan jeda, petunjuk Milo, label bentuk selain warna, dan pilihan suara.
3. **Uji sebelum memperluas level.** Pastikan tidak ada rute buntu, target mustahil, atau kebutuhan mengulang satu level penuh akibat satu kesalahan. Tampilkan kembali soal yang keliru dan alasannya di akhir ronde.
4. **Hubungkan prestasi setelah arena siap.** Pisahkan kesalahan gerak dari hasil numerasi. Catat progres per profil dan jaga hasil empat game lama. Hadiah hanya diberikan sekali untuk misi yang sudah selesai.
