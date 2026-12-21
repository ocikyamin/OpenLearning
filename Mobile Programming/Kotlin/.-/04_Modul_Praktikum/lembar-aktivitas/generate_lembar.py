#!/usr/bin/env python3
"""Membuat lembar hasil aktivitas praktikum dalam format docx siap cetak.

Sumber data: seksi D pada 04_Modul_Praktikum/Aktivitas_NN_*.md. Isi tabel dan
daftar periksa disalin apa adanya dari modul; seksi D di modul tidak diubah.

Menambah lembar baru: tambahkan satu entri pada LEMBAR, lalu jalankan
    python3 generate_lembar.py
"""

import re
from pathlib import Path

from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_ROW_HEIGHT_RULE, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

KELUARAN = Path(__file__).resolve().parent

# ---------------------------------------------------------------- identitas MK
MK = {
    "prodi": "D3 Manajemen Informatika",
    "mata_kuliah": "Pemrograman Mobile I",
    "kode": "WKU0345",
    "sks": "3 SKS (1 SKS teori dan 2 SKS praktik)",
    "semester": "V (Lima)",
    "tahun": "2026/2027 Ganjil",
    "dosen": "Abdul Yamin, S.Pd., M.Kom",
}

# ------------------------------------------------------------------- data lembar
LEMBAR = [
    {
        "nomor": "0",
        "berkas": "00",
        "judul": "Instalasi Android Studio dan Emulator",
        "praktikum": "Instalasi Android Studio dan Emulator",
        "pengantar": (
            "Uji tiap baris pada perangkat sendiri. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Instalasi (Aktivitas 0.2)", "Jendela **Welcome to Android Studio** tampil"),
            ("AVD (Aktivitas 0.3)", "Baris perangkat tampil pada **Device Manager**"),
            ("Emulator (Aktivitas 0.4)", "*Home screen* tampil di emulator"),
            ("Latihan mandiri", "Dua baris AVD, keduanya dapat dijalankan"),
        ],
        "periksa": [
            "Seluruh Aktivitas 0.1 sampai 0.4 selesai dengan tanda ✓.",
            "Latihan mandiri memenuhi ketiga kriteria.",
            "Android Studio dan AVD siap digunakan pada Aktivitas 1.",
        ],
    },
    {
        "nomor": "1",
        "berkas": "01",
        "judul": "Struktur Proyek dan UI Dasar",
        "praktikum": "Struktur Proyek Android dan UI Dasar",
        "pengantar": (
            "Uji tiap baris pada emulator. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("*Gradle sync* (Aktivitas 1.1)", "Panel **Build**: `BUILD SUCCESSFUL`"),
            ("Struktur (Aktivitas 1.2)", "Empat file terbuka pada tab editor"),
            ("UI aplikasi (Aktivitas 1.5)", "Judul, baris keterangan, dan tombol tampil utuh"),
            ("Reaksi tombol (Aktivitas 1.9)", "Toast tampil saat tombol ditekan"),
            ("Orientasi layout (Aktivitas 1.7)", "Teks berjajar mendatar, lalu dikembalikan"),
            ("Layar peluncuran (Aktivitas 1.11)", "Latar ungu dan ikon tampil sejenak, lalu konten muncul bersih"),
        ],
        "periksa": [
            "Seluruh Aktivitas 1.1 sampai 1.6 selesai dengan tanda ✓.",
            "Aktivitas 1.7 sampai 1.11 selesai: orientasi diuji, tombol kedua dan Toast dibuat sendiri, jarak dirapikan, layar peluncuran tampil.",
            "Latihan mandiri memenuhi keenam kriteria.",
            "Bukti uji diarsipkan: (a) tangkapan layar aplikasi akhir, (b) tangkapan layar jalur struktur proyek pada **Project pane**.",
        ],
    },
    {
        "nomor": "2",
        "berkas": "02",
        "judul": "Activity Lifecycle dan Tampilan Profil",
        "praktikum": "Activity Lifecycle, ImageView, dan Logcat",
        "pengantar": (
            "Uji tiap baris pada AVD atau perangkat yang digunakan. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek dan *sync* (Aktivitas 2.1)", "Panel **Build**: `BUILD SUCCESSFUL`"),
            ("Drawable (Aktivitas 2.2)", "`ic_profil.xml` tampil pada folder `drawable`"),
            ("Layout (Aktivitas 2.3)", "Pratinjau menampilkan ikon, tiga teks, dan satu tombol"),
            ("Callback (Aktivitas 2.5 dan 2.6)", "Enam metode tercatat, build berhasil"),
            ("Logcat (Aktivitas 2.7)", "Tiga baris berurutan dari tag `PraktikumProfil`"),
            ("Latar belakang dan penutupan (Aktivitas 2.8)", "`onPause`, `onStop`, lalu `onDestroy` tercatat"),
            ("Perangkat dan analisis (Aktivitas 2.9)", "Hasil uji perangkat atau alasan teknis, plus satu analisis peringatan"),
        ],
        "periksa": [
            "Seluruh Aktivitas 2.1 sampai 2.9 selesai dengan tanda ✓.",
            "Tabel lifecycle terisi lengkap dengan urutan pengamatan.",
            "Latihan mandiri memenuhi kelima kriteria.",
            "Bukti uji diarsipkan: tangkapan layar aplikasi, Logcat minimal dua keadaan, dan hasil uji perangkat bila ada.",
            "Luaran disiapkan: ZIP proyek `ProfilDiri` dan laporan PDF berisi analisis satu gangguan Logcat.",
        ],
    },
    {
        "nomor": "3",
        "berkas": "03",
        "judul": "Form Pendaftaran Donor Darah dan Validasi Inputan",
        "praktikum": "Form Pendaftaran Donor Darah dan Validasi Inputan",
        "pengantar": (
            "Uji tiap baris pada AVD atau perangkat yang digunakan. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek dan *sync* (Aktivitas 3.1)", "Panel **Build**: `BUILD SUCCESSFUL`"),
            ("Layout Form dalam `ScrollView` (Aktivitas 3.2)", "Lima `EditText` dan satu `Button` tampil utuh serta dapat digulung"),
            ("inputType, hint, dan maxLength (Aktivitas 3.3)", "Setiap kolom memakai papan ketik sesuai jenis data"),
            ("Validasi Inputan (Aktivitas 3.4)", "`setError` muncul pada kolom kosong, NIM bukan 10 digit, email tanpa `@`, atau berat di bawah 45 kg"),
            ("Pilihan tunggal dan ganda (Aktivitas 3.5)", "Satu `RadioButton` golongan darah aktif dan tiga `CheckBox` syarat dapat dicentang bersamaan"),
            ("Kartu ringkasan (Aktivitas 3.6)", "Kartu tampil setelah validasi lolos dan menyembunyikan diri saat validasi gagal"),
            ("Variasi layar (Aktivitas 3.7)", "Form, tabel pilihan, dan kartu ringkasan tidak terpotong saat layar diputar"),
        ],
        "periksa": [
            "Seluruh Aktivitas 3.1 sampai 3.7 selesai dengan tanda ✓.",
            "`RadioGroup` dan `CheckBox` terbaca pada validasi serta ringkasan.",
            "Validasi `setError` berfungsi pada semua kolom wajib dan rentang berat badan.",
            "Kartu ringkasan tampil dan tersembunyi sesuai hasil validasi.",
            "Tampilan Form tidak terpotong pada variasi ukuran layar.",
            "Bukti uji diarsipkan: tangkapan layar Form, validasi, dan kartu ringkasan minimal tiga keadaan.",
            "Luaran disiapkan: ZIP proyek `DonorDarah` dan laporan PDF berisi hasil uji validasi.",
        ],
    },
    {
        "nomor": "4",
        "berkas": "04",
        "judul": "Mengenal Spinner dan Menampilkan Pilihan",
        "praktikum": "Mengenal Spinner dan Menampilkan Pilihan",
        "pengantar": (
            "Uji tiap baris pada AVD atau perangkat yang digunakan. Tanda ✗ berarti langkah terkait diperbaiki sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek dan *sync* (Aktivitas 4.1)", "Panel **Build** menampilkan `BUILD SUCCESSFUL`"),
            ("Resource string dan array (Aktivitas 4.2)", "`strings.xml` berisi teks tampilan, teks kartu hasil, dan `daftar_menu` tanpa tanda merah"),
            ("Layout (Aktivitas 4.3)", "`Spinner`, `Button`, dan `MaterialCardView` hasil tampil pada layar"),
            ("Adapter dan pilihan valid (Aktivitas 4.4)", "Daftar `Spinner` terbuka dan kartu hasil menampilkan menu terpilih dengan isi terstruktur"),
            ("Pilihan belum dipilih (Aktivitas 4.4)", "Kartu hasil menampilkan status belum memilih beserta pesan saat item pertama dipilih"),
        ],
        "periksa": [
            "Seluruh Aktivitas 4.1 sampai 4.4 selesai dengan tanda ✓.",
            "Seluruh teks dan `string-array` berada pada `strings.xml`.",
            "`Spinner` memakai `ArrayAdapter` dari `R.array.daftar_menu`.",
            "Tombol menampilkan hasil pada kartu dengan judul dan isi terstruktur serta menangani keadaan belum memilih.",
            "Luaran disiapkan: ZIP proyek `PilihMenu` dan laporan PDF berisi tangkapan layar hasil uji serta kendala dan solusi.",
        ],
    },
    {
        "nomor": "5",
        "berkas": "05",
        "judul": "Operasi Aritmetika dan Percabangan If When",
        "praktikum": "Operasi Aritmetika dan Percabangan If When",
        "pengantar": (
            "Uji tiap baris pada AVD atau perangkat yang digunakan. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek dan *sync* (Aktivitas 5.1)", "Panel **Build**: `BUILD SUCCESSFUL`"),
            ("Warna terang dan gelap (Aktivitas 5.2)", "Dua `colors.xml` pada `values` dan `values-night`"),
            ("Style kartu (Aktivitas 5.3)", "`KartuHasil` terdefinisi di `themes.xml` dan siap dipakai"),
            ("Layout Form (Aktivitas 5.4)", "Dua kolom berawalan `Rp`, tiga promo, switch pajak, tombol, kartu tersembunyi"),
            ("Konversi angka yang aman dari *error* (Aktivitas 5.5)", "`Toast` menampilkan nilai hasil konversi tanpa aplikasi berhenti"),
            ("Fungsi keputusan (Aktivitas 5.6)", "`rupiah`, `tentukanKategori`, `tampilkanHasil`, dan `warnaKategori` tersedia"),
            ("Perhitungan dan pembulatan (Aktivitas 5.7)", "Kartu menampilkan promo, pajak, total bayar, dan tiap orang"),
            ("Validasi isian (Aktivitas 5.8)", "`errorText` muncul pada kolom kosong, negatif, dan jumlah orang tidak sah"),
            ("Lima kasus perhitungan (Aktivitas 5.9)", "Seluruh kasus sesuai kolom harapan tanpa aplikasi berhenti"),
            ("Perulangan (Aktivitas 5.6 dan 5.7)", "`while` menghitung syarat, `for` menampilkan daftar bertanda ✓ atau ✗"),
            ("Batas kategori (Aktivitas 5.10)", "Kasus 1 sampai 4 menghasilkan kategori sesuai tabel"),
            ("Mode gelap (Aktivitas 5.10)", "Latar gelap, kartu gelap, dan teks kategori tetap terbaca"),
        ],
        "periksa": [
            "Seluruh Aktivitas 5.1 sampai 5.10 selesai dengan tanda ✓.",
            "Konversi memakai `toDoubleOrNull` dan `toIntOrNull` tanpa `NumberFormatException`.",
            "Prioritas operasi dan pembulatan menghasilkan nominal yang sesuai tabel kasus uji.",
            "Empat kondisi gagal (kosong, negatif, bukan angka, jumlah orang tidak sah) tertangani.",
            "Logika kategori berada pada fungsi `tentukanKategori`, bukan di dalam listener tombol.",
            "Perulangan `while` dan `for` dipakai untuk menghitung dan menampilkan daftar syarat.",
            "Batas 19.500, 20.000, 50.000, dan 50.500 diuji tepat pada nilainya.",
            "Style dan warna pada mode terang maupun gelap terbaca tanpa teks yang hilang.",
            "Luaran disiapkan: ZIP proyek `JajanBareng` dan laporan PDF berisi tabel lima kasus perhitungan, delapan kasus kategori, tangkapan layar kedua mode, serta kendala dan solusi.",
        ],
    },
    {
        "nomor": "6",
        "berkas": "06",
        "judul": "Navigasi Intent, Antarlayar, dan Manifest",
        "praktikum": "Navigasi Intent, Antarlayar, dan Manifest",
        "pengantar": (
            "Uji tiap baris pada AVD atau perangkat yang digunakan. Tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek dan *sync* (Aktivitas 6.1)", "Panel **Build**: `BUILD SUCCESSFUL`"),
            ("Layout kartu formulir (Aktivitas 6.2)", "Tiga kolom isian, dua tombol pemilih, tiga tombol tindakan"),
            ("Pemilih tanggal dan waktu (Aktivitas 6.3)", "Tanggal dan waktu tampil sesuai pilihan"),
            ("Konfirmasi dan pengiriman (Aktivitas 6.4)", "`AlertDialog` muncul, data terkirim setelah **Simpan**"),
            ("Halaman detail (Aktivitas 6.5)", "Empat baris data tampil dan tombol kembali berfungsi"),
            ("Halaman bantuan (Aktivitas 6.6)", "`WebView` menampilkan panduan tanpa koneksi internet"),
            ("Manifest dan izin (Aktivitas 6.7)", "Tiga Activity terdaftar dengan `exported` yang sesuai"),
            ("Lima skenario (Aktivitas 6.8)", "Perpindahan dan alur kembali sesuai tabel skenario"),
        ],
        "periksa": [
            "Seluruh Aktivitas 6.1 sampai 6.8 selesai dengan tanda ✓.",
            "Data berpindah melalui `extras` dengan kunci berupa konstanta.",
            "Data kosong pada `DetailActivity` ditangani dengan pesan yang jelas.",
            "`exported` dan `intent-filter` pada manifest sesuai kebutuhan setiap Activity.",
            "Izin lokasi hanya dipakai untuk pengamatan lalu dihapus kembali.",
            "Kegagalan `Intent` implisit ditangani melalui `AlertDialog`.",
            "Luaran disiapkan: ZIP proyek `BukuTamu` dan laporan PDF berisi tabel skenario, konfigurasi manifest beserta alasan, serta kendala dan solusi.",
        ],
    },
    {
        "nomor": "7",
        "berkas": "07",
        "judul": "Backend REST API Autentikasi dengan PHP & MySQL",
        "praktikum": "Backend REST API Autentikasi dengan PHP & MySQL",
        "pengantar": (
            "Uji tiap langkah pada server lokal dan alat uji API. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Basis data (Aktivitas 7 Bagian 1)", "Basis data dan tabel `users` tersedia dengan kolom yang sesuai kontrak"),
            ("Koneksi dan respons (db.php/response.php)", "File koneksi basis data dan helper respons JSON dapat dipanggil tanpa *error*"),
            ("Endpoint register", "Request register valid mengembalikan respons sukses dan data tersimpan"),
            ("Endpoint login", "Login valid mengembalikan token yang dapat dipakai untuk endpoint terproteksi"),
            ("Endpoint profile/logout", "Profile berhasil dengan token Bearer valid dan logout memperbarui token"),
            ("Uji skenario gagal", "Token kosong/salah, data tidak lengkap, atau login salah ditangani dengan respons yang sesuai"),
        ],
        "periksa": [
            "Struktur folder `api-android` dan file koneksi/respons/endpoint auth tersedia.",
            "Tabel `users` memiliki kolom yang dibutuhkan autentikasi dan token.",
            "Endpoint register, login, profile, dan logout mengembalikan JSON yang konsisten.",
            "Endpoint terproteksi menolak akses tanpa token Bearer yang valid.",
            "Bukti uji API untuk skenario sukses dan gagal disimpan.",
        ],
    },
    {
        "nomor": "8",
        "berkas": "08",
        "judul": "Setup Proyek Android SiLapor & Koneksi API Autentikasi",
        "praktikum": "Setup Proyek Android SiLapor & Koneksi API Autentikasi",
        "pengantar": (
            "Uji tiap langkah pada Android Studio. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Proyek baru (Bagian 1)", "Proyek `SiLapor` terbuka dan *Gradle sync* selesai"),
            ("Manifest/resource/Gradle (Bagian 1)", "Izin internet, `usesCleartextTraffic`, dependensi Retrofit/OkHttp/Gson, dan resource dasar tersimpan"),
            ("Model jaringan (Bagian 2)", "Model request/response autentikasi dapat dikompilasi"),
            ("ApiService (Bagian 2)", "Interface endpoint auth (register/login/profile/logout) tersedia"),
            ("RetrofitClient (Bagian 2)", "Client Retrofit dapat diimpor dan memakai `BASE_URL` yang sesuai"),
            ("Kesiapan build", "Proyek dapat di-build tanpa *error* setelah layer jaringan ditambahkan"),
        ],
        "periksa": [
            "Struktur package `network`, `ui/auth`, `ui/home`, dan `utils` tersedia.",
            "Konfigurasi `build.gradle.kts`, `AndroidManifest.xml`, warna, string, dan tema tersimpan.",
            "Model request/response autentikasi sesuai kontrak JSON.",
            "ApiService dan RetrofitClient siap dipakai pada Aktivitas 9.",
            "Bukti tangkapan layar struktur proyek dan hasil *sync*/build disimpan.",
        ],
    },
    {
        "nomor": "9",
        "berkas": "09",
        "judul": "Implementasi UI & Sesi Autentikasi Android SiLapor",
        "praktikum": "Implementasi UI & Sesi Autentikasi Android SiLapor",
        "pengantar": (
            "Uji tiap langkah pada Android Studio, emulator, dan Web Service autentikasi. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Layout splash/login/register/home (Bagian 3)", "Layout autentikasi dan beranda tampil sesuai rancangan"),
            ("SessionManager", "Token/data *user* dapat disimpan, dibaca, dan dihapus"),
            ("Register (Bagian 3)", "Register valid menampilkan pesan berhasil dan kembali ke login"),
            ("Login + sesi (Bagian 3)", "Login berhasil menyimpan token lalu membuka beranda/profil"),
            ("Logout/guard sesi", "Logout membersihkan sesi dan splash mengarahkan sesuai kondisi token"),
            ("Uji checklist (Bagian 4)", "Skenario register, login gagal/berhasil, profil, logout, dan buka ulang aplikasi berjalan"),
        ],
        "periksa": [
            "Layout splash, login, register, dan home tersedia dan terhubung ke Activity.",
            "Token disimpan lokal dan dipakai untuk endpoint profil.",
            "Alur register, login, tampil profil, dan logout berjalan sesuai respons API.",
            "Guard sesi pada splash/login berfungsi saat token ada atau kosong.",
            "Bukti tangkapan layar setiap skenario uji autentikasi disimpan.",
        ],
    },
    {
        "nomor": "10",
        "berkas": "10",
        "judul": "Backend REST API CRUD Laporan dengan PHP & MySQL",
        "praktikum": "Backend REST API CRUD Laporan dengan PHP & MySQL",
        "pengantar": (
            "Uji tiap langkah pada server lokal dan alat uji API. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Tabel laporan (Bagian 1)", "Tabel `laporan` tersedia dengan relasi ke data *user*"),
            ("Helper auth token (Bagian 3)", "Endpoint laporan menolak request tanpa token Bearer valid"),
            ("Endpoint create/list (Bagian 3)", "Tambah laporan dan daftar laporan mengembalikan JSON sesuai kontrak"),
            ("Endpoint detail/update/delete (Bagian 3)", "Detail, ubah, dan hapus laporan berjalan untuk data milik *user* yang sesuai"),
            ("Uji Postman/cURL (Bagian 4)", "Skenario sukses CRUD dan skenario gagal utama teruji"),
        ],
        "periksa": [
            "Tabel `laporan` memiliki kolom identitas, relasi *user*, judul, isi, dan tanggal.",
            "Endpoint `create/list/detail/update/delete` berada di folder `api-android/laporan/`.",
            "Semua endpoint CRUD laporan memakai validasi token Bearer.",
            "Respons JSON dan status kode sesuai hasil operasi (sukses/gagal).",
            "Bukti uji API CRUD sukses dan gagal disimpan.",
        ],
    },
    {
        "nomor": "11",
        "berkas": "11",
        "judul": "Setup Fitur Laporan Android SiLapor (Model, Endpoint, & Daftar Laporan)",
        "praktikum": "Setup Fitur Laporan Android SiLapor (Model, Endpoint, & Daftar Laporan)",
        "pengantar": (
            "Uji tiap langkah pada Android Studio, emulator, dan Web Service uji. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Dependensi/model (Bagian 1)", "Dependensi RecyclerView dan model data laporan dapat dikompilasi"),
            ("Endpoint laporan (Bagian 1)", "`ApiService` memiliki method CRUD laporan"),
            ("Navigasi Home (Bagian 2)", "Tombol menuju daftar laporan pada Home berfungsi"),
            ("Item/adapter/daftar (Bagian 3)", "Daftar laporan tampil pada `RecyclerView` melalui adapter"),
            ("Kondisi daftar", "Aplikasi menangani kondisi memuat, data ada, kosong, dan gagal memuat"),
            ("Kerangka form/detail (Bagian 3-4)", "Layar form/detail dapat dibuka sesuai alur navigasi"),
        ],
        "periksa": [
            "Model `Laporan`/request laporan sesuai kontrak API.",
            "Endpoint CRUD laporan terdaftar pada `ApiService`.",
            "Daftar laporan tampil dari Web Service dengan `RecyclerView`.",
            "Kondisi kosong/gagal/token tidak valid ditangani dengan pesan yang jelas.",
            "Bukti tangkapan layar daftar laporan dan kondisi utamanya disimpan.",
        ],
    },
    {
        "nomor": "12",
        "berkas": "12",
        "judul": "Form, Detail, Ubah & Hapus Laporan Android SiLapor",
        "praktikum": "Form, Detail, Ubah & Hapus Laporan Android SiLapor",
        "pengantar": (
            "Uji tiap langkah pada Android Studio, emulator, dan Web Service uji. Tanda ✗ berarti langkah terkait diulang sebelum melanjutkan; simpan lembar bersama tangkapan layar sebagai bukti uji."
        ),
        "baris": [
            ("Layout dan form (Bagian 1)", "Form tambah/ubah laporan menampilkan input dan memvalidasi data wajib"),
            ("Kirim tambah/ubah", "Data laporan berhasil dikirim untuk mode tambah dan mode ubah"),
            ("Detail laporan (Bagian 2)", "Halaman detail menampilkan data laporan yang dipilih"),
            ("Hapus laporan (Bagian 2)", "Konfirmasi hapus tampil dan data terhapus setelah disetujui"),
            ("Manifest", "Activity form/detail/laporan terdaftar pada manifest"),
            ("Uji end-to-end (Bagian 3)", "Alur login, tambah, daftar, detail, ubah, hapus, dan logout berjalan"),
        ],
        "periksa": [
            "Form laporan menangani mode tambah dan ubah dengan validasi input.",
            "Detail laporan menampilkan data sesuai `id` yang dipilih.",
            "Hapus laporan hanya berjalan setelah konfirmasi *user*.",
            "Daftar/detail diperbarui setelah operasi tambah, ubah, atau hapus.",
            "Skenario gagal (token tidak valid, data tidak ditemukan, koneksi gagal) ditangani.",
            "Bukti uji CRUD end-to-end Android-API-basis data disimpan.",
        ],
    },
]

# ------------------------------------------------------------------ gaya dokumen
HIJAU_TUA = "1B5E20"
HIJAU = "2E7D32"
HIJAU_MUDA = "E8F5E9"
HIJAU_PUCAT = "F4FAF4"
HIJAU_AKSEN = "43A047"
ABU_GARIS = "C9D8CB"
ABU_TEKS = "55665A"
FONT = "Calibri"
FONT_KODE = "Consolas"

LEBAR_HALAMAN = 17.0  # cm, A4 dikurangi margin kiri dan kanan 2 cm

SUKSESOR_TEPI = (
    "w:textDirection", "w:tcFitText", "w:vAlign", "w:hideMark",
)
SUKSESOR_GARIS = (
    "w:shd", "w:noWrap", "w:tcMar", "w:textDirection", "w:tcFitText",
    "w:vAlign", "w:hideMark",
)
SUKSESOR_TABEL = (
    "w:jc", "w:tblCellSpacing", "w:tblInd", "w:tblBorders", "w:shd",
    "w:tblLayout", "w:tblCellMar", "w:tblLook",
)
SUKSESOR_PARAGRAF = (
    "w:shd", "w:tabs", "w:suppressAutoHyphens", "w:kinsoku", "w:wordWrap",
    "w:overflowPunct", "w:topLinePunct", "w:autoSpaceDE", "w:autoSpaceDN",
    "w:bidi", "w:adjustRightInd", "w:snapToGrid", "w:spacing", "w:ind",
    "w:contextualSpacing", "w:mirrorIndents", "w:suppressOverlap", "w:jc",
    "w:textDirection", "w:textAlignment", "w:textboxTightWrap", "w:outlineLvl",
    "w:divId", "w:cnfStyle", "w:rPr", "w:sectPr", "w:pPrChange",
)


# --------------------------------------------------------------------- utilitas
def atur_tepi(sel, atas=0.06, bawah=0.06, kiri=0.18, kanan=0.18):
    tcPr = sel._tc.get_or_add_tcPr()
    lama = tcPr.find(qn("w:tcMar"))
    if lama is not None:
        tcPr.remove(lama)
    mar = OxmlElement("w:tcMar")
    for sisi, nilai in (("top", atas), ("left", kiri), ("bottom", bawah), ("right", kanan)):
        el = OxmlElement(f"w:{sisi}")
        el.set(qn("w:w"), str(int(nilai * 567)))
        el.set(qn("w:type"), "dxa")
        mar.append(el)
    tcPr.insert_element_before(mar, *SUKSESOR_TEPI)


def warnai(sel, warna):
    tcPr = sel._tc.get_or_add_tcPr()
    lama = tcPr.find(qn("w:shd"))
    if lama is not None:
        tcPr.remove(lama)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), warna)
    tcPr.insert_element_before(shd, *SUKSESOR_GARIS)


def garis_sel(sel, sisi=("top", "left", "bottom", "right"), tebal=4, warna=ABU_GARIS):
    tcPr = sel._tc.get_or_add_tcPr()
    borders = tcPr.find(qn("w:tcBorders"))
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tcPr.insert_element_before(borders, *SUKSESOR_GARIS)
    for nama in ("top", "left", "bottom", "right"):
        el = borders.find(qn(f"w:{nama}"))
        if nama in sisi:
            if el is None:
                el = OxmlElement(f"w:{nama}")
                borders.append(el)
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), str(tebal))
            el.set(qn("w:color"), warna)
            el.set(qn("w:space"), "0")
        elif el is not None:
            borders.remove(el)


def tinggi_baris(baris, cm, tepat=False):
    baris.height = Cm(cm)
    baris.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY if tepat else WD_ROW_HEIGHT_RULE.AT_LEAST


def kunci_lebar(tabel, lebar):
    """Menyetel lebar kolom tetap agar tata letak sama di Word dan LibreOffice."""
    tabel.autofit = False
    tabel.alignment = WD_TABLE_ALIGNMENT.CENTER
    tblPr = tabel._tbl.tblPr

    lama = tblPr.find(qn("w:tblW"))
    if lama is not None:
        tblPr.remove(lama)
    tblW = OxmlElement("w:tblW")
    tblW.set(qn("w:type"), "dxa")
    tblW.set(qn("w:w"), str(int(sum(lebar) * 567)))
    tblPr.insert_element_before(tblW, *SUKSESOR_TABEL)

    lama = tblPr.find(qn("w:tblLayout"))
    if lama is not None:
        tblPr.remove(lama)
    layout = OxmlElement("w:tblLayout")
    layout.set(qn("w:type"), "fixed")
    tblPr.insert_element_before(layout, "w:tblCellMar", "w:tblLook")

    grid = tabel._tbl.find(qn("w:tblGrid"))
    for kolom, nilai in zip(grid.findall(qn("w:gridCol")), lebar):
        kolom.set(qn("w:w"), str(int(nilai * 567)))

    for tr in tabel._tbl.tr_lst:
        posisi = 0
        for tc in tr.tc_lst:
            rentang = tc.grid_span or 1
            tc.width = Cm(sum(lebar[posisi:posisi + rentang]))
            posisi += rentang


def ulangi_kepala(baris):
    trPr = baris._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.insert_element_before(el, "w:tblCellSpacing", "w:jc", "w:hidden")


def tanpa_belah(baris):
    trPr = baris._tr.get_or_add_trPr()
    trPr.insert_element_before(
        OxmlElement("w:cantSplit"), "w:trHeight", "w:tblHeader",
        "w:tblCellSpacing", "w:jc", "w:hidden",
    )


def spasi(par, sebelum=0, sesudah=0, baris=1.0, jaga=False):
    fmt = par.paragraph_format
    fmt.space_before = Pt(sebelum)
    fmt.space_after = Pt(sesudah)
    fmt.line_spacing = baris
    fmt.keep_with_next = jaga


TOKEN = r"(\*\*.+?\*\*|`[^`]+`|\*[^*\n]+\*)"


def tulis(par, teks, ukuran=10.5, warna=None, tebal=False, miring=False, font=FONT):
    """Menulis teks dengan markup **tebal**, *miring*, dan `kode`."""
    for bagian in re.split(TOKEN, teks):
        if not bagian:
            continue
        b, i, f = tebal, miring, font
        if bagian.startswith("**") and bagian.endswith("**") and len(bagian) > 4:
            bagian, b = bagian[2:-2], True
        elif bagian.startswith("`") and bagian.endswith("`") and len(bagian) > 2:
            bagian, f = bagian[1:-1], FONT_KODE
        elif bagian.startswith("*") and bagian.endswith("*") and len(bagian) > 2:
            bagian, i = bagian[1:-1], True
        run = par.add_run(bagian)
        run.font.name = f
        run.font.size = Pt(ukuran - 0.5 if f == FONT_KODE else ukuran)
        run.bold = b
        run.italic = i
        if f == FONT_KODE:
            run.font.color.rgb = RGBColor.from_string("24512B")
        elif warna:
            run.font.color.rgb = RGBColor.from_string(warna)


def sel_teks(sel, teks, ukuran=9.5, warna=None, tebal=False, miring=False,
             rata=WD_ALIGN_PARAGRAPH.LEFT, atas=WD_ALIGN_VERTICAL.CENTER):
    par = sel.paragraphs[0]
    par.alignment = rata
    spasi(par, 0, 0, 1.0)
    tulis(par, teks, ukuran=ukuran, warna=warna, tebal=tebal, miring=miring)
    sel.vertical_alignment = atas


def tambah_bingkai_paragraf(par, sisi="bottom", warna=HIJAU, tebal=8, ruang=3):
    pPr = par._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    el = OxmlElement(f"w:{sisi}")
    el.set(qn("w:val"), "single")
    el.set(qn("w:sz"), str(tebal))
    el.set(qn("w:space"), str(ruang))
    el.set(qn("w:color"), warna)
    pBdr.append(el)
    pPr.insert_element_before(pBdr, *SUKSESOR_PARAGRAF)


def renggangkan(run, nilai):
    """Memberi jarak antarhuruf tanpa merusak urutan elemen rPr."""
    rPr = run._element.get_or_add_rPr()
    lama = rPr.find(qn("w:spacing"))
    if lama is not None:
        rPr.remove(lama)
    el = OxmlElement("w:spacing")
    el.set(qn("w:val"), str(nilai))
    rPr.insert_element_before(
        el, "w:w", "w:kern", "w:position", "w:sz", "w:szCs", "w:highlight",
        "w:u", "w:effect", "w:bdr", "w:shd", "w:fitText", "w:vertAlign",
        "w:rtl", "w:cs", "w:em", "w:lang", "w:eastAsianLayout",
    )


def tambah_seksi(dok, teks):
    par = dok.add_paragraph()
    spasi(par, sebelum=5, sesudah=2, jaga=True)
    run = par.add_run(teks.upper())
    run.font.name = FONT
    run.font.size = Pt(9.5)
    run.bold = True
    run.font.color.rgb = RGBColor.from_string(HIJAU_TUA)
    renggangkan(run, 24)
    tambah_bingkai_paragraf(par, sisi="bottom", warna=HIJAU, tebal=8, ruang=2)
    return par


def medan(par, kode):
    """Menyisipkan medan Word (PAGE atau NUMPAGES) pada paragraf."""
    run = par.add_run()
    el = OxmlElement("w:fldChar")
    el.set(qn("w:fldCharType"), "begin")
    run._r.append(el)

    run = par.add_run()
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = kode
    run._r.append(instr)

    run = par.add_run()
    el = OxmlElement("w:fldChar")
    el.set(qn("w:fldCharType"), "separate")
    run._r.append(el)

    par.add_run("1")

    run = par.add_run()
    el = OxmlElement("w:fldChar")
    el.set(qn("w:fldCharType"), "end")
    run._r.append(el)


# ------------------------------------------------------------------ bagian dokumen
def siapkan_halaman(dok):
    sec = dok.sections[0]
    sec.page_width = Cm(21)
    sec.page_height = Cm(29.7)
    sec.left_margin = Cm(2)
    sec.right_margin = Cm(2)
    sec.top_margin = Cm(1.5)
    sec.bottom_margin = Cm(1.35)
    sec.header_distance = Cm(0.8)
    sec.footer_distance = Cm(0.7)

    normal = dok.styles["Normal"]
    normal.font.name = FONT
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string("1A1A1A")
    rPr = normal.element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    for atribut in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rFonts.set(qn(atribut), FONT)
    lang = OxmlElement("w:lang")
    lang.set(qn("w:val"), "id-ID")
    rPr.append(lang)
    normal.paragraph_format.space_after = Pt(0)
    normal.paragraph_format.line_spacing = 1.0


def buat_kepala_kaki(dok, lembar):
    sec = dok.sections[0]

    kepala = sec.header.paragraphs[0]
    kepala.paragraph_format.tab_stops.add_tab_stop(Cm(LEBAR_HALAMAN), WD_TAB_ALIGNMENT.RIGHT)
    spasi(kepala, 0, 0, 1.0)
    kiri = kepala.add_run("Pemrograman Mobile I")
    kanan = kepala.add_run("\tLembar Hasil Aktivitas " + lembar["nomor"])
    for run in (kiri, kanan):
        run.font.name = FONT
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor.from_string(ABU_TEKS)
    kanan.font.color.rgb = RGBColor.from_string(HIJAU)

    kaki = sec.footer.paragraphs[0]
    kaki.paragraph_format.tab_stops.add_tab_stop(Cm(LEBAR_HALAMAN), WD_TAB_ALIGNMENT.RIGHT)
    spasi(kaki, 3, 0, 1.0)
    tambah_bingkai_paragraf(kaki, sisi="top", warna=HIJAU_MUDA, tebal=8, ruang=4)

    kiri = kaki.add_run("Pemrograman Mobile I · TA 2026/2027 Ganjil")
    kiri.font.name = FONT
    kiri.font.size = Pt(8)
    kiri.font.color.rgb = RGBColor.from_string(ABU_TEKS)

    kaki.add_run("\tHalaman ").font.size = Pt(8)
    medan(kaki, "PAGE")
    kaki.add_run(" dari ").font.size = Pt(8)
    medan(kaki, "NUMPAGES")

    for run in kaki.runs:
        run.font.name = FONT
        run.font.size = Pt(8)
        if run.font.color.rgb is None:
            run.font.color.rgb = RGBColor.from_string(ABU_TEKS)


def buat_pita_judul(dok, lembar):
    tabel = dok.add_table(rows=2, cols=1)
    kunci_lebar(tabel, [LEBAR_HALAMAN])

    atas = tabel.cell(0, 0)
    warnai(atas, HIJAU_TUA)
    atur_tepi(atas, atas=0.24, bawah=0.2, kiri=0.42, kanan=0.42)
    par = atas.paragraphs[0]
    spasi(par, 0, 0, 1.0)
    run = par.add_run("LEMBAR HASIL AKTIVITAS")
    run.font.name = FONT
    run.font.size = Pt(13.5)
    run.bold = True
    run.font.color.rgb = RGBColor.from_string("FFFFFF")
    renggangkan(run, 32)

    par2 = atas.add_paragraph()
    spasi(par2, 2, 0, 1.0)
    tulis(par2, f"Aktivitas {lembar['nomor']} · {lembar['judul']}", ukuran=10, warna="DFF5E1")

    bawah = tabel.cell(1, 0)
    warnai(bawah, HIJAU_AKSEN)
    atur_tepi(bawah, atas=0, bawah=0, kiri=0, kanan=0)
    tinggi_baris(tabel.rows[1], 0.14, tepat=True)
    kosong = bawah.paragraphs[0]
    spasi(kosong, 0, 0, 1.0)
    kosong.add_run("").font.size = Pt(2)


def buat_identitas_mk(dok, lembar):
    lebar = [3.6, 5.3, 3.6, 4.5]
    isi = [
        ("Program Studi", MK["prodi"], "Kode Mata Kuliah", MK["kode"]),
        ("Mata Kuliah", MK["mata_kuliah"], "SKS", MK["sks"]),
        ("Semester", MK["semester"], "Tahun Akademik", MK["tahun"]),
    ]
    tabel = dok.add_table(rows=len(isi) + 2, cols=4)
    kunci_lebar(tabel, lebar)

    for r, baris in enumerate(isi):
        tinggi_baris(tabel.rows[r], 0.58)
        for c, nilai in enumerate(baris):
            sel = tabel.cell(r, c)
            atur_tepi(sel)
            garis_sel(sel, tebal=4)
            if c % 2 == 0:
                warnai(sel, HIJAU_MUDA)
                sel_teks(sel, nilai, ukuran=9, warna=HIJAU_TUA, tebal=True)
            else:
                sel_teks(sel, nilai, ukuran=9.5)

    for posisi, label, nilai in (
        (len(isi), "Dosen Pengampu", MK["dosen"]),
        (len(isi) + 1, "Praktikum", lembar["praktikum"]),
    ):
        baris = tabel.rows[posisi]
        tinggi_baris(baris, 0.58)
        gabung = baris.cells[1].merge(baris.cells[3])
        atur_tepi(baris.cells[0])
        garis_sel(baris.cells[0], tebal=4)
        warnai(baris.cells[0], HIJAU_MUDA)
        sel_teks(baris.cells[0], label, ukuran=9, warna=HIJAU_TUA, tebal=True)
        atur_tepi(gabung)
        garis_sel(gabung, tebal=4)
        sel_teks(gabung, nilai, ukuran=9.5)


def buat_identitas_mahasiswa(dok):
    lebar = [3.8, 4.5, 3.8, 4.9]
    tabel = dok.add_table(rows=3, cols=4)
    kunci_lebar(tabel, lebar)

    isi = [
        ("Nama", "NIM"),
        ("Kelas", "Tanggal praktikum"),
    ]
    for r, (kiri, kanan) in enumerate(isi):
        tinggi_baris(tabel.rows[r], 0.74)
        sel_kiri = tabel.cell(r, 0)
        sel_teks(sel_kiri, kiri, ukuran=9.5, warna=ABU_TEKS, atas=WD_ALIGN_VERTICAL.BOTTOM)
        atur_tepi(sel_kiri, atas=0.1, bawah=0.02)

        sel_kanan = tabel.cell(r, 2)
        sel_teks(sel_kanan, kanan, ukuran=9.5, warna=ABU_TEKS, atas=WD_ALIGN_VERTICAL.BOTTOM)
        atur_tepi(sel_kanan, atas=0.1, bawah=0.02)

        for c in (1, 3):
            sel = tabel.cell(r, c)
            atur_tepi(sel, atas=0.1, bawah=0.02)
            garis_sel(sel, sisi=("bottom",), tebal=6, warna="9DB3A2")
            sel.paragraphs[0].add_run("").font.size = Pt(9.5)

    tinggi_baris(tabel.rows[2], 0.74)
    label = tabel.cell(2, 0)
    sel_teks(label, "AVD atau perangkat", ukuran=9.5, warna=ABU_TEKS, atas=WD_ALIGN_VERTICAL.BOTTOM)
    atur_tepi(label, atas=0.1, bawah=0.02)

    gabung = tabel.cell(2, 1).merge(tabel.cell(2, 3))
    atur_tepi(gabung, atas=0.1, bawah=0.02)
    garis_sel(gabung, sisi=("bottom",), tebal=6, warna="9DB3A2")


def buat_tabel_uji(dok, lembar):
    lebar = [1.0, 6.2, 5.6, 2.0]
    tabel = dok.add_table(rows=len(lembar["baris"]) + 1, cols=4)
    kunci_lebar(tabel, lebar)
    tinggi_baris(tabel.rows[0], 0.78)
    tanpa_belah(tabel.rows[0])
    ulangi_kepala(tabel.rows[0])

    judul = ("No", "Langkah uji", "Hasil yang diamati", "Cocok (✓/✗)")
    for c, teks in enumerate(judul):
        sel = tabel.cell(0, c)
        warnai(sel, HIJAU_TUA)
        atur_tepi(sel, atas=0.12, bawah=0.12)
        garis_sel(sel, tebal=4, warna=HIJAU_TUA)
        sel_teks(
            sel, teks, ukuran=9, warna="FFFFFF", tebal=True,
            rata=WD_ALIGN_PARAGRAPH.CENTER if c in (0, 3) else WD_ALIGN_PARAGRAPH.LEFT,
        )

    # Tabel screenshot: satu baris per langkah uji (Gambar N.M + kolom gambar full)
    par_hdr = dok.add_paragraph()
    spasi(par_hdr, 6, 2, 1.0, jaga=True)
    tambah_bingkai_paragraf(par_hdr, sisi="bottom", warna=HIJAU, tebal=6, ruang=2)
    tulis(par_hdr, "*screenshot*, tempelkan gambar pada kolom kanan sesuai nomor baris uji.", ukuran=9.5, warna=HIJAU_TUA, miring=True)
    tbl_foto = dok.add_table(rows=1, cols=2)
    kunci_lebar(tbl_foto, [3.0, 14.0])
    t0 = tbl_foto.rows[0]
    for c, j in enumerate(("Gambar", "Tempat screenshot (tempelkan gambar di sini)")):
        sel = t0.cells[c]
        warnai(sel, HIJAU_TUA)
        atur_tepi(sel, atas=0.1, bawah=0.1)
        garis_sel(sel, tebal=4, warna=HIJAU_TUA)
        sel_teks(sel, j, ukuran=9, warna="FFFFFF", tebal=True,
                 rata=WD_ALIGN_PARAGRAPH.CENTER if c==0 else WD_ALIGN_PARAGRAPH.LEFT)
    tinggi_baris(t0, 0.7)
    ulangi_kepala(t0)

    # Baris foto per langkah uji
    for idx in range(len(lembar["baris"])):
        r = len(tbl_foto.rows)
        tbl_foto.add_row()
        tinggi_baris(tbl_foto.rows[r], 1.6)
        tanpa_belah(tbl_foto.rows[r])
        for c in range(2):
            sel = tbl_foto.cell(r, c)
            atur_tepi(sel, atas=0.08, bawah=0.08)
            garis_sel(sel, tebal=4, warna=ABU_GARIS)
            if c == 0:
                sel_teks(sel, f"Gambar {lembar['nomor']}.{idx+1}", ukuran=9, tebal=True, warna=HIJAU, rata=WD_ALIGN_PARAGRAPH.CENTER, atas=WD_ALIGN_VERTICAL.CENTER)
            else:
                sel_teks(sel, "", ukuran=9)
    # Baris cadangan
    r = len(tbl_foto.rows)
    tbl_foto.add_row()
    tinggi_baris(tbl_foto.rows[r], 1.6)
    tanpa_belah(tbl_foto.rows[r])
    for c in range(2):
        sel = tbl_foto.cell(r, c)
        atur_tepi(sel, atas=0.08, bawah=0.08)
        garis_sel(sel, tebal=4, warna=ABU_GARIS)
        if c == 0:
            sel_teks(sel, "Gambar ...", ukuran=9, warna=ABU_TEKS, rata=WD_ALIGN_PARAGRAPH.CENTER, atas=WD_ALIGN_VERTICAL.CENTER)
        else:
            sel_teks(sel, "", ukuran=9)


    jumlah = len(lembar["baris"])
    tinggi_isi = 2.6 if jumlah <= 4 else (1.55 if jumlah == 5 else 1.25)
    for r, (langkah, hasil) in enumerate(lembar["baris"], start=1):
        tinggi_baris(tabel.rows[r], tinggi_isi)
        tanpa_belah(tabel.rows[r])
        for c in range(4):
            sel = tabel.cell(r, c)
            atur_tepi(sel, atas=0.1, bawah=0.1)
            garis_sel(sel, tebal=4)
            if r % 2 == 0:
                warnai(sel, HIJAU_PUCAT)
        sel_teks(tabel.cell(r, 0), str(r), ukuran=9.5, tebal=True, warna=HIJAU,
                 rata=WD_ALIGN_PARAGRAPH.CENTER, atas=WD_ALIGN_VERTICAL.TOP)
        sel_teks(tabel.cell(r, 1), langkah, ukuran=9.5, atas=WD_ALIGN_VERTICAL.TOP)
        sel_teks(tabel.cell(r, 2), hasil, ukuran=9.5, atas=WD_ALIGN_VERTICAL.TOP)


def buat_daftar_periksa(dok, lembar):
    lebar = [1.1, 13.5, 2.4]
    tabel = dok.add_table(rows=len(lembar["periksa"]) + 1, cols=3)
    kunci_lebar(tabel, lebar)
    tinggi_baris(tabel.rows[0], 0.65)
    tanpa_belah(tabel.rows[0])
    ulangi_kepala(tabel.rows[0])

    for c, teks in enumerate(("No", "Butir periksa", "Selesai (✓)")):
        sel = tabel.cell(0, c)
        warnai(sel, HIJAU)
        atur_tepi(sel, atas=0.1, bawah=0.1)
        garis_sel(sel, tebal=4, warna=HIJAU)
        sel_teks(
            sel, teks, ukuran=9, warna="FFFFFF", tebal=True,
            rata=WD_ALIGN_PARAGRAPH.CENTER if c != 1 else WD_ALIGN_PARAGRAPH.LEFT,
        )

    for r, butir in enumerate(lembar["periksa"], start=1):
        tinggi_baris(tabel.rows[r], 0.62)
        for c in range(3):
            sel = tabel.cell(r, c)
            atur_tepi(sel, atas=0.08, bawah=0.08)
            garis_sel(sel, tebal=4)
            if r % 2 == 0:
                warnai(sel, HIJAU_PUCAT)
        sel_teks(tabel.cell(r, 0), str(r), ukuran=9.5, tebal=True, warna=HIJAU,
                 rata=WD_ALIGN_PARAGRAPH.CENTER, atas=WD_ALIGN_VERTICAL.TOP)
        par = tabel.cell(r, 1).paragraphs[0]
        spasi(par, 0, 0, 1.0)
        tulis(par, butir, ukuran=9.5)




def buat_lampiran_kode(dok, lembar):
    tambah_seksi(dok, "E. Lampiran Source Code")
    par = dok.add_paragraph()
    spasi(par, 0, 4, 1.0)
    tulis(par, "Salin seluruh isi file Kotlin atau XML yang diujikan ke dalam kotak di bawah ini. Nama file dicantumkan sebagai judul kotak agar verifikasi langsung terhadap file asli proyek.", ukuran=9.5, warna=ABU_TEKS)

    file_penting = {
        "0": [
            ("`MainActivity.kt`", "Aktivitas 0.2 sampai 0.4: konfigurasi AVD dan build pertama"),
            ("`activity_main.xml`", "Layout prasyarat proyek"),
            ("`build.gradle` (modul)", "Sinkronisasi Gradle"),
        ],
        "1": [
            ("`activity_main.xml`", "Aktivitas 1.3 dan 1.5: TextView, Button, LinearLayout"),
            ("`MainActivity.kt`", "Aktivitas 1.9: event OnClick dan Toast; 1.11: setTheme"),
            ("`themes.xml`", "Aktivitas 1.11: tema peluncuran"),
            ("`latar_peluncuran.xml`", "Aktivitas 1.11: drawable latar peluncuran"),
            ("`gradle/wrapper/gradle-wrapper.properties`", "Versi Gradle dan konfigurasi proyek"),
        ],
        "2": [
            ("`ic_profil.xml`", "Aktivitas 2.2: drawable profil"),
            ("`activity_main.xml`", "Aktivitas 2.3: layout profil"),
            ("`MainActivity.kt`", "Aktivitas 2.5 sampai 2.6: lifecycle; 2.7: Logcat; 2.8: penutupan"),
        ],
        "3": [
            ("`activity_main.xml`", "Aktivitas 3.2: layout Form; 3.5: TableLayout, RadioButton, CheckBox; 3.6: kartu ringkasan"),
            ("`MainActivity.kt`", "Aktivitas 3.3 sampai 3.4: inputType, validasi setError; 3.5: pembacaan pilihan; 3.6: ringkasan"),
        ],
        "4": [
            ("`strings.xml`", "Aktivitas 4.2: teks tampilan, string-array daftar_menu, dan teks kartu hasil"),
            ("`activity_main.xml`", "Aktivitas 4.3: layout ConstraintLayout dengan Spinner, Button, dan MaterialCardView hasil"),
            ("`MainActivity.kt`", "Aktivitas 4.4: ArrayAdapter dan setOnClickListener untuk menampilkan pilihan pada kartu hasil"),
        ],
        "5": [
            ("`activity_main.xml`", "Aktivitas 5.2: Form JajanBareng, TextInputLayout, promo, switch pajak, dan kartu hasil"),
            ("`MainActivity.kt`", "Aktivitas 5.3 sampai 5.5 dan 5.9: konversi aman, perhitungan, validasi, fungsi keputusan, dan perulangan"),
            ("`values/colors.xml`", "Aktivitas 5.7: warna mode terang"),
            ("`values-night/colors.xml`", "Aktivitas 5.7: warna mode gelap"),
            ("`themes.xml`", "Aktivitas 5.8: style KartuHasil"),
        ],
        "6": [
            ("`activity_main.xml`", "Aktivitas 6.2: kartu formulir, tombol pemilih, dan tombol tindakan"),
            ("`MainActivity.kt`", "Aktivitas 6.3 sampai 6.4: DatePicker, TimePicker, AlertDialog, pengiriman extras"),
            ("`DetailActivity.kt`", "Aktivitas 6.5: pembacaan extras dan validasi data kosong"),
            ("`BantuanActivity.kt`", "Aktivitas 6.6: WebView halaman bantuan"),
            ("`AndroidManifest.xml`", "Aktivitas 6.7: deklarasi Activity, exported, dan izin"),
        ],
        "7": [
            ("Aktivitas 7.1: koneksi PHP native ke MySQL", "Aktivitas 7.1: koneksi PHP native ke MySQL"),
            ("Aktivitas 7.2: struktur tabel `users` dan `laporan`", "Aktivitas 7.2: struktur tabel `users` dan `laporan`"),
            ("`User.php` dan `Laporan.php`", "Aktivitas 7.3: model dan relasi data"),
            ("`ApiResponse.php`", "Aktivitas 7.4: format respons `status,message,data`"),
            ("`AuthToken.php`", "Aktivitas 7.5: middleware Bearer token"),
            ("`AuthController.php`", "Aktivitas 7.6: register, login, logout"),
            ("`LaporanController.php`", "Aktivitas 7.7: CRUD laporan"),
            ("`routes/api.php`", "Aktivitas 7.8: endpoint API"),
        ],
        "8": [
            ("`build.gradle.kts` (Module: app)", "Konfigurasi proyek Android"),
            ("`colors.xml` / `strings.xml` / `themes.xml`", "Aktivitas 8.2-8.3: resource dan tema splash"),
            ("`activity_splash.xml` / `SplashActivity.kt`", "Aktivitas 8.3: splash screen dan navigasi awal"),
            ("`activity_login.xml` / `LoginActivity.kt`", "Aktivitas 8.4: layar login"),
            ("`activity_register.xml` / `RegisterActivity.kt`", "Aktivitas 8.5: layar register"),
            ("`activity_main.xml` / `MainActivity.kt`", "Aktivitas 8.6: form laporan"),
            ("`activity_daftar_laporan.xml` / `item_laporan.xml` / `DaftarLaporanActivity.kt`", "Aktivitas 8.7: daftar laporan"),
            ("`activity_detail_laporan.xml` / `activity_ubah_laporan.xml` / `DetailLaporanActivity.kt` / `UbahLaporanActivity.kt`", "Aktivitas 8.8: detail dan ubah"),
            ("`AndroidManifest.xml`", "Aktivitas 8.9: Activity, izin INTERNET, launcher"),
        ],
        "9": [
            ("`build.gradle.kts` (Module: app)", "Aktivitas 9.1: dependensi Retrofit/OkHttp/Gson"),
            ("`ApiResponse.kt` / `User.kt` / `LoginData.kt` / `AuthRequest.kt`", "Aktivitas 9.2: model data"),
            ("`SessionManager.kt`", "Aktivitas 9.3: penyimpanan token sesi"),
            ("`ApiClient.kt`", "Aktivitas 9.4: Retrofit dan interceptor Bearer"),
            ("`ApiService.kt`", "Aktivitas 9.5: endpoint auth"),
            ("`RegisterActivity.kt`", "Aktivitas 9.6: register"),
            ("`LoginActivity.kt`", "Aktivitas 9.7: login dan simpan sesi"),
            ("`DaftarLaporanActivity.kt` / `SplashActivity.kt`", "Aktivitas 9.8-9.9: logout dan guard sesi"),
        ],
        "10": [
            ("`Laporan.kt` / `LaporanRequest.kt`", "Aktivitas 10.1: model laporan"),
            ("`ApiService.kt`", "Aktivitas 10.2: endpoint POST laporan"),
            ("`MainActivity.kt`", "Aktivitas 10.3-10.4: kirim laporan dan penanganan respons"),
            ("Bukti Postman/server", "Aktivitas 10.5: data tersimpan"),
        ],
        "11": [
            ("`ApiService.kt`", "Aktivitas 11.1: endpoint GET list/detail"),
            ("`LaporanAdapter.kt`", "Aktivitas 11.2: adapter RecyclerView"),
            ("`DaftarLaporanActivity.kt`", "Aktivitas 11.3-11.4: tampil daftar dan kondisi data"),
            ("`activity_detail_laporan.xml` / `DetailLaporanActivity.kt`", "Aktivitas 11.5-11.6: detail laporan"),
        ],
        "12": [
            ("`ApiService.kt`", "Aktivitas 12.1: endpoint PUT/DELETE"),
            ("`activity_ubah_laporan.xml` / `UbahLaporanActivity.kt`", "Aktivitas 12.2-12.3: ubah laporan"),
            ("`DetailLaporanActivity.kt`", "Aktivitas 12.4-12.6: aksi ubah/hapus dan konfirmasi"),
            ("Bukti uji CRUD", "Aktivitas 12.7-12.8: refresh, gagal, dan end-to-end"),
        ],
    }
    daftar = file_penting.get(lembar["nomor"], [
        ("`MainActivity.kt`", "Kode utama praktikum"),
        ("`activity_main.xml`", "Layout praktikum"),
    ])
    for file, keterangan in daftar:
        judul = dok.add_paragraph()
        spasi(judul, 6, 3, 1.0, jaga=True)
        buku = judul.add_run(file)
        buku.font.name = FONT
        buku.font.size = Pt(10.5)
        buku.bold = True
        buku.font.color.rgb = RGBColor.from_string(HIJAU_TUA)
        r = judul.add_run("  ·  " + keterangan)
        r.font.name = FONT; r.font.size = Pt(8.5); r.font.color.rgb = RGBColor.from_string(ABU_TEKS); r.font.italic = True
        # Kotak kode kosong luas
        kotak = dok.add_paragraph()
        spasi(kotak, 2, 4, 1.0)
        kotak_p = kotak._p
        pPr = kotak_p.get_or_add_pPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:fill"), "F2F2E8")
        shd.set(qn("w:val"), "clear")
        pPr.insert_element_before(shd, *SUKSESOR_PARAGRAF)
        kotak.alignment = WD_ALIGN_PARAGRAPH.LEFT
        kosong = kotak.add_run("// " + file + "\n" + "\n".join([""] * 18))
        kosong.font.name = FONT_KODE
        kosong.font.size = Pt(8)
        kosong.font.color.rgb = RGBColor.from_string("9C9586")
        kosong.font.italic = True
# ---------------------------------------------------------------------- perakit
def buat_dokumen(lembar):
    dok = Document()
    siapkan_halaman(dok)
    buat_kepala_kaki(dok, lembar)
    buat_pita_judul(dok, lembar)

    tambah_seksi(dok, "A. Identitas Mata Kuliah")
    buat_identitas_mk(dok, lembar)

    tambah_seksi(dok, "B. Identitas Mahasiswa")
    buat_identitas_mahasiswa(dok)

    tambah_seksi(dok, "C. Lembar Hasil Aktivitas")
    par = dok.add_paragraph()
    spasi(par, 0, 3, 1.0)
    tulis(par, lembar["pengantar"], ukuran=9.5, warna=ABU_TEKS)
    buat_tabel_uji(dok, lembar)

    tambah_seksi(dok, "D. Daftar Periksa Penyelesaian")
    buat_daftar_periksa(dok, lembar)

    buat_lampiran_kode(dok, lembar)

    penutup = dok.add_paragraph()
    spasi(penutup, 0, 0, 1.0)
    penutup.add_run("").font.size = Pt(2)

    inti = dok.core_properties
    inti.title = f"Lembar Hasil Aktivitas {lembar['nomor']} - {lembar['judul']}"
    inti.subject = "Pemrograman Mobile I, D3 Manajemen Informatika"
    inti.author = MK["dosen"]
    inti.category = "Lembar hasil aktivitas praktikum"

    nama = KELUARAN / f"Lembar_Hasil_Praktikum_Aktivitas_{lembar['berkas']}.docx"
    dok.save(nama)
    return nama


def main():
    for lembar in LEMBAR:
        nama = buat_dokumen(lembar)
        print(f"selesai: {nama.name}")


if __name__ == "__main__":
    main()
