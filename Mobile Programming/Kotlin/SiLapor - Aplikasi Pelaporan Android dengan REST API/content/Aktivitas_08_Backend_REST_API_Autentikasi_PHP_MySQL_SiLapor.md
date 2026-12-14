# Aktivitas Praktikum 8
## Backend REST API Autentikasi dengan PHP & MySQL

**Fokus Aktivitas 8:** menyiapkan backend (database + API autentikasi) sebagai dasar untuk Aktivitas 9 dan Aktivitas 10.

---

### A. Tujuan Praktikum
Setelah menyelesaikan modul ini, mahasiswa diharapkan mampu:
1. Merancang database MySQL untuk menyimpan data pengguna.
2. Membuat REST API sederhana menggunakan PHP Native untuk fitur **Register**, **Login**, **Get Profile**, dan **Logout**.
3. Mengamankan password dengan `password_hash()` dan mengelola sesi berbasis token.

---

### B. Alur Kerja Sistem (Konteks)
Aktivitas ini menyiapkan sisi **backend (server)** yang akan dipanggil oleh aplikasi Android pada aktivitas integrasi berikutnya.

```text
[Android App]  --HTTP/JSON-->  [PHP API (api-android)]  --SQL-->  [MySQL (db_aplikasi)]
                                      |
                    user/register.php / user/login.php / user/profile.php / user/logout.php
```

---

### C. Alat dan Bahan
* **XAMPP** (Apache & MySQL).
* **Text Editor** (VS Code / Sublime Text / Notepad++ untuk menulis kode PHP).
* **Browser** (untuk akses phpMyAdmin dan uji endpoint sederhana).
* *(Opsional)* **Postman** untuk pengujian endpoint.

---

### D. Prasyarat/Kondisi Awal (Lanjutan dari Aktivitas 7)
Aktivitas 8 ini adalah **titik awal rangkaian SiLapor (Aktivitas 8–13)** dan merupakan lanjutan dari pembelajaran sebelumnya (Aktivitas 1–7 di modul/folder terpisah). Sebelum mulai, pastikan kondisi awal berikut sudah siap:

**Yang diasumsikan sudah dipahami/dikerjakan (Aktivitas 1–7):**
- Dasar pemrograman PHP (variabel, array, fungsi, request/response).
- Dasar database MySQL (membuat database/tabel, query dasar SQL).
- Dasar penggunaan XAMPP (menjalankan Apache & MySQL, akses `htdocs` dan phpMyAdmin).
- Dasar konsep client-server/HTTP & format data JSON (konsep request/response API).

**State lingkungan minimum untuk mulai Aktivitas 8:**
- XAMPP sudah terinstal; Apache dan MySQL bisa dijalankan (status *Running*).
- Browser dapat membuka `http://localhost/phpmyadmin`.
- Ada editor kode (disarankan VS Code) dan folder kerja `C:\xampp\htdocs\` dapat diakses.
- (Opsional) Postman terinstal untuk uji endpoint.

**Yang BELUM perlu ada (akan dibuat di Aktivitas 8):**
- Database `db_aplikasi`, tabel `users`, dan folder/file API `api-android/` akan dibuat langkah demi langkah pada aktivitas ini.

> **Jika kondisi di atas belum terpenuhi:** selesaikan dulu materi/praktikum Aktivitas 1–7 (PHP dasar, MySQL dasar, XAMPP, konsep API/JSON) pada modul/folder terpisah sebelum melanjutkan Aktivitas 8.

---

## BAGIAN 1: Pembuatan Database & Backend REST API (PHP & MySQL)

Sebelum membuat aplikasi Android, kita perlu menyiapkan server lokal yang bertugas menyimpan data pengguna dan memvalidasi proses autentikasi.

### Langkah 1.1: Membuat Database dan Tabel MySQL
1. Buka **XAMPP Control Panel**, klik **Start** pada modul **Apache** dan **MySQL**.
2. Buka browser, lalu akses alamat: `http://localhost/phpmyadmin`
3. Klik menu **New** (Baru) di sebelah kiri, buat database dengan nama **`db_aplikasi`**, lalu klik **Create**.
4. Pilih database `db_aplikasi`, klik tab **SQL**, salin dan jalankan perintah SQL berikut:

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    token VARCHAR(255) NULL
);
```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A08_01_phpmyadmin_tabel_users.png`
>
> ![phpMyAdmin menampilkan database db_aplikasi dan struktur tabel users](../assets/screenshots/A08_01_phpmyadmin_tabel_users.png)
>
> *Ambil screenshot: phpMyAdmin menampilkan database db_aplikasi dan struktur tabel users. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A08_01_phpmyadmin_tabel_users.png`.*

> 📎 **Aset:** SQL schema tersedia di [`assets/db_aplikasi.sql`](../assets/db_aplikasi.sql). Koleksi Postman: [`assets/SiLapor_API.postman_collection.json`](../assets/SiLapor_API.postman_collection.json) (folder *Auth (Aktivitas 8)*).


### Langkah 1.2: Menyiapkan Folder Proyek API
Buka folder instalasi XAMPP di komputer Anda (umumnya di `C:\xampp\htdocs\`), lalu buat folder baru bernama **`api-android`**.

Susun struktur folder/file seperti berikut:

```text
C:\xampp\htdocs\api-android\
├── koneksi.php
└── user\
    ├── register.php
    ├── login.php
    ├── profile.php
    └── logout.php
```

> **Catatan:** Folder `user/` digunakan untuk endpoint autentikasi. Folder `laporan/` akan ditambahkan pada Aktivitas 11. File `koneksi.php` diletakkan di root `api-android/` agar bisa dipakai semua endpoint.

### Langkah 1.3: Membuat File Koneksi (`koneksi.php`)
Buat file `koneksi.php` di root folder `api-android` (sejajar dengan folder `user/`).
File ini bertugas menghubungkan PHP ke database MySQL dan mengatur format respon menjadi JSON.

```php
<?php
header("Content-Type: application/json; charset=UTF-8");

$host = "localhost";
$user = "root";
$pass = "";
$db   = "db_aplikasi";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    http_response_code(500);
    echo json_encode([
        "status" => false,
        "message" => "Koneksi database gagal: " . mysqli_connect_error()
    ]);
    exit;
}
?>
```

### Langkah 1.4: Membuat Endpoint Register (`user/register.php`)
File ini menerima data pendaftaran pengguna baru, mengenkripsi password menggunakan `password_hash()`, dan menyimpannya ke database.

```php
<?php
require_once __DIR__ . '/../koneksi.php';

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$nama     = trim($data['nama'] ?? '');
$email    = trim($data['email'] ?? '');
$password = trim($data['password'] ?? '');

if (empty($nama) || empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "Semua kolom wajib diisi"]);
    exit;
}

// Cek apakah email sudah terdaftar
$cek = $conn->prepare("SELECT id FROM users WHERE email = ?");
$cek->bind_param("s", $email);
$cek->execute();
if ($cek->get_result()->num_rows > 0) {
    http_response_code(409);
    echo json_encode(["status" => false, "message" => "Email sudah terdaftar"]);
    exit;
}

// Enkripsi password dan simpan data
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (nama, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $nama, $email, $hashedPassword);

if ($stmt->execute()) {
    echo json_encode(["status" => true, "message" => "Registrasi berhasil, silakan login"]);
} else {
    http_response_code(500);
    echo json_encode(["status" => false, "message" => "Gagal mendaftarkan akun"]);
}
?>
```

### Langkah 1.5: Membuat Endpoint Login (`user/login.php`)
File ini memverifikasi email dan password. Jika valid, server akan membuat **Token Unik** sebagai kunci sesi pengguna.

```php
<?php
require_once __DIR__ . '/../koneksi.php';

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$email    = trim($data['email'] ?? '');
$password = trim($data['password'] ?? '');

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "Email dan password wajib diisi", "token" => null]);
    exit;
}

$stmt = $conn->prepare("SELECT id, password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if (password_verify($password, $row['password'])) {
        $token = bin2hex(random_bytes(32));

        $update = $conn->prepare("UPDATE users SET token = ? WHERE id = ?");
        $update->bind_param("si", $token, $row['id']);
        $update->execute();

        echo json_encode([
            "status" => true,
            "message" => "Login berhasil",
            "token" => $token
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => false, "message" => "Password salah", "token" => null]);
    }
} else {
    http_response_code(404);
    echo json_encode(["status" => false, "message" => "Email tidak ditemukan", "token" => null]);
}
?>
```

### Langkah 1.6: Membuat Endpoint Ambil Data Profil (`user/profile.php`)
File ini membaca header `Authorization: Bearer <token>` dari aplikasi Android untuk mengambil data profil pengguna yang sedang login.

```php
<?php
require_once __DIR__ . '/../koneksi.php';

$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

$token = '';
if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $token = $matches[1];
}

if (empty($token)) {
    http_response_code(401);
    echo json_encode(["status" => false, "data" => null]);
    exit;
}

$stmt = $conn->prepare("SELECT id, nama, email FROM users WHERE token = ?");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {
    echo json_encode([
        "status" => true,
        "data" => [
            "id" => (int)$user['id'],
            "nama" => $user['nama'],
            "email" => $user['email']
        ]
    ]);
} else {
    http_response_code(401);
    echo json_encode(["status" => false, "data" => null]);
}
?>
```

### Langkah 1.7: Membuat Endpoint Logout (`user/logout.php`)
File ini menghapus token pengguna di database saat tombol Logout ditekan.

```php
<?php
require_once __DIR__ . '/../koneksi.php';

$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

$token = '';
if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $token = $matches[1];
}

if (!empty($token)) {
    $stmt = $conn->prepare("UPDATE users SET token = NULL WHERE token = ?");
    $stmt->bind_param("s", $token);
    $stmt->execute();
}

echo json_encode(["status" => true, "message" => "Berhasil logout"]);
?>
```

### Langkah 1.8: Cek Struktur Folder API (Akhir Aktivitas 8)
Pastikan struktur folder Anda sekarang seperti ini:

```text
C:\xampp\htdocs\api-android\
├── koneksi.php
└── user\
    ├── register.php
    ├── login.php
    ├── profile.php
    └── logout.php
```

---

## BAGIAN 2: Ringkasan Endpoint API

| Endpoint | Method | Header | Body (JSON) | Respon Sukses (contoh) |
|---|---|---|---|---|
| `/api-android/user/register.php` | POST | `Content-Type: application/json` | `{"nama","email","password"}` | `{"status":true,"message":"Registrasi berhasil, silakan login"}` |
| `/api-android/user/login.php` | POST | `Content-Type: application/json` | `{"email","password"}` | `{"status":true,"message":"Login berhasil","token":"..."}` |
| `/api-android/user/profile.php` | GET | `Authorization: Bearer <token>` | - | `{"status":true,"data":{"id":1,"nama":"...","email":"..."}}` |
| `/api-android/user/logout.php` | POST | `Authorization: Bearer <token>` | - | `{"status":true,"message":"Berhasil logout"}` |

> **Catatan:** Seluruh respon dikembalikan dalam format JSON (`Content-Type: application/json`).

---

## BAGIAN 3: Pengujian Cepat API (Postman / cURL)

Pastikan Apache & MySQL di XAMPP aktif, lalu uji secara berurutan:

1. **Register**
   - `POST http://localhost/api-android/user/register.php`
   - Body (raw JSON): `{"nama":"Budi","email":"budi@mail.com","password":"123456"}`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A08_02_postman_register.png`
>
> ![Respons Postman Register (user/register.php) berhasil](../assets/screenshots/A08_02_postman_register.png)
>
> *Ambil screenshot: Respons Postman Register (user/register.php) berhasil. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A08_02_postman_register.png`.*

2. **Login**
   - `POST http://localhost/api-android/user/login.php`
   - Body: `{"email":"budi@mail.com","password":"123456"}`
   - Salin nilai `token` dari respon.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A08_03_postman_login_token.png`
>
> ![Respons Postman Login (user/login.php) menampilkan token](../assets/screenshots/A08_03_postman_login_token.png)
>
> *Ambil screenshot: Respons Postman Login (user/login.php) menampilkan token. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A08_03_postman_login_token.png`.*

3. **Profile**
   - `GET http://localhost/api-android/user/profile.php`
   - Header: `Authorization: Bearer <token>`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A08_04_postman_profile.png`
>
> ![Respons Postman Profile (user/profile.php) dengan Bearer token](../assets/screenshots/A08_04_postman_profile.png)
>
> *Ambil screenshot: Respons Postman Profile (user/profile.php) dengan Bearer token. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A08_04_postman_profile.png`.*

4. **Logout**
   - `POST http://localhost/api-android/user/logout.php`
   - Header: `Authorization: Bearer <token>`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A08_05_postman_logout.png`
>
> ![Respons Postman Logout (user/logout.php) berhasil](../assets/screenshots/A08_05_postman_logout.png)
>
> *Ambil screenshot: Respons Postman Logout (user/logout.php) berhasil. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A08_05_postman_logout.png`.*


Jika keempat endpoint merespon sesuai tabel di atas, backend autentikasi siap digunakan.

---

## Lanjutan
Lanjutkan ke **[Aktivitas 9: Setup Proyek Android SiLapor & Koneksi API Autentikasi](Aktivitas_09_Android_Setup_Koneksi_API_Autentikasi_SiLapor.md)** untuk membuat project Android SiLapor dan menyiapkan koneksi Retrofit. Setelah itu lanjut ke **Aktivitas 10** untuk implementasi UI/sesi autentikasi.

---

### Troubleshooting (Sisi Server)
* **Koneksi database gagal:** Pastikan MySQL aktif dan nilai `$host/$user/$pass/$db` di `koneksi.php` sesuai.
* **Error 404 saat akses endpoint:** Pastikan folder bernama tepat `api-android` di dalam `htdocs` dan URL menggunakan `http://localhost/api-android/...`.
* **Header `Authorization` hilang di Apache:** Tambahkan file `.htaccess` di folder `api-android`:

```apache
RewriteEngine On
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```