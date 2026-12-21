# Aktivitas 11 - Setup Fitur Laporan Android SiLapor

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Setup Fitur Laporan Android SiLapor (Model, Endpoint, dan Daftar Laporan) |
| **Sub-CPMK** | Sub-CPMK 9 (kode 5.1): Menampilkan daftar dan detail data dari Web Service serta mengevaluasi penanganan kondisi data, koneksi gagal, dan token tidak valid. |
| **Proyek wajib** | `SiLapor` (lanjutan) |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Menambah model data dan endpoint Retrofit untuk API laporan.
2. Menampilkan daftar laporan milik *user* yang sedang login menggunakan RecyclerView.
3. Menghubungkan navigasi dari halaman profil ke halaman daftar laporan.
4. Menangani kondisi data kosong/gagal muat pada daftar laporan.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 7-9 selesai (API auth dan aplikasi Android SiLapor sudah dapat login/logout/profil).
- Aktivitas 10 selesai (API CRUD laporan berjalan di `http://localhost/api-android/laporan/`).
- Tabel `users` dan `laporan` sudah ada di database `db_aplikasi`.
- XAMPP (Apache & MySQL) aktif.
- Android Studio, emulator/perangkat, dan koneksi ke server lokal tersedia.

---

## A. Konsep: Daftar Data Laporan di Android

Aktivitas ini menyiapkan sisi Android untuk membaca data laporan dari Web Service. Form/detail/ubah/hapus dilengkapi pada Aktivitas 12.

```text
[HomeActivity / Profil]
      │
      ├── (Lihat Laporan) ──► [LaporanActivity] ──GET list──► [API laporan/list.php]
      │                              │
      │                              ├── (+ Tambah) ──► [FormLaporanActivity] (Aktivitas 12)
      │                              └── (Klik item) ──► [DetailLaporanActivity] (Aktivitas 12)
      └── (Logout) ──► [LoginActivity]
```

**Endpoint laporan yang digunakan (dari Aktivitas 10):**

| Fungsi | Method | Endpoint | Header | Body / Parameter |
|---|---|---|---|---|
| List laporan | GET | `laporan/list.php` | `Authorization: Bearer <token>` | - |
| Detail laporan | GET | `laporan/detail.php?id={id}` | `Authorization: Bearer <token>` | Query `id` |
| Tambah laporan | POST | `laporan/create.php` | `Authorization: Bearer <token>` | `judul, isi, tanggal` (opsional) |
| Ubah laporan | POST | `laporan/update.php` | `Authorization: Bearer <token>` | `id, judul, isi, tanggal` |
| Hapus laporan | POST | `laporan/delete.php` | `Authorization: Bearer <token>` | `id` |

### Struktur direktori target (Aktivitas 11)
```text
app/src/main/java/com/example/silapor/
├── network/
│   ├── ApiModels.kt          (Aktivitas 8 + update Aktivitas 11)
│   ├── ApiService.kt         (Aktivitas 8 + update Aktivitas 11)
│   └── RetrofitClient.kt     (Aktivitas 8)
├── utils/
│   └── SessionManager.kt     (Aktivitas 9)
├── ui/
│   ├── auth/                 (Aktivitas 9)
│   └── home/                 (Aktivitas 9)
├── MainActivity.kt
├── LoginActivity.kt
├── RegisterActivity.kt
├── HomeActivity.kt           (Aktivitas 9, update tombol di Aktivitas 11)
├── LaporanActivity.kt        (baru)
├── LaporanAdapter.kt         (baru)
├── FormLaporanActivity.kt    (kerangka, dilengkapi Aktivitas 12)
└── DetailLaporanActivity.kt  (kerangka, dilengkapi Aktivitas 12)
```

---

## B. Praktikum: Menyiapkan Fitur Daftar Laporan


Aktivitas 11 menambah/mengubah file berikut pada project SiLapor dari Aktivitas 9:

```text
app/src/main/java/com/example/silapor/
├── network/
│   ├── ApiModels.kt          (diubah: tambah model Laporan)
│   ├── ApiService.kt         (diubah: tambah endpoint laporan)
│   └── RetrofitClient.kt     (tetap)
├── HomeActivity.kt           (diubah: tombol Lihat Laporan)
├── LaporanActivity.kt        (baru)
└── LaporanAdapter.kt         (baru)

app/src/main/res/layout/
├── activity_home.xml         (diubah)
├── item_laporan.xml          (baru)
└── activity_laporan.xml      (baru)
```

---

### 11.1 Menambah dependensi dan model jaringan

#### Langkah 11.1.1 Menambah dependensi RecyclerView
Buka **Gradle Scripts > build.gradle.kts (Module :app)**, tambahkan dependency RecyclerView (jika belum ada), lalu klik **Sync Now**:

```kotlin
dependencies {
    // Splash Screen API Resmi Android
    implementation("androidx.core:core-splashscreen:1.2.0")

    // Retrofit & Gson Converter (Komunikasi API JSON)
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-gson:2.11.0")

    // Lifecycle & Coroutines (Proses Asynchronous)
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // RecyclerView untuk daftar laporan
    implementation("androidx.recyclerview:recyclerview:1.3.2")
}
```

#### Langkah 11.1.2 Menambah model data laporan (`network/ApiModels.kt`)
Buka file `network/ApiModels.kt` yang sudah ada, lalu **tambahkan** model laporan di bawah model yang sudah ada (jangan hapus model auth):

```kotlin
package com.example.silapor.network

// Model Register
data class RegisterRequest(val nama: String, val email: String, val password: String)
data class BasicResponse(val status: Boolean, val message: String)

// Model Login
data class LoginRequest(val email: String, val password: String)
data class LoginResponse(val status: Boolean, val message: String, val token: String?)

// Model Profile
data class UserProfileResponse(val status: Boolean, val data: UserData?)
data class UserData(val id: Int, val nama: String, val email: String)

// Model Laporan
data class LaporanRequest(
    val id: Int? = null,
    val judul: String = "",
    val isi: String = "",
    val tanggal: String? = null
)

data class LaporanResponse(
    val status: Boolean,
    val message: String,
    val data: LaporanData?
)

data class LaporanListResponse(
    val status: Boolean,
    val message: String,
    val data: List<LaporanData>?
)

data class LaporanData(
    val id: Int,
    val user_id: Int,
    val judul: String,
    val isi: String,
    val tanggal: String
)
```

#### Langkah 11.1.3 Menambah endpoint laporan (`network/ApiService.kt`)
Buka file `network/ApiService.kt`, lalu **tambahkan** import dan fungsi laporan berikut (pertahankan fungsi auth yang sudah ada):

```kotlin
package com.example.silapor.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Query

interface ApiService {
    @POST("register.php")
    suspend fun register(@Body request: RegisterRequest): Response<BasicResponse>

    @POST("login.php")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    @GET("profile.php")
    suspend fun getProfile(@Header("Authorization") token: String): Response<UserProfileResponse>

    @POST("logout.php")
    suspend fun logout(@Header("Authorization") token: String): Response<BasicResponse>

    // Endpoint Laporan
    @GET("laporan/list.php")
    suspend fun getLaporanList(@Header("Authorization") token: String): Response<LaporanListResponse>

    @GET("laporan/detail.php")
    suspend fun getLaporanDetail(
        @Header("Authorization") token: String,
        @Query("id") id: Int
    ): Response<LaporanResponse>

    @POST("laporan/create.php")
    suspend fun createLaporan(
        @Header("Authorization") token: String,
        @Body request: LaporanRequest
    ): Response<LaporanResponse>

    @POST("laporan/update.php")
    suspend fun updateLaporan(
        @Header("Authorization") token: String,
        @Body request: LaporanRequest
    ): Response<BasicResponse>

    @POST("laporan/delete.php")
    suspend fun deleteLaporan(
        @Header("Authorization") token: String,
        @Body request: LaporanRequest
    ): Response<BasicResponse>
}
```

> **Catatan:** `RetrofitClient.kt` tidak perlu diubah karena `BASE_URL` dan konfigurasi Retrofit tetap sama.

---

### 11.2 Menambah navigasi ke fitur laporan

#### Langkah 11.2.1 Mengubah halaman utama (`activity_home.xml`)
Buka file `res/layout/activity_home.xml`, lalu ganti isinya agar ada tombol menuju daftar laporan:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginBottom="12dp"
        android:text="Halaman Profil Pengguna"
        android:textSize="22sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvHasilData"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:gravity="center"
        android:text="Memuat data dari server..."
        android:textSize="16sp" />

    <Button
        android:id="@+id/btnLaporan"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="28dp"
        android:text="Lihat Laporan" />

    <Button
        android:id="@+id/btnLogout"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:backgroundTint="#D32F2F"
        android:text="Logout" />

</LinearLayout>
```

#### Langkah 11.2.2 Mengubah logika Home (`HomeActivity.kt`)
Buka file `HomeActivity.kt`, lalu ganti isinya dengan kode berikut (menambahkan aksi buka halaman laporan):

```kotlin
package com.example.silapor

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.silapor.network.RetrofitClient
import kotlinx.coroutines.launch

class HomeActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_home)

        val tvHasilData = findViewById<TextView>(R.id.tvHasilData)
        val btnLaporan = findViewById<Button>(R.id.btnLaporan)
        val btnLogout = findViewById<Button>(R.id.btnLogout)

        val sharedPref = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
        val token = sharedPref.getString("USER_TOKEN", "") ?: ""

        ambilDataProfil(token, tvHasilData)

        btnLaporan.setOnClickListener {
            startActivity(Intent(this, LaporanActivity::class.java))
        }

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_11/A11_01_home_tombol_lihat_laporan.png`
>
> ![Halaman Home/profil menampilkan tombol Lihat Laporan](assets/gambar/Aktivitas_11/A11_01_home_tombol_lihat_laporan.png)
>
> *Ambil screenshot: Halaman Home/profil menampilkan tombol Lihat Laporan. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_11/A11_01_home_tombol_lihat_laporan.png`.*


        btnLogout.setOnClickListener {
            btnLogout.isEnabled = false
            lifecycleScope.launch {
                try {
                    RetrofitClient.instance.logout("Bearer $token")
                } catch (_: Exception) {
                    // Tetap lanjutkan logout lokal meskipun koneksi terputus
                } finally {
                    sharedPref.edit().clear().apply()
                    Toast.makeText(this@HomeActivity, "Berhasil Logout", Toast.LENGTH_SHORT).show()
                    startActivity(Intent(this@HomeActivity, LoginActivity::class.java))
                    finish()
                }
            }
        }
    }

    private fun ambilDataProfil(token: String, tvHasilData: TextView) {
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.instance.getProfile("Bearer $token")
                val userData = response.body()?.data

                if (response.isSuccessful && userData != null) {
                    tvHasilData.text = "ID Pengguna: ${userData.id}\nNama: ${userData.nama}\nEmail: ${userData.email}"
                } else {
                    tvHasilData.text = "Sesi tidak valid. Silakan login ulang."
                }
            } catch (e: Exception) {
                tvHasilData.text = "Gagal mengambil data: ${e.message}"
            }
        }
    }
}
```

---

### 11.3 Membangun halaman daftar laporan

#### Langkah 11.3.1 Membuat layout item laporan (`item_laporan.xml`)
Buat file layout baru **`res/layout/item_laporan.xml`** untuk tampilan 1 baris laporan di RecyclerView:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginBottom="8dp"
    android:background="#FFFFFF"
    android:elevation="2dp"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/tvItemJudul"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Judul Laporan"
        android:textColor="#212121"
        android:textSize="16sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvItemTanggal"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="2026-04-01"
        android:textColor="#757575"
        android:textSize="13sp" />

    <TextView
        android:id="@+id/tvItemIsi"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:ellipsize="end"
        android:maxLines="2"
        android:text="Ringkasan isi laporan..."
        android:textColor="#424242"
        android:textSize="14sp" />

</LinearLayout>
```

#### Langkah 11.3.2 Membuat adapter RecyclerView (`LaporanAdapter.kt`)
Buat file Kotlin baru **`LaporanAdapter.kt`** di package `com.example.silapor`:

```kotlin
package com.example.silapor

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.silapor.network.LaporanData

class LaporanAdapter(
    private val items: MutableList<LaporanData>,
    private val onClick: (LaporanData) -> Unit
) : RecyclerView.Adapter<LaporanAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvJudul: TextView = view.findViewById(R.id.tvItemJudul)
        val tvTanggal: TextView = view.findViewById(R.id.tvItemTanggal)
        val tvIsi: TextView = view.findViewById(R.id.tvItemIsi)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_laporan, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = items[position]
        holder.tvJudul.text = item.judul
        holder.tvTanggal.text = item.tanggal
        holder.tvIsi.text = item.isi
        holder.itemView.setOnClickListener { onClick(item) }
    }

    override fun getItemCount(): Int = items.size

    fun setData(newItems: List<LaporanData>) {
        items.clear()
        items.addAll(newItems)
        notifyDataSetChanged()
    }
}
```

#### Langkah 11.3.3 Membuat layout daftar laporan (`activity_laporan.xml`)
Buat file layout baru **`res/layout/activity_laporan.xml`**:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginBottom="12dp"
        android:text="Daftar Laporan Saya"
        android:textSize="22sp"
        android:textStyle="bold" />

    <Button
        android:id="@+id/btnTambahLaporan"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="+ Tambah Laporan" />

    <TextView
        android:id="@+id/tvStatusLaporan"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:gravity="center"
        android:text="Memuat data..."
        android:visibility="gone" />

    <ProgressBar
        android:id="@+id/pbLaporan"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_gravity="center"
        android:layout_marginTop="12dp"
        android:visibility="gone" />

    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvLaporan"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="12dp"
        android:layout_weight="1" />

</LinearLayout>
```

#### Langkah 11.3.4 Membuat logika daftar laporan (`LaporanActivity.kt`)
Buat file Kotlin baru **`LaporanActivity.kt`**:

```kotlin
package com.example.silapor

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.example.silapor.network.RetrofitClient
import kotlinx.coroutines.launch

class LaporanActivity : AppCompatActivity() {

    private lateinit var adapter: LaporanAdapter
    private lateinit var tvStatus: TextView
    private lateinit var progressBar: ProgressBar

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_laporan)

        tvStatus = findViewById(R.id.tvStatusLaporan)
        progressBar = findViewById(R.id.pbLaporan)
        val btnTambah = findViewById<Button>(R.id.btnTambahLaporan)
        val rvLaporan = findViewById<RecyclerView>(R.id.rvLaporan)

        adapter = LaporanAdapter(mutableListOf()) { laporan ->
            val intent = Intent(this, DetailLaporanActivity::class.java)
            intent.putExtra("LAPORAN_ID", laporan.id)
            startActivity(intent)
        }

        rvLaporan.layoutManager = LinearLayoutManager(this)
        rvLaporan.adapter = adapter

        btnTambah.setOnClickListener {
            startActivity(Intent(this, FormLaporanActivity::class.java))
        }
    }

    override fun onResume() {
        super.onResume()
        muatLaporan()
    }

    private fun muatLaporan() {
        val token = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
            .getString("USER_TOKEN", "") ?: ""

        if (token.isEmpty()) {
            Toast.makeText(this, "Sesi tidak valid, silakan login ulang", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        progressBar.visibility = View.VISIBLE
        tvStatus.visibility = View.GONE

        lifecycleScope.launch {
            try {
                val response = RetrofitClient.instance.getLaporanList("Bearer $token")
                val body = response.body()

                if (response.isSuccessful && body != null && body.status) {
                    val data = body.data ?: emptyList()
                    adapter.setData(data)
                    if (data.isEmpty()) {
                        tvStatus.text = "Belum ada laporan. Tekan tombol + Tambah Laporan."
                        tvStatus.visibility = View.VISIBLE
                    }
                } else {
                    tvStatus.text = body?.message ?: "Gagal memuat laporan"
                    tvStatus.visibility = View.VISIBLE
                }
            } catch (e: Exception) {
                tvStatus.text = "Gagal terhubung: ${e.message}"
                tvStatus.visibility = View.VISIBLE
            } finally {
                progressBar.visibility = View.GONE
            }
        }
    }
}
```

> **Catatan:** Data dimuat di `onResume()` agar saat kembali dari halaman tambah/edit/detail, daftar laporan otomatis ter-refresh.

---

#### Langkah 11.3.5 Membuat kerangka Activity form dan detail
Karena `LaporanActivity` mereferensikan `FormLaporanActivity` dan `DetailLaporanActivity`, buat dulu kerangka Activity berikut agar project bisa di-*build*. Isi lengkapnya akan diimplementasikan pada Aktivitas 12.

Buat file **`FormLaporanActivity.kt`**:
```kotlin
package com.example.silapor

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity

class FormLaporanActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        finish() // Implementasi lengkap di Aktivitas 12
    }
}
```

Buat file **`DetailLaporanActivity.kt`**:
```kotlin
package com.example.silapor

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity

class DetailLaporanActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        finish() // Implementasi lengkap di Aktivitas 12
    }
}
```

> **Catatan:** Kerangka Activity ini membuat project dapat di-compile pada Aktivitas 11. Pada Aktivitas 12, isi kedua file ini diganti dengan implementasi form dan detail laporan.

### 11.4 Registrasi Activity dan uji coba

#### Langkah 11.4.1 Mendaftarkan Activity di `AndroidManifest.xml`
Buka `AndroidManifest.xml`, lalu tambahkan 3 activity berikut di dalam `<application>` (di bawah `HomeActivity`):

```xml
<activity android:name=".LaporanActivity" android:exported="false" />
<activity android:name=".FormLaporanActivity" android:exported="false" />
<activity android:name=".DetailLaporanActivity" android:exported="false" />
```

> **Catatan:** Manifest lengkap ditampilkan kembali di Aktivitas 12.

#### Langkah 11.4.2 Uji coba sementara

| **No** | **Skenario** | **Langkah** | **Hasil yang Diharapkan** |
|---|---|---|---|
| 1 | **Buka daftar laporan** | Login, klik **Lihat Laporan** di halaman profil. | Halaman daftar laporan terbuka (kosong/pesan "Belum ada laporan" jika belum ada data). |
| 2 | **Data list tampil** | Buat data lewat Postman (Aktivitas 10), lalu buka ulang halaman daftar. | Item laporan tampil di RecyclerView. |

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_11/A11_02_list_laporan.png`
>
> ![Daftar laporan tampil di RecyclerView](assets/gambar/Aktivitas_11/A11_02_list_laporan.png)
>
> *Ambil screenshot: Daftar laporan tampil di RecyclerView. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_11/A11_02_list_laporan.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_11/A11_03_list_laporan_kosong.png`
>
> ![Kondisi daftar laporan kosong (Belum ada laporan)](assets/gambar/Aktivitas_11/A11_03_list_laporan_kosong.png)
>
> *Ambil screenshot: Kondisi daftar laporan kosong (Belum ada laporan). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_11/A11_03_list_laporan_kosong.png`.*

| 3 | **Tombol tambah/detail** | Klik **+ Tambah Laporan** atau item list. | Activity form/detail terbuka lalu kembali (karena masih kerangka; implementasi lengkap di Aktivitas 12). |

### Lanjutan
Lanjutkan ke **[Aktivitas 12: Form Tambah/Ubah & Detail/Hapus Laporan Android SiLapor](Aktivitas_12_Android_Form_Detail_Laporan_SiLapor.md)** untuk membuat form tambah/ubah, detail/hapus, registrasi manifest, dan pengujian CRUD lengkap.