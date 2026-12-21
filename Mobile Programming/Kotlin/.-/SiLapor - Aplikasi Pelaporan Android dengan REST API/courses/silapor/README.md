<p align="center">
  <img src="assets/images/Cover_SiLapor.svg" width="100%" alt="Cover SiLapor — Aplikasi Pelaporan Android dengan REST API PHP &amp; MySQL">
</p>

# SiLapor: Aplikasi Pelaporan Android dengan REST API PHP & MySQL

> Aplikasi pelaporan mobile end-to-end: **Android (Kotlin + Retrofit)** terhubung ke **REST API PHP + MySQL**.

![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?style=flat-square&logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white)
![PHP](https://img.shields.io/badge/PHP_Native-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Type](https://img.shields.io/badge/Type-Educational_Practicum-0A66C2?style=flat-square)

## Modul Digital
Dokumen ini juga tersedia sebagai **modul digital interaktif** di [`index.html`](../../index.html): materi Aktivitas 8–13, API Spec, dan panduan screenshot dalam satu aplikasi statis.

- Navigasi modul, daftar isi otomatis, dan deep link per bagian.
- Pencarian seluruh materi dengan `Ctrl K`, progress belajar, serta mode terang/gelap.
- Kode dapat disalin, gambar dapat diperbesar, dan modul siap dicetak.
- Dapat dibuka langsung via `file://` (snapshot) atau di-host di cPanel tanpa Node.js.

### Build & Verifikasi
```bash
npm install
npm run build
npm run verify
npm run serve
```
`npm run serve` membuka server lokal di `http://localhost:8080/`. Setelah mengubah Markdown, jalankan `npm run build` agar snapshot `assets/module/data.js` ikut diperbarui.

### Deploy ke cPanel
1. Jalankan `npm run build` lalu `npm run verify` di lokal.
2. Upload `index.html`, `.htaccess`, `SPEC.md`, `README.md`, folder `content/`, `api-spec/`, dan `assets/` ke `public_html/silapor/`.
3. Jangan upload `node_modules/`, `.git/`, `package-lock.json`, atau folder `scripts/` (hanya dipakai saat build).
4. Pastikan HTTPS aktif, lalu buka `https://domain.com/silapor/`.

File `.htaccess` sudah menyetel MIME `.md`/`.woff2`/`.svg`, `Options -Indexes`, cache aset, dan no-cache untuk dokumen Markdown. Tidak ada rewrite URL karena navigasi memakai hash (`#/modul/...`).

## Daftar Isi
- [Modul Digital](#modul-digital)
- [Tentang Project](#tentang-project)
- [Fitur Utama](#fitur-utama)
- [Stack Teknologi](#3-stack--teknologi)
- [Arsitektur & Alur](#gambaran-project--arsitektur)
- [Prasyarat](#prasyarat)
- [Cara Menjalankan](#cara-menjalankan)
- [Ringkasan API](#ringkasan-api)
- [Peta Aktivitas](#peta-aktivitas)
- [Struktur Folder](#struktur-folder-api)
- [Preview](#preview)

## Tentang Project
**SiLapor** adalah aplikasi pelaporan sederhana berbasis pengguna yang dibangun secara bertahap pada **Aktivitas 8-13**. Project ini mencakup pembuatan backend REST API sendiri dan aplikasi Android sebagai client.

- **Hasil akhir:** aplikasi dapat register/login, menyimpan sesi token, lalu mengelola laporan pribadi (tambah, daftar, detail, ubah, hapus) secara end-to-end.
- **Komponen:**
  - **Backend (PHP Native + MySQL):** REST API JSON di folder `api-android/` untuk autentikasi (`user/`) dan CRUD laporan (`laporan/`).
  - **Android (Kotlin + XML):** client `SiLapor` yang memanggil API menggunakan Retrofit + Kotlin Coroutines.

## Fitur Utama
| Fitur | Detail |
|---|---|
| Autentikasi | Register, login, profil, logout dengan token Bearer |
| Sesi | Token disimpan di SharedPreferences, auto-redirect saat splash |
| CRUD Laporan | Tambah, daftar, detail, ubah, hapus laporan |
| Isolasi Data | `user_id` diambil dari token, user hanya akses datanya sendiri |
| UX Dasar | Splash maroon + logo PNG + animasi loading ring |

## Gambaran Project & Arsitektur

### 1) Arsitektur Sistem (End-to-End)

![Arsitektur Sistem SiLapor](assets/images/Arsitektur_Sistem_SiLapor.png)

### 2) Alur Utama Aplikasi

![Flow Aplikasi SiLapor](assets/images/SiLapor_App_Authentication_and_CRUD_Flow.png)

### 3) Stack / Teknologi

**Client (Android)**  
![Kotlin](https://img.shields.io/badge/Kotlin-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)
![Android](https://img.shields.io/badge/Android_XML-3DDC84?style=for-the-badge&logo=android&logoColor=white)
![Material Design](https://img.shields.io/badge/Material_Design-757575?style=for-the-badge&logo=materialdesign&logoColor=white)
![SharedPreferences](https://img.shields.io/badge/SharedPreferences-6D4C41?style=for-the-badge&logo=android&logoColor=white)  
> UI, sesi lokal, navigasi.

**Network (Android)**  
![Retrofit](https://img.shields.io/badge/Retrofit-48B983?style=for-the-badge&logo=square&logoColor=white)
![Gson](https://img.shields.io/badge/Gson-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Coroutines](https://img.shields.io/badge/Coroutines-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)  
> Panggil REST API JSON async.

**Backend**  
![PHP](https://img.shields.io/badge/PHP_Native-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Apache](https://img.shields.io/badge/Apache-D22128?style=for-the-badge&logo=apache&logoColor=white)  
> Endpoint auth + CRUD, validasi token.

**Tools**  
![Android Studio](https://img.shields.io/badge/Android_Studio-3DDC84?style=for-the-badge&logo=androidstudio&logoColor=white)
![XAMPP](https://img.shields.io/badge/XAMPP-FB7A24?style=for-the-badge&logo=xampp&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)  
> Pengembangan, server lokal, uji API.

## Peta Aktivitas (kerjakan berurutan)

> Semua modul aktivitas tersimpan di folder [`content/`](content/).

| Aktivitas | Fokus | Prasyarat |
|---|---|---|
| [Aktivitas 8: Backend REST API Autentikasi (PHP & MySQL)](content/Aktivitas_08_Backend_REST_API_Autentikasi_PHP_MySQL_SiLapor.md) | DB `users` + API `user/*` (register/login/profile/logout) + uji Postman | XAMPP, editor PHP |
| [Aktivitas 9: Setup Proyek Android SiLapor & Koneksi API Autentikasi](content/Aktivitas_09_Android_Setup_Koneksi_API_Autentikasi_SiLapor.md) | Setup project SiLapor, Gradle/theme/manifest, resource splash, Retrofit `network/` | Aktivitas 8 |
| [Aktivitas 10: Implementasi UI & Sesi Autentikasi Android SiLapor](content/Aktivitas_10_Android_UI_Sesi_Autentikasi_SiLapor.md) | Splash + Register/Login/Home/Logout + sesi SharedPreferences | Aktivitas 8–9 |
| [Aktivitas 11: Backend REST API CRUD Laporan (PHP & MySQL)](content/Aktivitas_11_Backend_REST_API_CRUD_Laporan_PHP_MySQL_SiLapor.md) | Tabel `laporan` + `auth.php` + API `laporan/*` + uji Postman | Aktivitas 8 |
| [Aktivitas 12: Setup Fitur Laporan Android SiLapor (Model, Endpoint, & Daftar Laporan)](content/Aktivitas_12_Android_Setup_Daftar_Laporan_SiLapor.md) | Model/endpoint laporan Retrofit + tombol Home + RecyclerView daftar laporan | Aktivitas 8–11 |
| [Aktivitas 13: Form Tambah/Ubah & Detail/Hapus Laporan Android SiLapor](content/Aktivitas_13_Android_Form_Detail_Laporan_SiLapor.md) | Form tambah/ubah, detail/hapus, manifest, uji CRUD end-to-end | Aktivitas 8–12 |

## Struktur Folder API

![Struktur Folder API SiLapor](assets/images/Struktur_Folder_API_SiLapor.png)

## Struktur Project Android

![Struktur Project Android SiLapor](assets/images/Struktur_Project_Android_SiLapor.png)

## Prasyarat
- **XAMPP** (Apache + MySQL) aktif.
- **Android Studio** (SDK Android, emulator) atau perangkat Android fisik.
- **Postman** (opsional, untuk uji API).
- **Git** (opsional).

## Cara Menjalankan
1. **Backend (API)**
   - Salin folder API ke `C:\xampp\htdocs\api-android\` (struktur sesuai bagian [Struktur Folder API](#struktur-folder-api)).
   - Jalankan Apache & MySQL di XAMPP.
   - Import `assets/db_aplikasi.sql` lewat phpMyAdmin.
   - Uji endpoint dengan Postman (koleksi tersedia di `assets/`).

2. **Android (SiLapor)**
   - Buka project `SiLapor` di Android Studio, lalu **Gradle Sync**.
   - Atur `BASE_URL` di `RetrofitClient.kt`:
     - Emulator: `http://10.0.2.2/api-android/`
     - HP fisik: `http://<IP-LAPTOP>/api-android/` (satu jaringan Wi-Fi)
   - Jalankan aplikasi di emulator/device.

## Ringkasan API

<img src="assets/images/Ringkasan_API_SiLapor.png" width="100%" alt="Infografis ringkasan endpoint SiLapor API">

## Preview

> Gambar di bawah adalah **mockup UI** (bukan screenshot asli). Bukti screenshot aktivitas ada di [`assets/screenshots/`](assets/screenshots/README.md).

| Splash | Register | Login |
|---|---|---|
| <img src="assets/mockups/M01_splash.png" width="240" alt="Splash screen SiLapor"> | <img src="assets/mockups/M02_register.png" width="240" alt="Halaman register"> | <img src="assets/mockups/M03_login.png" width="240" alt="Halaman login"> |

| Profil/Home | Daftar Laporan | Daftar Kosong |
|---|---|---|
| <img src="assets/mockups/M04_home_profil.png" width="240" alt="Halaman profil pengguna"> | <img src="assets/mockups/M05_daftar_laporan.png" width="240" alt="Daftar laporan"> | <img src="assets/mockups/M06_daftar_kosong.png" width="240" alt="Daftar laporan kosong"> |

| Form Tambah | Detail Laporan | Konfirmasi Hapus |
|---|---|---|
| <img src="assets/mockups/M07_form_tambah.png" width="240" alt="Form tambah laporan"> | <img src="assets/mockups/M09_detail_laporan.png" width="240" alt="Detail laporan"> | <img src="assets/mockups/M10_konfirmasi_hapus.png" width="240" alt="Dialog konfirmasi hapus"> |

<p align="center">
  <img src="assets/images/Footer_SiLapor.svg" width="100%" alt="Footer SiLapor — disusun oleh Abdul Yamin, S.Pd., M.Kom">
</p>
