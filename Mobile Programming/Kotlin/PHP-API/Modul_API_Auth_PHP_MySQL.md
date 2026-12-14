# MODUL PRAKTIKUM PEMROGRAMAN MOBILE
## Pembuatan REST API Autentikasi dengan PHP & MySQL

---

### A. Tujuan Praktikum
Setelah menyelesaikan modul ini, mahasiswa diharapkan mampu:
1. Merancang database MySQL untuk menyimpan data pengguna.
2. Membuat REST API sederhana menggunakan PHP Native untuk fitur **Register**, **Login**, **Get Profile**, dan **Logout**.
3. Mengamankan password dengan `password_hash()` dan mengelola sesi berbasis token.

---

### B. Alur Kerja Sistem (Konteks)
Modul ini menyiapkan sisi **backend (server)** yang akan dipanggil oleh aplikasi Android pada modul integrasi.

```text
[Android App]  --HTTP/JSON-->  [PHP API (api_android)]  --SQL-->  [MySQL (db_aplikasi)]
                                      |
                    register.php / login.php / profile.php / logout.php
```

---

### C. Alat dan Bahan
* **XAMPP** (Apache & MySQL).
* **Text Editor** (VS Code / Sublime Text / Notepad++ untuk menulis kode PHP).
* **Browser** (untuk akses phpMyAdmin dan uji endpoint sederhana).
* *(Opsional)* **Postman** untuk pengujian endpoint.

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

### Langkah 1.2: Menyiapkan Folder Proyek API
Buka folder instalasi XAMPP di komputer Anda (umumnya di `C:\xampp\htdocs\`), lalu buat folder baru bernama **`api_android`**. Di dalam folder tersebut, buatlah **5 file PHP** berikut ini.

### Langkah 1.3: Membuat File Koneksi (`koneksi.php`)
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

### Langkah 1.4: Membuat Endpoint Register (`register.php`)
File ini menerima data pendaftaran pengguna baru, mengenkripsi password menggunakan `password_hash()`, dan menyimpannya ke database.

```php
<?php
require_once 'koneksi.php';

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

### Langkah 1.5: Membuat Endpoint Login (`login.php`)
File ini memverifikasi email dan password. Jika valid, server akan membuat **Token Unik** sebagai kunci sesi pengguna.

```php
<?php
require_once 'koneksi.php';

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

### Langkah 1.6: Membuat Endpoint Ambil Data Profil (`profile.php`)
File ini membaca header `Authorization: Bearer <token>` dari aplikasi Android untuk mengambil data profil pengguna yang sedang login.

```php
<?php
require_once 'koneksi.php';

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

### Langkah 1.7: Membuat Endpoint Logout (`logout.php`)
File ini menghapus token pengguna di database saat tombol Logout ditekan.

```php
<?php
require_once 'koneksi.php';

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

---

## BAGIAN 2: Ringkasan Endpoint API

| Endpoint | Method | Header | Body (JSON) | Respon Sukses (contoh) |
|---|---|---|---|---|
| `/api_android/register.php` | POST | `Content-Type: application/json` | `{"nama","email","password"}` | `{"status":true,"message":"Registrasi berhasil, silakan login"}` |
| `/api_android/login.php` | POST | `Content-Type: application/json` | `{"email","password"}` | `{"status":true,"message":"Login berhasil","token":"..."}` |
| `/api_android/profile.php` | GET | `Authorization: Bearer <token>` | - | `{"status":true,"data":{"id":1,"nama":"...","email":"..."}}` |
| `/api_android/logout.php` | POST | `Authorization: Bearer <token>` | - | `{"status":true,"message":"Berhasil logout"}` |

> **Catatan:** Seluruh respon dikembalikan dalam format JSON (`Content-Type: application/json`).

---

## BAGIAN 3: Pengujian Cepat API (Postman / cURL)

Pastikan Apache & MySQL di XAMPP aktif, lalu uji secara berurutan:

1. **Register**
   - `POST http://localhost/api_android/register.php`
   - Body (raw JSON): `{"nama":"Budi","email":"budi@mail.com","password":"123456"}`
2. **Login**
   - `POST http://localhost/api_android/login.php`
   - Body: `{"email":"budi@mail.com","password":"123456"}`
   - Salin nilai `token` dari respon.
3. **Profile**
   - `GET http://localhost/api_android/profile.php`
   - Header: `Authorization: Bearer <token>`
4. **Logout**
   - `POST http://localhost/api_android/logout.php`
   - Header: `Authorization: Bearer <token>`

Jika keempat endpoint merespon sesuai tabel di atas, backend siap diintegrasikan dengan Android (lihat modul **Integrasi API ke Android Studio**).

---

### Troubleshooting (Sisi Server)
* **Koneksi database gagal:** Pastikan MySQL aktif dan nilai `$host/$user/$pass/$db` di `koneksi.php` sesuai.
* **Error 404 saat akses endpoint:** Pastikan folder bernama tepat `api_android` di dalam `htdocs` dan URL menggunakan `http://localhost/api_android/...`.
* **Header `Authorization` hilang di Apache:** Tambahkan file `.htaccess` di folder `api_android`:

```apache
RewriteEngine On
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```
