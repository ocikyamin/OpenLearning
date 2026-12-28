export const exercises = {
  'DSS': [
    {
      question: 'Dalam SAW, biaya pengiriman termurah Rp12.000. Berapa nilai normalisasi biaya Rp16.000 jika biaya termasuk kriteria cost?',
      options: ['0,25', '0,75', '1,33'], answer: 1,
      why: 'Untuk cost positif, bagi biaya minimum dengan biaya alternatif. Hasil 12.000 ÷ 16.000 = 0,75. Biaya termurah mendapat nilai 1.'
    },
    {
      question: 'MAUT memakai utilitas linear untuk daya tahan baterai. Jika 4 jam bernilai 0 dan 12 jam bernilai 1, berapa utilitas 10 jam?',
      options: ['0,75', '0,83', '0,50'], answer: 0,
      why: 'Posisi 10 jam berada 6 jam di atas batas bawah dalam rentang 8 jam. Utilitasnya (10 − 4) ÷ (12 − 4) = 0,75.'
    },
    {
      question: 'Bobot mutu 60% dan harga 40%. Skor normalisasi (mutu, harga) A adalah (1; 0,5) dan B (0,8; 0,9). Siapa unggul dalam SAW?',
      options: ['A dengan skor 0,80', 'Keduanya seri', 'B dengan skor 0,84'], answer: 2,
      why: 'A mendapat 0,60 + 0,20 = 0,80. B mendapat 0,48 + 0,36 = 0,84. Skor harga sudah dinormalisasi sehingga tidak perlu dibalik lagi.'
    }
  ],
  'Linux': [
    {
      question: 'Ubuntu sudah terpasang di WSL. Perintah Windows mana yang menunjukkan apakah distro itu memakai WSL 1 atau 2?',
      options: ['wsl --list --verbose', 'wsl --list --online', 'wsl --version'], answer: 0,
      why: 'Kolom VERSION pada daftar verbose menunjukkan versi WSL tiap distro. Opsi --version menampilkan versi komponen WSL.'
    },
    {
      question: 'Apache di Ubuntu sudah menampilkan halaman HTML. Apa uji langsung untuk memastikan server juga menjalankan PHP?',
      options: ['Jalankan php -v di terminal', 'Buka berkas PHP lokal lewat Apache dan periksa hasil perhitungannya', 'Periksa versi MySQL'], answer: 1,
      why: 'Jika skrip menghitung 2 + 3 dan browser menerima 5, jalur web menjalankan PHP. Versi PHP di terminal hanya menguji lingkungan baris perintah.'
    },
    {
      question: 'Setelah pengguna masuk grup www-data, terminal lama masih menolak penulisan ke direktori yang bisa ditulis grup itu. Apa langkah pertama?',
      options: ['Instal ulang Apache', 'Ubah pemilik direktori menjadi root', 'Mulai sesi login baru lalu periksa grup dengan id'], answer: 2,
      why: 'Proses lama masih membawa daftar grup sebelumnya. Sesi login baru memuat keanggotaan terbaru tanpa memperluas izin direktori.'
    }
  ],
  'Master Prompt FW PARTS': [
    {
      question: 'Tim pengaduan belum sepakat siapa yang boleh menutup laporan. Dokumen mana yang perlu diperjelas sebelum memilih teknologi?',
      options: ['Daftar dependensi', 'PRD bagian peran dan aturan bisnis', 'Panduan warna antarmuka'], answer: 1,
      why: 'Hak menutup laporan menentukan perilaku produk. Spesifikasi teknis kemudian menjelaskan cara sistem menegakkan aturan itu.'
    },
    {
      question: 'Tugas “buat fitur pengaduan” terlalu luas. Mana pecahan tugas yang hasilnya bisa langsung diuji?',
      options: ['Sempurnakan semua alur pelaporan', 'Buat formulir lebih nyaman', 'Tolak laporan tanpa judul, tampilkan pesan, dan pastikan data tidak tersimpan'], answer: 2,
      why: 'Tugas ini menetapkan masukan, respons yang terlihat, dan keadaan data setelah percobaan. Ketiganya bisa diperiksa saat verifikasi.'
    },
    {
      question: 'PRD menyebut pelapor hanya boleh membaca laporan sendiri. Pengujian mana yang paling langsung memeriksa batas akses ini?',
      options: ['Masuk sebagai B lalu pastikan laporan A tidak bisa dibaca lewat tautan langsung', 'Pastikan A bisa membaca laporan sendiri', 'Pastikan daftar kosong terlihat rapi'], answer: 0,
      why: 'Membuka tautan sebagai pengguna berbeda menguji pembatasan akses pada data, bukan sekadar penyaringan daftar di layar.'
    }
  ],
  'Mobile Programming': [
    {
      question: 'Aplikasi SiLapor menunggu jawaban API saat pengguna menekan Masuk. Bagaimana mencegah permintaan ganda sekaligus memberi umpan balik?',
      options: ['Langsung buka beranda', 'Kosongkan formulir', 'Tampilkan indikator proses dan nonaktifkan tombol sampai permintaan selesai'], answer: 2,
      why: 'Indikator menjelaskan bahwa aplikasi sedang bekerja. Setelah gagal, aktifkan kembali tombol agar pengguna bisa mencoba lagi.'
    },
    {
      question: 'Saat memuat profil, API menyatakan token sesi sudah kedaluwarsa. Aplikasi tidak mendukung pembaruan token. Apa respons yang tepat?',
      options: ['Hapus sesi lokal dan minta pengguna masuk lagi', 'Ulangi permintaan dengan token yang sama', 'Simpan profil kosong sebagai hasil sukses'], answer: 0,
      why: 'Token lama tidak lagi membuktikan identitas. Login baru diperlukan untuk mendapat sesi yang sah.'
    },
    {
      question: 'Di Ionic dengan Vue, hasil Axios sudah masuk ke konsol, tetapi daftar masih kosong. Templat membaca ref bernama daftar. Di mana array hasil harus disimpan dalam skrip?',
      options: ['Di variabel lokal baru dalam fungsi', 'Di daftar.value', 'Di atribut judul halaman'], answer: 1,
      why: 'Vue melacak perubahan nilai ref. Mengisi daftar.value memperbarui sumber yang dibaca templat, sedangkan variabel lokal lain tidak terhubung ke tampilan.'
    }
  ],
  'OpenCopy': [
    {
      question: 'Formulir registrasi CodeIgniter 4 menerima dua isian kata sandi yang berbeda. Apa yang harus dilakukan sebelum membuat akun?',
      options: ['Simpan isian pertama', 'Tolak di server dan tampilkan kesalahan konfirmasi', 'Pakai isian yang lebih panjang'], answer: 1,
      why: 'Konfirmasi bertujuan menangkap salah ketik. Validasi server tetap berlaku meski pemeriksaan di browser tidak berjalan.'
    },
    {
      question: 'Pengguna sudah masuk, tetapi perannya tidak boleh membuka halaman pengelola pengaduan. Respons HTTP mana yang sesuai?',
      options: ['403 Forbidden', '401 Unauthorized', '201 Created'], answer: 0,
      why: 'Identitas pengguna sudah diketahui, tetapi izin ditolak. Status 401 dipakai ketika autentikasi yang sah belum tersedia.'
    },
    {
      question: 'Dua pengaduan berjudul sama. Saat pengguna yang berwenang mengedit satu pengaduan, bagaimana memastikan hanya baris itu yang berubah?',
      options: ['Cocokkan judul lama', 'Pilih baris terakhir yang dibuat', 'Gunakan ID unik pengaduan yang dipilih'], answer: 2,
      why: 'Judul bisa berulang dan urutan bisa berubah. ID unik menentukan tepat satu baris untuk diperbarui.'
    }
  ],
  'Pemrograman I (Visual Basic .Net)': [
    {
      question: 'Di form buku, judul berubah setelah pengguna memilih baris pada DataGridView. Nilai mana yang harus disimpan untuk mencari buku saat tombol Ubah ditekan?',
      options: ['ID buku dari baris terpilih', 'Nomor urut tampilan', 'Judul baru dari TextBox'], answer: 0,
      why: 'ID tetap menunjuk buku yang sama meski judul diedit atau tabel diurutkan kembali.'
    },
    {
      question: 'Form peminjaman harus mencatat pinjaman dan mengurangi stok. Bagaimana mencegah catatan pinjaman tersimpan jika pengurangan stok gagal?',
      options: ['Tutup form setelah perintah pertama', 'Jalankan kedua perubahan dalam satu transaksi dan batalkan jika gagal', 'Muat ulang DataGridView setelah setiap perintah'], answer: 1,
      why: 'Transaksi memungkinkan kedua perubahan disahkan bersama. Jika salah satu gagal, rollback membatalkan perubahan lainnya.'
    },
    {
      question: 'Dashboard harus menampilkan jumlah judul yang stoknya habis. Setiap baris mewakili satu judul. Perhitungan mana yang tepat?',
      options: ['Jumlahkan semua stok', 'Hitung semua baris buku', 'Hitung baris dengan stok = 0'], answer: 2,
      why: 'Saring judul yang habis lalu hitung barisnya. Menjumlahkan stok pada baris tersebut akan selalu menghasilkan nol.'
    }
  ],
  'Pemrograman II (VB.Net-MySQL)': [
    {
      question: 'Di form transaksi kafe, dua pelanggan bernama Rina. Apa yang sebaiknya dipakai sebagai ValueMember pada ComboBox pelanggan?',
      options: ['Nama pelanggan', 'Indeks pilihan', 'ID pelanggan'], answer: 2,
      why: 'DisplayMember dapat menampilkan nama, sedangkan ValueMember menyimpan kunci unik yang dipakai untuk menghubungkan transaksi dengan pelanggan.'
    },
    {
      question: 'Nota berisi 2 kopi seharga Rp15.000 per gelas dan 1 roti Rp12.000. Jumlah kopi diubah menjadi 3. Berapa total baru tanpa pajak atau diskon?',
      options: ['Rp42.000', 'Rp57.000', 'Rp72.000'], answer: 1,
      why: 'Hitung ulang subtotal kopi menjadi 3 × Rp15.000 = Rp45.000, lalu tambahkan roti Rp12.000. Jangan tambahkan seluruh subtotal baru ke total lama.'
    },
    {
      question: 'Harga kopi naik hari ini. Data apa yang perlu disimpan agar cetak ulang nota kemarin tetap menampilkan harga kemarin?',
      options: ['Harga satuan saat penjualan pada detail transaksi', 'Harga terbaru dari tabel menu saja', 'Nama kasir pada nota'], answer: 0,
      why: 'Harga pada detail transaksi merekam nilai saat penjualan. Mengambil harga terbaru dari menu dapat mengubah total nota lama.'
    }
  ],
  'Pemrograman III (PHP-MySQL)': [
    {
      question: 'Form Laravel menerima jumlah barang nol, padahal minimal satu. Di mana aturan ini sebaiknya diperiksa sebelum controller menyimpan data?',
      options: ['Di tampilan Blade saja', 'Di Form Request dengan aturan required, integer, dan min:1', 'Di halaman sukses setelah data disimpan'], answer: 1,
      why: 'Form Request memvalidasi masukan di server sebelum logika penyimpanan berjalan. Aturan integer membuat batas minimum berlaku pada nilai angka.'
    },
    {
      question: 'Satu kategori memiliki banyak produk dan setiap produk hanya punya satu kategori. Di mana kunci asing paling tepat ditempatkan?',
      options: ['category_id pada tabel produk', 'product_id pada tabel kategori', 'Daftar ID produk dalam satu kolom teks kategori'], answer: 0,
      why: 'Pada relasi satu ke banyak, setiap baris di sisi banyak menyimpan referensi ke induknya. Beberapa produk boleh memakai category_id yang sama.'
    },
    {
      question: 'Tim menambah kolom alamat pada tabel pelanggan. Bagaimana anggota lain dapat menerapkan perubahan skema yang sama di lingkungan masing-masing?',
      options: ['Ubah label formulir Blade', 'Tambahkan rute baru', 'Bagikan migration penambahan kolom dan jalankan di tiap lingkungan'], answer: 2,
      why: 'Migration mencatat perubahan struktur basis data yang bisa dijalankan ulang di lingkungan lain. Rute dan tampilan tidak mengubah tabel.'
    }
  ],
  'Praktek Komputer': [
    {
      question: 'Sel A2 berisi ADM-042. Rumus Excel mana yang mengambil kode 042 sebagai teks, termasuk nol di depan?',
      options: ['=RIGHT(A2;3)', '=LEFT(A2;3)', '=VALUE(RIGHT(A2;3))'], answer: 0,
      why: 'RIGHT mengambil tiga karakter terakhir. VALUE akan mengubah teks 042 menjadi angka 42 sehingga nol awal hilang.'
    },
    {
      question: 'Nilai minimal lulus adalah 75. Jika B2 berisi 75, rumus mana yang menerapkan batas kelulusan dengan benar untuk semua nilai angka?',
      options: ['=IF(B2>75;"Lulus";"Ulang")', '=IF(B2=75;"Lulus";"Ulang")', '=IF(B2>=75;"Lulus";"Ulang")'], answer: 2,
      why: 'Operator >= mencakup nilai tepat 75 dan semua nilai yang lebih tinggi. Operator = saja tidak meluluskan nilai 80.'
    },
    {
      question: 'Tarif layanan dicari berdasarkan kode unik di kolom pertama tabel yang tidak diurutkan. Argumen terakhir VLOOKUP mana yang meminta kecocokan persis?',
      options: ['TRUE', 'FALSE', 'Dikosongkan'], answer: 1,
      why: 'FALSE meminta kecocokan persis. TRUE atau argumen yang dihilangkan memakai pencarian perkiraan yang mengandalkan urutan data.'
    }
  ],
  'Python Programming': [
    {
      question: 'Pengguna mengetik 12 saat program menjalankan jumlah = input(). Ekspresi mana yang menghasilkan angka 15?',
      options: ['jumlah + "3"', 'jumlah + 3', 'int(jumlah) + 3'], answer: 2,
      why: 'input() menghasilkan teks. int mengubah "12" menjadi angka 12 sebelum penjumlahan. Menyambung dua teks justru menghasilkan "123".'
    },
    {
      question: 'Program harus mencetak nomor antrean 1 sampai 5. Rentang mana yang tepat untuk perulangan for?',
      options: ['range(1, 6)', 'range(1, 5)', 'range(5)'], answer: 0,
      why: 'Python menyertakan batas awal dan mengecualikan batas akhir. range(5) juga memberi lima angka, tetapi dimulai dari 0.'
    },
    {
      question: 'Sebanyak 17 buku dibagi ke dalam paket berisi 5 buku. Ekspresi mana yang menghitung buku yang tersisa setelah semua paket penuh dibuat?',
      options: ['17 // 5', '17 % 5', '17 / 5'], answer: 1,
      why: 'Tiga paket penuh memakai 15 buku. Operator % memberi sisa 2, sedangkan // memberi jumlah paket penuh, yaitu 3.'
    }
  ],
  'Teknologi Web': [
    {
      question: 'Di TaskFlow, satu tugas bisa punya banyak tag dan satu tag bisa dipakai banyak tugas. Apa isi satu baris tabel task_tag?',
      options: ['Semua nama tag dalam satu teks', 'Pasangan ID tugas dan ID tag', 'Jumlah tugas per proyek'], answer: 1,
      why: 'Setiap pasangan menyatakan satu hubungan. Melepas tag dari satu tugas cukup menghapus pasangan itu tanpa menghapus tag dari tugas lain.'
    },
    {
      question: 'API TaskFlow mengembalikan 422 beserta daftar kesalahan saat pengguna membuat proyek. Apa tindakan antarmuka yang paling membantu?',
      options: ['Arahkan pengguna ke halaman login', 'Kirim ulang data yang sama', 'Pertahankan isian dan tampilkan kesalahan di kolom terkait'], answer: 2,
      why: 'Dalam kontrak TaskFlow, 422 menandakan kegagalan validasi. Pengguna perlu memperbaiki masukan, bukan mengulangi login.'
    },
    {
      question: 'Form tambah pengguna lewat AJAX sudah menerima konfirmasi sukses. Bagaimana menampilkan data terbaru tanpa memuat ulang seluruh halaman?',
      options: ['Ambil ulang daftar lewat AJAX dan perbarui area tabel', 'Kirim ulang permintaan tambah pengguna', 'Tutup formulir tanpa mengubah daftar'], answer: 0,
      why: 'Permintaan baca menyegarkan tabel dari server. Mengulang permintaan tambah berpotensi membuat data ganda.'
    }
  ],
  'Web Programming': [
    {
      question: 'Tiga kartu produk perlu gaya yang sama dan kartu lain tidak boleh terpengaruh. Bagaimana memilih ketiganya di CSS?',
      options: ['Beri ketiganya class promo dan gunakan .promo', 'Beri ketiganya id promo dan gunakan #promo', 'Gunakan selektor semua elemen'], answer: 0,
      why: 'Class dapat dipakai bersama oleh beberapa elemen. ID harus unik dalam satu dokumen, sedangkan selektor semua elemen terlalu luas.'
    },
    {
      question: 'Tombol Tambah harus menaikkan jumlah barang hanya saat diklik. Kapan fungsi penambah perlu dijalankan?',
      options: ['Saat berkas JavaScript pertama kali dimuat', 'Saat penangan kejadian click dipanggil', 'Setiap kali kursor melewati tombol'], answer: 1,
      why: 'Daftarkan fungsi sebagai penangan click tanpa langsung memanggilnya. Browser menjalankan fungsi itu setiap kali tombol diaktifkan.'
    },
    {
      question: 'Variabel total sudah berubah setelah barang ditambahkan, tetapi angka pada halaman tetap lama. Jika label adalah elemen DOM biasa, apa yang perlu dilakukan?',
      options: ['Deklarasikan ulang total', 'Cetak total di konsol', 'Tetapkan label.textContent = total'], answer: 2,
      why: 'Perubahan variabel JavaScript tidak otomatis mengubah isi elemen DOM biasa. Menetapkan textContent menampilkan nilai baru sebagai teks.'
    }
  ]
};
