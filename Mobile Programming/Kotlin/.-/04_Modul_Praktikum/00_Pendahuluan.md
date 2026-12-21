# 00 - Pendahuluan Modul Praktikum

Baca file ini sekali sebelum Anda memulai Aktivitas 1. Isinya mencakup cara pakai modul, Alur Pembelajaran, konfigurasi environment, prosedur kerja, daftar istilah, spesifikasi endpoint API, dan peta jalan aktivitas.

## 1. Tentang modul

- Sebelum Aktivitas 1, selesaikan **Aktivitas 0** (instalasi Android Studio dan pembuatan AVD) sebagai prasyarat mandiri. Aktivitas 0 berada di luar jadwal aktivitas sehingga tidak menempati sesi kuliah, sedangkan Aktivitas 1 mengasumsikan Android Studio dan emulator sudah siap.
- Modul memuat **12 aktivitas praktikum** (Aktivitas 1-12) ditambah Aktivitas 0. Aktivitas 1-6 membahas dasar UI, validasi, aritmetika/percabangan, dan Intent. Aktivitas 7-12 membangun aplikasi **SiLapor** secara bertahap: backend REST API autentikasi, setup Android + koneksi Retrofit, UI/sesi autentikasi, backend CRUD laporan, daftar laporan Android, lalu form/detail/ubah/hapus laporan.
- Satu aktivitas dirancang untuk diselesaikan dalam satu sesi praktikum, dan urutan minggu mengikuti RPS.
- Kerjakan aktivitas secara **berurutan** agar prasyarat yang dibutuhkan aktivitas berikutnya terpenuhi.

## 2. Alur Pembelajaran tiap aktivitas

Tiap aktivitas dibuka dengan identitas aktivitas, tujuan & indikator, serta prasyarat, bahan & persiapan. Bagian konsep disajikan pada seksi **A. Konsep** sebagai subjudul topik, dan tiap topik dibuka dengan lead naratif singkat lalu sub-butir bernomor yang menjelaskan tiap komponen beserta fungsinya. Praktikum dikerjakan pada seksi **B. Praktikum** yang terdiri atas langkah/aktivitas bernomor secara berurutan: ikuti perintah praktik, salin kode persis pada Listing yang disebut, jalankan, lalu cocokkan hasil sebelum lanjut. Aktivitas 1-6 ditutup seksi **C. Latihan mandiri** (hasil yang diharapkan dan kriteria selesai tanpa langkah rinci) lalu **D. Lembar hasil aktivitas & daftar periksa**. Aktivitas 7-12 dipandu penuh sampai autentikasi/CRUD selesai dan diakhiri pada bagian B (tanpa seksi C dan D).

Kemandirian bertambah secara bertahap. Aktivitas 1-4 dipandu penuh, Aktivitas 5-6 melatih kemandirian lewat latihan mandiri, sedangkan Aktivitas 7-12 dipandu penuh untuk menyelesaikan rangkaian autentikasi dan CRUD SiLapor.

### Penanda dan label

- **✅ Checkpoint:** berhenti sebentar, lalu cocokkan hasil dengan penjelasan atau gambar. Bila hasilnya tidak cocok, perbaiki langkah terkait terlebih dahulu.
- **Listing N.M:** nomor urut kode, sedangkan caption menjelaskan isi dan file asal kode. Kode pada listing yang hanya dibaca diberi anotasi `// <n>`, dan anotasi itu hanya penanda penjelasan, bukan bagian kode yang disalin.
- **Gambar N.M:** nomor urut gambar yang diikuti deskripsi singkat hasil yang harus terlihat.
- **Catatan:** peringatan ringkas tentang izin folder, perbedaan versi, atau jebakan umum yang wajib dibaca sebelum melanjutkan.
- Blok kode monospace berarti kode itu **disalin persis** pada aktivitas yang menyebutkannya.

## 3. Konfigurasi environment

- Perangkat (PC atau laptop) dengan ruang disk bebas minimal 15 GB dan RAM minimal 8 GB.
- Android Studio rilis stabil, dengan plugin Kotlin, Android SDK, dan Gradle yang terpasang otomatis.
- *Emulator* berupa AVD, sedangkan perangkat Android fisik dapat digunakan bila tersedia.
- Koneksi internet untuk mengunduh komponen dan menguji Web Service.
- **Web Service uji disediakan dosen:** alamat host diumumkan pada awal pertemuan. Aktivitas 7 tetap menjadi acuan pembangunan backend REST API autentikasi.
- Untuk Aktivitas 7 dan 10 (bila dikerjakan): XAMPP (Apache/PHP/MySQL) dan Postman.
- Aplikasi tangkapan layar untuk bukti uji.

Daftar bahan dan persiapan untuk tiap aktivitas tersedia pada seksi **Prasyarat, bahan & persiapan** di masing-masing aktivitas.

## 4. Prosedur kerja

1. **Backup dulu:** salin folder proyek sebelum mengubah file proyek dalam jumlah besar.
2. **Batas modifikasi:** ubah file hanya di dalam folder proyek.
3. **AVD:** tutup (*shut down*) emulator sebelum menghapus AVD dari **Device Manager**.
4. **Ruang disk:** pastikan ruang disk cukup sebelum mengunduh SDK atau *system image*.

## 5. Daftar istilah

| Istilah | Arti |
|---|---|
| `Web Service` | layanan berbasis HTTP(S) yang melayani permintaan |
| `API` | antarmuka pemanggilan layanan |
| `endpoint` | alamat URL operasi Web Service |
| `JSON` | format pertukaran data berbasis teks |
| `HTTP` | protokol permintaan dan respons web |
| `token` | nilai identitas sesi yang dikirim saat request |
| `Bearer` | skema header Authorization untuk membawa token |
| `Retrofit` | library HTTP untuk Android |
| `OkHttp` | transport HTTP di balik Retrofit |
| `Gson` | library serialisasi JSON |
| `SharedPreferences` | penyimpanan pasangan kunci dan nilai sederhana di perangkat |
| `RecyclerView` | komponen daftar data yang efisien |
| `adapter` | penghubung data dan tampilan daftar |
| `Intent` | pesan antarlayar/antarkomponen |
| `lifecycle` | rangkaian keadaan Activity |
| `CRUD` | create, read, update, delete (tambah, tampil, ubah, hapus) |
| `AVD` | emulator Android |
| `Logcat` | jendela log |
| `debugging` | pencarian dan perbaikan kesalahan |
| *user* | orang yang memakai aplikasi atau perangkat |
| *error* | pesan kesalahan dari sistem atau build |
| *package* | ruang nama hierarkis tempat kode Java/Kotlin dikelompokkan |
| `splash screen` | layar pembuka singkat saat aplikasi dimulai |

## 6. Spesifikasi endpoint API (Aktivitas 7-12)

Alamat host ditetapkan oleh dosen. Aktivitas 7 dan 10 memakai endpoint PHP native lokal (`/api-android/...`); klien Android (Aktivitas 8-9, 11-12) mengakses endpoint yang sama melalui Retrofit.

| Metode | Endpoint | Auth | Keterangan | Digunakan di |
|---|---|---|---|---|
| POST | `user/register.php` | Tidak | Register user baru | A7, A8, A9 |
| POST | `user/login.php` | Tidak | Login dan menghasilkan token | A7, A8, A9 |
| GET | `user/profile.php` | Bearer | Ambil profil user login | A7, A8, A9 |
| POST | `user/logout.php` | Bearer | Logout dan hapus token | A7, A8, A9 |
| GET | `laporan/list.php` | Bearer | Ambil daftar laporan milik user | A10, A11 |
| GET | `laporan/detail.php?id={id}` | Bearer | Ambil detail laporan | A10, A11, A12 |
| POST | `laporan/create.php` | Bearer | Tambah laporan | A10, A12 |
| POST | `laporan/update.php` | Bearer | Ubah laporan | A10, A12 |
| POST | `laporan/delete.php` | Bearer | Hapus laporan | A10, A12 |

- Tabel `users`: `id`, `nama`, `email` unik, `password` (hash), `token` nullable.
- Tabel `laporan`: `id`, `user_id` (FK ke `users.id`), `judul`, `isi`, `tanggal`.
- `user_id` diambil dari token, bukan dari body.
- Aplikasi Android wajib memuat izin `INTERNET`, memeriksa status respons, dan menangani *error* koneksi/401/404/422.

## 7. Peta jalan aktivitas

| Aktivitas | Minggu | Proyek | Status |
|---|---|---|---|
| 0 | - | Prasyarat Android Studio + AVD | ✅ |
| 1 | 2 | Latihan UI dasar | ✅ |
| 2 | 3 | `ProfilDiri` | ✅ |
| 3 | 4 | `DonorDarah` | ✅ |
| 4 | 5 | `PilihMenu` | ✅ |
| 5 | 6-7 | `JajanBareng` | ✅ |
| 6 | 9 | `BukuTamu` | ✅ |
| 7 | 10 | `silapor-api` (PHP native) | ✅ |
| 8 | 11 | `SiLapor` (UI Android) | ✅ |
| 9 | 12 | `SiLapor` (autentikasi) | ✅ |
| 10 | 13 | `SiLapor` (kirim laporan) | ✅ |
| 11 | 14 | `SiLapor` (tampil daftar/detail) | ⏳ |
| 12 | 15 | `SiLapor` (ubah/hapus) | ⏳ |

**Minggu tanpa aktivitas modul:** M1 (kontrak & orientasi) dan M8 UTS.
