# Aktivitas 7 - Backend REST API Autentikasi dengan PHP & MySQL

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Backend REST API Autentikasi dengan PHP & MySQL |
| **Sub-CPMK** | Sub-CPMK 6 (kode 3.5): Membangun REST API untuk autentikasi, termasuk tabel basis data, endpoint register/login/profil/logout, token sederhana, serta pengujian endpoint. |
| **Proyek wajib** | `api-android` (backend SiLapor) |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Merancang database MySQL untuk menyimpan data pengguna.
2. Membangun REST API sederhana menggunakan PHP Native untuk fitur register, login, profil, dan logout.
3. Mengamankan password dengan `password_hash()` dan mengelola sesi berbasis token.
4. Menguji endpoint autentikasi untuk skenario sukses dan gagal.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 1-6 telah selesai sebagai dasar pemrograman Android/Kotlin.
- Dasar PHP (variabel, array, fungsi, request/response) dan dasar MySQL (membuat database/tabel, query SQL) sudah dipahami.
- Dasar penggunaan XAMPP (menjalankan Apache & MySQL, akses `htdocs` dan phpMyAdmin) serta konsep HTTP/JSON sudah dipahami.
- XAMPP terinstal; Apache dan MySQL dapat dijalankan.
- Browser dapat membuka `http://localhost/phpmyadmin`.
- Editor kode (misalnya VS Code) dan folder kerja `C:\xampp\htdocs\` dapat diakses.
- Postman (opsional) untuk pengujian endpoint.

---

## A. Konsep: REST API Autentikasi dan Token

Aktivitas ini menyiapkan sisi backend yang akan dipanggil aplikasi Android pada Aktivitas 8 dan 9. Aplikasi Android mengirim request HTTP berformat JSON ke endpoint PHP, lalu PHP membaca/menulis data ke MySQL dan mengembalikan respons JSON.

```text
[Android App]  --HTTP/JSON-->  [PHP API (api-android)]  --SQL-->  [MySQL (db_aplikasi)]
                                      |
                    user/register.php / user/login.php / user/profile.php / user/logout.php
```

1. **Endpoint autentikasi** menangani pendaftaran, login, pengambilan profil, dan logout melalui URL yang terpisah.
2. **Password hash** menyimpan password dalam bentuk hasil `password_hash()`, bukan teks asli.
3. **Token Bearer** adalah nilai acak yang dibuat saat login, dikirim pada header `Authorization`, lalu diperiksa pada endpoint terproteksi.
4. **Respons JSON** memakai format `status`, `message`, dan `data/token` agar mudah dibaca klien Android.

---

## B. Praktikum: Membangun Backend REST API Autentikasi

Sebelum membuat aplikasi Android, siapkan server lokal yang menyimpan data pengguna dan memvalidasi proses autentikasi.

Sebelum membuat aplikasi Android, kita perlu menyiapkan server lokal yang bertugas menyimpan data pengguna dan memvalidasi proses autentikasi.

#### Langkah 7.1.1 Membuat database dan tabel MySQL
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

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_07/A07_01_phpmyadmin_tabel_users.png`
>
> ![phpMyAdmin menampilkan database db_aplikasi dan struktur tabel users](assets/gambar/Aktivitas_07/A07_01_phpmyadmin_tabel_users.png)
>
> *Ambil screenshot: phpMyAdmin menampilkan database db_aplikasi dan struktur tabel users. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_07/A07_01_phpmyadmin_tabel_users.png`.*

> 📎 **Aset:** SQL schema tersedia di [`assets/db_aplikasi.sql`](../assets/db_aplikasi.sql). Koleksi Postman: [`assets/SiLapor_API.postman_collection.json`](../assets/SiLapor_API.postman_collection.json) (folder *Auth (Aktivitas 7)*).


#### Langkah 7.1.2 Menyiapkan folder proyek API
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

> **Catatan:** Folder `user/` digunakan untuk endpoint autentikasi. Folder `laporan/` akan ditambahkan pada Aktivitas 10. File `koneksi.php` diletakkan di root `api-android/` agar bisa dipakai semua endpoint.

#### Langkah 7.1.3 Membuat file koneksi (`koneksi.php`)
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

#### Langkah 7.1.4 Membuat endpoint register (`user/register.php`)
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

#### Langkah 7.1.5 Membuat endpoint login (`user/login.php`)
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

#### Langkah 7.1.6 Membuat endpoint profil (`user/profile.php`)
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

#### Langkah 7.1.7 Membuat endpoint logout (`user/logout.php`)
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

#### Langkah 7.1.8 Mengecek struktur folder API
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

### 7.2 Ringkasan endpoint API

| Endpoint | Method | Header | Body (JSON) | Respon Sukses (contoh) |
|---|---|---|---|---|
| `/api-android/user/register.php` | POST | `Content-Type: application/json` | `{"nama","email","password"}` | `{"status":true,"message":"Registrasi berhasil, silakan login"}` |
| `/api-android/user/login.php` | POST | `Content-Type: application/json` | `{"email","password"}` | `{"status":true,"message":"Login berhasil","token":"..."}` |
| `/api-android/user/profile.php` | GET | `Authorization: Bearer <token>` | - | `{"status":true,"data":{"id":1,"nama":"...","email":"..."}}` |
| `/api-android/user/logout.php` | POST | `Authorization: Bearer <token>` | - | `{"status":true,"message":"Berhasil logout"}` |

> **Catatan:** Seluruh respon dikembalikan dalam format JSON (`Content-Type: application/json`).

---

### 7.3 Pengujian endpoint autentikasi

Pastikan Apache & MySQL di XAMPP aktif, lalu uji secara berurutan:

1. **Register**
   - `POST http://localhost/api-android/user/register.php`
   - Body (raw JSON): `{"nama":"Budi","email":"budi@mail.com","password":"123456"}`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_07/A07_02_postman_register.png`
>
> ![Respons Postman Register (user/register.php) berhasil](assets/gambar/Aktivitas_07/A07_02_postman_register.png)
>
> *Ambil screenshot: Respons Postman Register (user/register.php) berhasil. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_07/A07_02_postman_register.png`.*

2. **Login**
   - `POST http://localhost/api-android/user/login.php`
   - Body: `{"email":"budi@mail.com","password":"123456"}`
   - Salin nilai `token` dari respon.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_07/A07_03_postman_login_token.png`
>
> ![Respons Postman Login (user/login.php) menampilkan token](assets/gambar/Aktivitas_07/A07_03_postman_login_token.png)
>
> *Ambil screenshot: Respons Postman Login (user/login.php) menampilkan token. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_07/A07_03_postman_login_token.png`.*

3. **Profile**
   - `GET http://localhost/api-android/user/profile.php`
   - Header: `Authorization: Bearer <token>`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_07/A07_04_postman_profile.png`
>
> ![Respons Postman Profile (user/profile.php) dengan Bearer token](assets/gambar/Aktivitas_07/A07_04_postman_profile.png)
>
> *Ambil screenshot: Respons Postman Profile (user/profile.php) dengan Bearer token. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_07/A07_04_postman_profile.png`.*

4. **Logout**
   - `POST http://localhost/api-android/user/logout.php`
   - Header: `Authorization: Bearer <token>`

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_07/A07_05_postman_logout.png`
>
> ![Respons Postman Logout (user/logout.php) berhasil](assets/gambar/Aktivitas_07/A07_05_postman_logout.png)
>
> *Ambil screenshot: Respons Postman Logout (user/logout.php) berhasil. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_07/A07_05_postman_logout.png`.*


Jika keempat endpoint merespon sesuai tabel di atas, backend autentikasi siap digunakan.

---

### Lanjutan
Lanjutkan ke **[Aktivitas 8: Setup Proyek Android SiLapor & Koneksi API Autentikasi](Aktivitas_08_Android_Setup_Koneksi_API_Autentikasi_SiLapor.md)** untuk membuat project Android SiLapor dan menyiapkan koneksi Retrofit. Setelah itu lanjut ke **Aktivitas 9** untuk implementasi UI/sesi autentikasi.

---

### Troubleshooting
* **Koneksi database gagal:** Pastikan MySQL aktif dan nilai `$host/$user/$pass/$db` di `koneksi.php` sesuai.
* **Error 404 saat akses endpoint:** Pastikan folder bernama tepat `api-android` di dalam `htdocs` dan URL menggunakan `http://localhost/api-android/...`.
* **Header `Authorization` hilang di Apache:** Tambahkan file `.htaccess` di folder `api-android`:

```apache
RewriteEngine On
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```