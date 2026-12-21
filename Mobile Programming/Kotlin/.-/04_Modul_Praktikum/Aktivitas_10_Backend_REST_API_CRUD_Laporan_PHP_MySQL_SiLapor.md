# Aktivitas 10 - Backend REST API CRUD Laporan dengan PHP & MySQL

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Backend REST API CRUD Laporan dengan PHP & MySQL |
| **Sub-CPMK** | Sub-CPMK 8 (kode 4.2): Membangun REST API CRUD data yang diproteksi token untuk kebutuhan aplikasi Android. |
| **Proyek wajib** | `api-android` (backend SiLapor) |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Membuat tabel `laporan` yang berelasi dengan tabel `users` pada database MySQL.
2. Membangun REST API CRUD (Create, Read, Update, Delete) untuk data laporan menggunakan PHP Native.
3. Melindungi endpoint laporan dengan token autentikasi (`Authorization: Bearer <token>`) sehingga setiap *user* hanya dapat mengakses laporannya sendiri.
4. Menguji endpoint CRUD untuk skenario sukses dan gagal.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 7 (`Aktivitas_07_Backend_REST_API_Autentikasi_PHP_MySQL_SiLapor.md`) selesai.
- Database `db_aplikasi` dan tabel `users` sudah tersedia.
- Folder `C:\xampp\htdocs\api-android\` sudah berisi `koneksi.php` dan endpoint `user/` dari Aktivitas 7.
- XAMPP (Apache & MySQL) aktif.
- Editor kode dan alat uji API (Postman/cURL).

---

## A. Konsep: CRUD Laporan Berbasis Token

Aktivitas ini melanjutkan backend autentikasi. Tabel `users` dipakai untuk autentikasi, sedangkan tabel `laporan` menyimpan data laporan milik tiap *user*.

```text
[Android App / Postman]
        │  (Authorization: Bearer <token>)
        ▼
[PHP API (api-android)] ──SQL──► [MySQL db_aplikasi]
        │                               │
        ├── koneksi.php                 ├── users (autentikasi)
        ├── auth.php (cek token)        └── laporan (CRUD, milik user)
        ├── user/...
        └── laporan/
            ├── create.php
            ├── list.php
            ├── detail.php
            ├── update.php
            └── delete.php
```

**Relasi tabel:**
* Satu `users` dapat memiliki banyak `laporan` (one-to-many).
* Kolom `laporan.user_id` merujuk ke `users.id`.

---

## B. Praktikum: Membangun REST API CRUD Laporan

### 10.1 Membuat tabel `laporan`

#### Langkah 10.1.1 Membuat tabel laporan
1. Buka browser dan akses: `http://localhost/phpmyadmin`
2. Pilih database **`db_aplikasi`**.
3. Klik tab **SQL**, salin dan jalankan perintah berikut:

```sql
CREATE TABLE laporan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    isi TEXT NOT NULL,
    tanggal DATE NOT NULL,
    CONSTRAINT fk_laporan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_01_phpmyadmin_tabel_laporan.png`
>
> ![phpMyAdmin menampilkan tabel laporan dan relasi user_id](assets/gambar/Aktivitas_10/A10_01_phpmyadmin_tabel_laporan.png)
>
> *Ambil screenshot: phpMyAdmin menampilkan tabel laporan dan relasi user_id. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_01_phpmyadmin_tabel_laporan.png`.*

> 📎 **Aset:** SQL schema gabungan tersedia di [`assets/db_aplikasi.sql`](../assets/db_aplikasi.sql).


**Keterangan field:**

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | INT (AUTO_INCREMENT) | Primary key, ID unik laporan |
| `user_id` | INT | Foreign key ke `users.id` (pemilik laporan) |
| `judul` | VARCHAR(200) | Judul laporan |
| `isi` | TEXT | Isi/detail laporan |
| `tanggal` | DATE | Tanggal laporan (format `YYYY-MM-DD`) |

> **Catatan:** `ON DELETE CASCADE` membuat data laporan milik user ikut terhapus otomatis jika data user dihapus.

---

### 10.2 Kontrak endpoint API laporan

Semua endpoint laporan **wajib** menyertakan header `Authorization: Bearer <token>` yang didapat dari proses login.

| Fungsi | Method | Endpoint | Body / Parameter | Keterangan |
|---|---|---|---|---|
| Buat laporan | POST | `/api-android/laporan/create.php` | `judul`, `isi`, `tanggal` (opsional) | `user_id` diambil dari token, `tanggal` default hari ini |
| List laporan | GET | `/api-android/laporan/list.php` | - | Hanya menampilkan laporan milik user login |
| Detail laporan | GET | `/api-android/laporan/detail.php?id={id}` | Query `id` | Hanya laporan milik user login |
| Ubah laporan | POST | `/api-android/laporan/update.php` | `id`, `judul`, `isi`, `tanggal` | Hanya pemilik yang bisa mengubah |
| Hapus laporan | POST | `/api-android/laporan/delete.php` | `id` | Hanya pemilik yang bisa menghapus |

**Format respon umum:**
```json
{
  "status": true,
  "message": "Pesan hasil operasi",
  "data": { }
}
```

---

### 10.3 Membuat file API PHP

Semua file berikut dibuat di dalam folder **`C:\xampp\htdocs\api-android\`**. Buat folder `laporan` terlebih dahulu.

Struktur target akhir backend:

```text
C:\xampp\htdocs\api-android\
├── koneksi.php
├── auth.php
├── user\
│   ├── register.php
│   ├── login.php
│   ├── profile.php
│   └── logout.php
└── laporan\
    ├── create.php
    ├── list.php
    ├── detail.php
    ├── update.php
    └── delete.php
```

#### Langkah 10.3.1 Membuat helper autentikasi token (`auth.php`)
Buat file `auth.php` di root `api-android` (sejajar dengan `koneksi.php`).
File ini dipakai oleh semua endpoint laporan untuk memvalidasi token dan mengambil data user yang sedang login. Dengan helper ini, kode pengecekan token tidak perlu ditulis ulang di setiap file.

```php
<?php
require_once __DIR__ . '/koneksi.php';

function ambilUserDariToken($conn)
{
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    $token = '';
    if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        $token = $matches[1];
    }

    if (empty($token)) {
        http_response_code(401);
        echo json_encode(["status" => false, "message" => "Token tidak ditemukan"]);
        exit;
    }

    $stmt = $conn->prepare("SELECT id, nama, email FROM users WHERE token = ?");
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user) {
        http_response_code(401);
        echo json_encode(["status" => false, "message" => "Token tidak valid"]);
        exit;
    }

    return $user;
}
?>
```


#### Langkah 10.3.2 Membuat endpoint tambah laporan (`laporan/create.php`)
Endpoint ini menerima `judul`, `isi`, dan `tanggal` (opsional). Nilai `user_id` **tidak** diambil dari input klien, melainkan dari token user yang sedang login agar aman.

```php
<?php
require_once __DIR__ . '/../auth.php';

$user = ambilUserDariToken($conn);

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$judul   = trim($data['judul'] ?? '');
$isi     = trim($data['isi'] ?? '');
$tanggal = trim($data['tanggal'] ?? date('Y-m-d'));

if (empty($judul) || empty($isi)) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "Judul dan isi wajib diisi"]);
    exit;
}

$cekTanggal = DateTime::createFromFormat('Y-m-d', $tanggal);
if (!$cekTanggal || $cekTanggal->format('Y-m-d') !== $tanggal) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "Format tanggal harus YYYY-MM-DD"]);
    exit;
}

$userId = (int) $user['id'];
$stmt = $conn->prepare("INSERT INTO laporan (user_id, judul, isi, tanggal) VALUES (?, ?, ?, ?)");
$stmt->bind_param("isss", $userId, $judul, $isi, $tanggal);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode([
        "status" => true,
        "message" => "Laporan berhasil dibuat",
        "data" => [
            "id" => $conn->insert_id,
            "user_id" => $userId,
            "judul" => $judul,
            "isi" => $isi,
            "tanggal" => $tanggal
        ]
    ]);
} else {
    http_response_code(500);
    echo json_encode(["status" => false, "message" => "Gagal membuat laporan"]);
}
?>
```

#### Langkah 10.3.3 Membuat endpoint daftar laporan (`laporan/list.php`)
Endpoint ini mengambil seluruh laporan milik user yang sedang login.

```php
<?php
require_once __DIR__ . '/../auth.php';

$user = ambilUserDariToken($conn);
$userId = (int) $user['id'];

$stmt = $conn->prepare("SELECT id, user_id, judul, isi, tanggal FROM laporan WHERE user_id = ? ORDER BY tanggal DESC, id DESC");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$laporan = [];
while ($row = $result->fetch_assoc()) {
    $laporan[] = [
        "id" => (int) $row['id'],
        "user_id" => (int) $row['user_id'],
        "judul" => $row['judul'],
        "isi" => $row['isi'],
        "tanggal" => $row['tanggal']
    ];
}

echo json_encode([
    "status" => true,
    "message" => "Data laporan berhasil diambil",
    "data" => $laporan
]);
?>
```

#### Langkah 10.3.4 Membuat endpoint detail laporan (`laporan/detail.php`)
Endpoint ini mengambil satu laporan berdasarkan `id`. Query dibatasi dengan `user_id` agar user tidak bisa melihat laporan milik orang lain.

```php
<?php
require_once __DIR__ . '/../auth.php';

$user = ambilUserDariToken($conn);
$userId = (int) $user['id'];
$id = intval($_GET['id'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "ID laporan tidak valid"]);
    exit;
}

$stmt = $conn->prepare("SELECT id, user_id, judul, isi, tanggal FROM laporan WHERE id = ? AND user_id = ?");
$stmt->bind_param("ii", $id, $userId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if (!$row) {
    http_response_code(404);
    echo json_encode(["status" => false, "message" => "Laporan tidak ditemukan"]);
    exit;
}

echo json_encode([
    "status" => true,
    "message" => "Detail laporan ditemukan",
    "data" => [
        "id" => (int) $row['id'],
        "user_id" => (int) $row['user_id'],
        "judul" => $row['judul'],
        "isi" => $row['isi'],
        "tanggal" => $row['tanggal']
    ]
]);
?>
```

#### Langkah 10.3.5 Membuat endpoint ubah laporan (`laporan/update.php`)
Endpoint ini memperbarui laporan berdasarkan `id`. Hanya pemilik laporan (sesuai token) yang boleh mengubah data.

```php
<?php
require_once __DIR__ . '/../auth.php';

$user = ambilUserDariToken($conn);
$userId = (int) $user['id'];

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$id      = intval($data['id'] ?? 0);
$judul   = trim($data['judul'] ?? '');
$isi     = trim($data['isi'] ?? '');
$tanggal = trim($data['tanggal'] ?? '');

if ($id <= 0 || empty($judul) || empty($isi) || empty($tanggal)) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "ID, judul, isi, dan tanggal wajib diisi"]);
    exit;
}

$cekTanggal = DateTime::createFromFormat('Y-m-d', $tanggal);
if (!$cekTanggal || $cekTanggal->format('Y-m-d') !== $tanggal) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "Format tanggal harus YYYY-MM-DD"]);
    exit;
}

// Pastikan laporan milik user yang login
$cek = $conn->prepare("SELECT id FROM laporan WHERE id = ? AND user_id = ?");
$cek->bind_param("ii", $id, $userId);
$cek->execute();
if ($cek->get_result()->num_rows === 0) {
    http_response_code(404);
    echo json_encode(["status" => false, "message" => "Laporan tidak ditemukan"]);
    exit;
}

$stmt = $conn->prepare("UPDATE laporan SET judul = ?, isi = ?, tanggal = ? WHERE id = ? AND user_id = ?");
$stmt->bind_param("sssii", $judul, $isi, $tanggal, $id, $userId);

if ($stmt->execute()) {
    echo json_encode(["status" => true, "message" => "Laporan berhasil diperbarui"]);
} else {
    http_response_code(500);
    echo json_encode(["status" => false, "message" => "Gagal memperbarui laporan"]);
}
?>
```

#### Langkah 10.3.6 Membuat endpoint hapus laporan (`laporan/delete.php`)
Endpoint ini menghapus laporan berdasarkan `id`. Penghapusan dibatasi dengan `user_id` agar user tidak bisa menghapus laporan milik orang lain.

```php
<?php
require_once __DIR__ . '/../auth.php';

$user = ambilUserDariToken($conn);
$userId = (int) $user['id'];

$json = file_get_contents('php://input');
$data = json_decode($json, true);

$id = intval($data['id'] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["status" => false, "message" => "ID laporan tidak valid"]);
    exit;
}

$stmt = $conn->prepare("DELETE FROM laporan WHERE id = ? AND user_id = ?");
$stmt->bind_param("ii", $id, $userId);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(["status" => true, "message" => "Laporan berhasil dihapus"]);
} else {
    http_response_code(404);
    echo json_encode(["status" => false, "message" => "Laporan tidak ditemukan"]);
}
?>
```

---

### 10.4 Pengujian API (Postman/cURL)

Lakukan pengujian berurutan karena endpoint laporan membutuhkan token dari hasil login.

#### Langkah 10.4.1 Mengambil token login
1. **Login**
   - Method: `POST`
   - URL: `http://localhost/api-android/user/login.php`
   - Body (raw JSON):
     ```json
     {
       "email": "budi@mail.com",
       "password": "123456"
     }
     ```
   - Salin nilai `token` dari respon.

> Untuk semua request di bawah, tambahkan header: `Authorization: Bearer <token>`

#### Langkah 10.4.2 Menguji create laporan
- Method: `POST`
- URL: `http://localhost/api-android/laporan/create.php`
- Body (raw JSON):
  ```json
  {
    "judul": "Laporan Praktikum 1",
    "isi": "Hari ini berhasil membuat API laporan.",
    "tanggal": "2026-04-01"
  }
  ```

- Jika `tanggal` tidak dikirim, server akan mengisi otomatis dengan tanggal hari ini.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_02_postman_create_laporan.png`
>
> ![Respons Postman create laporan (laporan/create.php) berhasil](assets/gambar/Aktivitas_10/A10_02_postman_create_laporan.png)
>
> *Ambil screenshot: Respons Postman create laporan (laporan/create.php) berhasil. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_02_postman_create_laporan.png`.*

> 📎 **Aset:** Koleksi Postman [`assets/SiLapor_API.postman_collection.json`](../assets/SiLapor_API.postman_collection.json) (folder *Laporan (Aktivitas 10)*), env [`assets/SiLapor_Local.postman_environment.json`](../assets/SiLapor_Local.postman_environment.json).


#### Langkah 10.4.3 Menguji list laporan
- Method: `GET`
- URL: `http://localhost/api-android/laporan/list.php`
- Body: (kosong)

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_03_postman_list_laporan.png`
>
> ![Respons Postman list laporan (laporan/list.php)](assets/gambar/Aktivitas_10/A10_03_postman_list_laporan.png)
>
> *Ambil screenshot: Respons Postman list laporan (laporan/list.php). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_03_postman_list_laporan.png`.*


#### Langkah 10.4.4 Menguji detail laporan
- Method: `GET`
- URL: `http://localhost/api-android/laporan/detail.php?id=1`
- Ganti `id=1` dengan ID laporan yang ada.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_04_postman_detail_laporan.png`
>
> ![Respons Postman detail laporan (laporan/detail.php)](assets/gambar/Aktivitas_10/A10_04_postman_detail_laporan.png)
>
> *Ambil screenshot: Respons Postman detail laporan (laporan/detail.php). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_04_postman_detail_laporan.png`.*


#### Langkah 10.4.5 Menguji update laporan
- Method: `POST`
- URL: `http://localhost/api-android/laporan/update.php`
- Body (raw JSON):
  ```json
  {
    "id": 1,
    "judul": "Laporan Praktikum 1 (Revisi)",
    "isi": "Isi laporan diperbarui.",
    "tanggal": "2026-04-02"
  }
  ```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_05_postman_update_laporan.png`
>
> ![Respons Postman update laporan (laporan/update.php)](assets/gambar/Aktivitas_10/A10_05_postman_update_laporan.png)
>
> *Ambil screenshot: Respons Postman update laporan (laporan/update.php). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_05_postman_update_laporan.png`.*



#### Langkah 10.4.6 Menguji delete laporan
- Method: `POST`
- URL: `http://localhost/api-android/laporan/delete.php`
- Body (raw JSON):
  ```json
  {
    "id": 1
  }
  ```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_10/A10_06_postman_delete_laporan.png`
>
> ![Respons Postman delete laporan (laporan/delete.php)](assets/gambar/Aktivitas_10/A10_06_postman_delete_laporan.png)
>
> *Ambil screenshot: Respons Postman delete laporan (laporan/delete.php). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_10/A10_06_postman_delete_laporan.png`.*


#### Langkah 10.4.7 Checklist pengujian

| **No** | **Skenario Pengujian** | **Langkah Pengujian** | **Hasil yang Diharapkan** | **Status (✓)** |
|---|---|---|---|---|
| 1 | **Create laporan valid** | POST `laporan/create.php` dengan token valid dan body lengkap. | Respon `status: true`, data laporan tersimpan di tabel `laporan`. |  |
| 2 | **Create tanpa token** | POST `laporan/create.php` tanpa header Authorization. | Respon `401` dengan pesan token tidak ditemukan. |  |
| 3 | **List laporan** | GET `laporan/list.php` dengan token valid. | Respon `status: true` dan `data` berisi daftar laporan milik user login. |  |
| 4 | **Detail laporan** | GET `laporan/detail.php?id=...` dengan token valid. | Respon `status: true` dan `data` berisi 1 laporan. |  |
| 5 | **Detail id bukan milik user** | GET `laporan/detail.php?id=...` milik user lain. | Respon `404` laporan tidak ditemukan. |  |
| 6 | **Update laporan** | POST `laporan/update.php` dengan token valid dan data lengkap. | Respon `status: true`, data di database berubah. |  |
| 7 | **Delete laporan** | POST `laporan/delete.php` dengan token valid dan id milik sendiri. | Respon `status: true`, data terhapus dari tabel `laporan`. |  |
| 8 | **Validasi input kosong** | POST create/update dengan `judul` kosong. | Respon `400` dengan pesan validasi. |  |

---

### Troubleshooting
* **Respon `401 Token tidak ditemukan`:** Pastikan header `Authorization: Bearer <token>` dikirim dan token berasal dari login yang masih aktif.
* **Header `Authorization` hilang di Apache:** Tambahkan file `.htaccess` di folder `api-android`:
  ```apache
  RewriteEngine On
  RewriteCond %{HTTP:Authorization} ^(.*)
  RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
  ```
* **Error foreign key saat insert laporan:** Pastikan `user_id` (dari token) ada di tabel `users`. Gunakan token hasil login user yang valid.
* **Format tanggal ditolak:** Kirim tanggal dengan format `YYYY-MM-DD`, contoh `2026-04-01`.
* **Data laporan user lain tidak muncul / tidak bisa diubah:** Ini perilaku yang benar. Endpoint membatasi akses dengan `WHERE id = ? AND user_id = ?`.

---

### Lanjutan
Setelah API laporan ini berjalan dan lolos uji, lanjutkan ke **[Aktivitas 11: Setup Fitur Laporan Android SiLapor (Model, Endpoint, & Daftar Laporan)](Aktivitas_11_Android_Setup_Daftar_Laporan_SiLapor.md)** untuk menghubungkan endpoint laporan ini ke aplikasi Android SiLapor.