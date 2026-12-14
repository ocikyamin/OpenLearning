# SiLapor API Spec

Dokumentasi kontrak REST API untuk aplikasi **SiLapor** (praktikum pemrograman mobile).

- **Backend:** PHP Native + MySQL (`db_aplikasi`)
- **Format:** JSON (`Content-Type: application/json`)
- **Base path:** `/api-android`

## Base URL

| Environment | URL |
|---|---|
| Lokal (XAMPP) | `http://localhost/api-android` |
| Android Emulator (host localhost) | `http://10.0.2.2/api-android` |
| HP fisik (satu Wi-Fi) | `http://<IP-LAPTOP>/api-android` |

## Autentikasi

Endpoint grup **Laporan** dan sebagian endpoint **Auth** membutuhkan token.

- Ambil token dari response `POST /user/login.php` (field `token`).
- Kirim pada header:

```http
Authorization: Bearer <token>
```

Jika token kosong/tidak valid/kadaluarsa, API mengembalikan `401` dengan pesan error.

## Format Respons Umum

Respons sukses/gagal umumnya berbentuk:

```json
{
  "status": true,
  "message": "..."
}
```

Respons dengan data:

```json
{
  "status": true,
  "message": "...",
  "data": { }
}
```

Respons error:

```json
{
  "status": false,
  "message": "Terjadi kesalahan"
}
```

## Skema Data

### User

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | integer | ID user |
| `nama` | string | Nama user |
| `email` | string (email) | Email user |

### Laporan

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | integer | ID laporan |
| `user_id` | integer | Pemilik laporan |
| `judul` | string | Judul laporan |
| `isi` | string | Isi laporan |
| `tanggal` | string (`YYYY-MM-DD`) | Tanggal laporan |

## Endpoint

### Auth

#### 1. Register User
- **Method:** `POST`
- **Path:** `/user/register.php`
- **Auth:** tidak

**Request body**
```json
{
  "nama": "Budi",
  "email": "budi@mail.com",
  "password": "123456"
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|:---:|---|
| `nama` | string | ya | Nama |
| `email` | string (email) | ya | Email unik |
| `password` | string | ya | Password |

**Respons**
- `200` Registrasi berhasil
```json
{
  "status": true,
  "message": "Registrasi berhasil, silakan login"
}
```
- `400` Input tidak valid
- `409` Email sudah terdaftar
```json
{
  "status": false,
  "message": "Email sudah terdaftar"
}
```
- `500` Kesalahan server

---

#### 2. Login
- **Method:** `POST`
- **Path:** `/user/login.php`
- **Auth:** tidak

**Request body**
```json
{
  "email": "budi@mail.com",
  "password": "123456"
}
```

| Field | Tipe | Wajib |
|---|---|:---:|
| `email` | string (email) | ya |
| `password` | string | ya |

**Respons**
- `200` Login berhasil
```json
{
  "status": true,
  "message": "Login berhasil",
  "token": "1a2b3c4d5e6f..."
}
```
- `400` Input tidak valid
- `401` Password salah
```json
{
  "status": false,
  "message": "Password salah",
  "token": null
}
```
- `404` Email tidak ditemukan
```json
{
  "status": false,
  "message": "Email tidak ditemukan",
  "token": null
}
```

---

#### 3. Profil User
- **Method:** `GET`
- **Path:** `/user/profile.php`
- **Auth:** Bearer token

**Header**
```http
Authorization: Bearer <token>
```

**Respons**
- `200` Profil ditemukan
```json
{
  "status": true,
  "data": {
    "id": 1,
    "nama": "Budi",
    "email": "budi@mail.com"
  }
}
```
- `401` Token tidak valid / tidak ada

---

#### 4. Logout
- **Method:** `POST`
- **Path:** `/user/logout.php`
- **Auth:** Bearer token

**Header**
```http
Authorization: Bearer <token>
```

**Respons**
- `200` Logout berhasil
```json
{
  "status": true,
  "message": "Berhasil logout"
}
```

### Laporan (wajib Bearer token)

> Semua endpoint laporan hanya memproses/mengembalikan data milik user pemilik token.

#### 5. Buat Laporan
- **Method:** `POST`
- **Path:** `/laporan/create.php`
- **Auth:** Bearer token

**Request body**
```json
{
  "judul": "Laporan Praktikum 1",
  "isi": "Hari ini berhasil membuat API laporan.",
  "tanggal": "2026-04-01"
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|:---:|---|
| `judul` | string | ya | Judul laporan |
| `isi` | string | ya | Isi laporan |
| `tanggal` | string (`YYYY-MM-DD`) | tidak | Opsional; jika kosong server mengisi tanggal hari ini |

**Respons**
- `201` Laporan berhasil dibuat
```json
{
  "status": true,
  "message": "Laporan berhasil dibuat",
  "data": {
    "id": 1,
    "user_id": 1,
    "judul": "Laporan Praktikum 1",
    "isi": "Hari ini berhasil membuat API laporan.",
    "tanggal": "2026-04-01"
  }
}
```
- `400` Input tidak valid
- `401` Token tidak valid
- `500` Gagal membuat laporan

---

#### 6. Daftar Laporan
- **Method:** `GET`
- **Path:** `/laporan/list.php`
- **Auth:** Bearer token

**Respons**
- `200` Daftar laporan
```json
{
  "status": true,
  "message": "Data laporan berhasil diambil",
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "judul": "Laporan Praktikum 1",
      "isi": "Hari ini berhasil membuat API laporan.",
      "tanggal": "2026-04-01"
    }
  ]
}
```
- `401` Token tidak valid

---

#### 7. Detail Laporan
- **Method:** `GET`
- **Path:** `/laporan/detail.php?id={id}`
- **Auth:** Bearer token

**Query parameter**

| Param | Tipe | Wajib | Keterangan |
|---|---|:---:|---|
| `id` | integer | ya | ID laporan milik user login |

**Respons**
- `200` Detail laporan
```json
{
  "status": true,
  "message": "Detail laporan berhasil diambil",
  "data": {
    "id": 1,
    "user_id": 1,
    "judul": "Laporan Praktikum 1",
    "isi": "Hari ini berhasil membuat API laporan.",
    "tanggal": "2026-04-01"
  }
}
```
- `400` ID tidak valid
- `401` Token tidak valid
- `404` Laporan tidak ditemukan

---

#### 8. Ubah Laporan
- **Method:** `POST`
- **Path:** `/laporan/update.php`
- **Auth:** Bearer token

**Request body**
```json
{
  "id": 1,
  "judul": "Laporan Praktikum 1 (Revisi)",
  "isi": "Isi laporan diperbarui.",
  "tanggal": "2026-04-02"
}
```

| Field | Tipe | Wajib |
|---|---|:---:|
| `id` | integer | ya |
| `judul` | string | ya |
| `isi` | string | ya |
| `tanggal` | string (`YYYY-MM-DD`) | ya |

**Respons**
- `200` Laporan diperbarui
```json
{
  "status": true,
  "message": "Laporan berhasil diperbarui"
}
```
- `400` Input tidak valid
- `401` Token tidak valid
- `404` Laporan tidak ditemukan
- `500` Gagal memperbarui laporan

---

#### 9. Hapus Laporan
- **Method:** `POST`
- **Path:** `/laporan/delete.php`
- **Auth:** Bearer token

**Request body**
```json
{
  "id": 1
}
```

| Field | Tipe | Wajib |
|---|---|:---:|
| `id` | integer | ya |

**Respons**
- `200` Laporan dihapus
```json
{
  "status": true,
  "message": "Laporan berhasil dihapus"
}
```
- `400` ID tidak valid
- `401` Token tidak valid
- `404` Laporan tidak ditemukan

## Catatan
- `user_id` laporan diambil dari token (bukan dari input client) untuk mencegah akses data lintas user.
- Detail perilaku endpoint mengikuti implementasi pada Aktivitas 8 & 11.
