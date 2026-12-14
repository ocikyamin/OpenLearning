# MODUL PRAKTIKUM PEMROGRAMAN MOBILE
## Integrasi REST API PHP ke Aplikasi Android (Kotlin & XML)

---

### A. Tujuan Praktikum
Setelah menyelesaikan modul ini, mahasiswa diharapkan mampu:
1. Menghubungkan aplikasi Android (Kotlin & XML) dengan REST API PHP menggunakan library **Retrofit** dan **Kotlin Coroutines**.
2. Mengimplementasikan **SplashScreen API** resmi Android untuk pengecekan sesi pengguna secara otomatis.
3. Mengelola penyimpanan sesi pengguna secara lokal menggunakan **SharedPreferences** (login, profil, logout).

---

### B. Prasyarat
* Backend dari modul **Pembuatan REST API Autentikasi dengan PHP & MySQL** (`Modul_API_Auth_PHP_MySQL.md`) sudah selesai dan berjalan.
* XAMPP (Apache & MySQL) aktif, endpoint dapat diakses di: `http://localhost/api_android/`.
* Tabel `users` pada database `db_aplikasi` sudah dibuat.

**Kontrak endpoint yang digunakan:**

| Fungsi | Method | Endpoint | Header | Body |
|---|---|---|---|---|
| Register | POST | `register.php` | - | `nama, email, password` |
| Login | POST | `login.php` | - | `email, password` |
| Profil | GET | `profile.php` | `Authorization: Bearer <token>` | - |
| Logout | POST | `logout.php` | `Authorization: Bearer <token>` | - |

---

### C. Alur Kerja Aplikasi (Arsitektur Sistem)
```text
[Buka Aplikasi] 
       │
       ▼
[Splash Screen (MainActivity)] ──(Cek Token di SharedPreferences)──┐
       │                                                            │
  (Token Kosong)                                               (Token Ada)
       │                                                            │
       ▼                                                            ▼
[Halaman Login] ◄───(Daftar Akun)───► [Halaman Register]      [Halaman Utama]
       │                                                            ▲
  (Login Sukses & Simpan Token) ────────────────────────────────────┘
                                                                    │
                                                            (Klik Tombol Logout)
                                                                    │
                                                                    ▼
                                                       [Hapus Token & Kembali Login]
```

---

### D. Alat dan Bahan
* **Android Studio** (Versi terbaru dengan SDK Android minimal API 24 / Nougat).
* **Emulator Android** atau **Perangkat Android Fisik** (dengan kabel data USB).
* **XAMPP** aktif sebagai server backend.

---

## BAGIAN 1: Konfigurasi Proyek Android Studio

1. Buka **Android Studio**, pilih **New Project** ➔ **Empty Views Activity**.
2. Isi konfigurasi berikut:
   * **Name:** `AplikasiAuth`
   * **Package name:** `com.example.aplikasiauth`
   * **Language:** `Kotlin`
   * **Minimum SDK:** `API 24 (Android 7.0)`
3. Klik **Finish** dan tunggu proses *Gradle Build* selesai.

### Langkah 1.1: Menambahkan Dependensi (`build.gradle.kts` Module :app)
Buka file **Gradle Scripts > build.gradle.kts (Module :app)**, tambahkan kode berikut di dalam blok `dependencies`, lalu klik **Sync Now**:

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
}
```

### Langkah 1.2: Mengatur Tema Splash Screen (`res/values/themes.xml`)
Buka file **app > res > values > themes > themes.xml**, lalu ubah isinya menjadi seperti berikut:

```xml
<resources>
    <!-- Tema Utama Aplikasi -->
    <style name="Theme.AplikasiAuth" parent="Theme.Material3.DayNight.NoActionBar" />

    <!-- Tema Khusus Splash Screen -->
    <style name="Theme.App.Starting" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#FFFFFF</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/Theme.AplikasiAuth</item>
    </style>
</resources>
```

### Langkah 1.3: Mengatur Izin Internet & Activity (`AndroidManifest.xml`)
Buka file **app > manifests > AndroidManifest.xml**, tambahkan izin internet (`INTERNET`), atribut `usesCleartextTraffic="true"` (agar diizinkan mengakses server lokal `http://`), dan daftarkan seluruh halaman Activity:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Aplikasi Auth"
        android:theme="@style/Theme.AplikasiAuth"
        android:usesCleartextTraffic="true">

        <!-- MainActivity bertindak sebagai Splash Screen -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.App.Starting">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity android:name=".LoginActivity" android:exported="false" />
        <activity android:name=".RegisterActivity" android:exported="false" />
        <activity android:name=".HomeActivity" android:exported="false" />

    </application>
</manifest>
```

---

## BAGIAN 2: Membangun Layer Jaringan (Retrofit)
Klik kanan pada package `com.example.aplikasiauth` di folder `app > java`, pilih **New > Package**, lalu beri nama **`network`**. Buatlah **3 file Kotlin** di dalam package `network` tersebut.

### Langkah 2.1: Membuat Model Data (`network/ApiModels.kt`)
```kotlin
package com.example.aplikasiauth.network

// Model Register
data class RegisterRequest(val nama: String, val email: String, val password: String)
data class BasicResponse(val status: Boolean, val message: String)

// Model Login
data class LoginRequest(val email: String, val password: String)
data class LoginResponse(val status: Boolean, val message: String, val token: String?)

// Model Profile
data class UserProfileResponse(val status: Boolean, val data: UserData?)
data class UserData(val id: Int, val nama: String, val email: String)
```

### Langkah 2.2: Membuat Interface Endpoint (`network/ApiService.kt`)
```kotlin
package com.example.aplikasiauth.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST

interface ApiService {
    @POST("register.php")
    suspend fun register(@Body request: RegisterRequest): Response<BasicResponse>

    @POST("login.php")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    @GET("profile.php")
    suspend fun getProfile(@Header("Authorization") token: String): Response<UserProfileResponse>

    @POST("logout.php")
    suspend fun logout(@Header("Authorization") token: String): Response<BasicResponse>
}
```

### Langkah 2.3: Membuat Konfigurasi Koneksi (`network/RetrofitClient.kt`)
> **Catatan Penting:**
> * Jika menggunakan **Emulator Android**, gunakan alamat `http://10.0.2.2/api_android/`.
> * Jika menggunakan **HP Fisik**, pastikan HP dan Laptop terhubung ke Wi-Fi yang sama, cek IP Laptop melalui CMD (`ipconfig`), lalu ganti `10.0.2.2` dengan IP Laptop (contoh: `http://192.168.1.10/api_android/`).

```kotlin
package com.example.aplikasiauth.network

import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

object RetrofitClient {
    private const val BASE_URL = "http://10.0.2.2/api_android/"

    val instance: ApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(ApiService::class.java)
    }
}
```

---

## BAGIAN 3: Pembuatan Antarmuka (XML) & Logika Aplikasi (Kotlin)

### Langkah 3.1: Halaman Splash Screen & Cek Sesi (`MainActivity.kt`)
Buka file `MainActivity.kt` yang sudah tersedia, lalu ganti seluruh isinya dengan kode berikut:

```kotlin
package com.example.aplikasiauth

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

class MainActivity : AppCompatActivity() {

    private var isChecking = true

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)

        // Tahan tampilan logo splash screen selama pengecekan token
        splashScreen.setKeepOnScreenCondition { isChecking }

        val sharedPref = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
        val token = sharedPref.getString("USER_TOKEN", null)

        isChecking = false

        if (token.isNullOrEmpty()) {
            startActivity(Intent(this, LoginActivity::class.java))
        } else {
            startActivity(Intent(this, HomeActivity::class.java))
        }
        finish()
    }
}
```

### Langkah 3.2: Halaman Register (`activity_register.xml` & `RegisterActivity.kt`)
1. Klik kanan pada `res > layout`, pilih **New > Layout Resource File**, beri nama **`activity_register.xml`**, lalu isi dengan kode berikut:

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
        android:layout_marginBottom="24dp"
        android:text="Daftar Akun Baru"
        android:textSize="24sp"
        android:textStyle="bold" />

    <EditText
        android:id="@+id/etRegNama"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:hint="Nama Lengkap"
        android:inputType="textPersonName" />

    <EditText
        android:id="@+id/etRegEmail"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:hint="Email"
        android:inputType="textEmailAddress" />

    <EditText
        android:id="@+id/etRegPassword"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:hint="Password"
        android:inputType="textPassword" />

    <Button
        android:id="@+id/btnRegister"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="20dp"
        android:text="Daftar Sekarang" />

    <TextView
        android:id="@+id/tvKeLogin"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:text="Sudah punya akun? Login di sini"
        android:textColor="#1976D2" />

    <ProgressBar
        android:id="@+id/pbRegister"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:visibility="gone" />

</LinearLayout>
```

2. Buat file Kotlin baru di `com.example.aplikasiauth` bernama **`RegisterActivity.kt`**:

```kotlin
package com.example.aplikasiauth

import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.aplikasiauth.network.RegisterRequest
import com.example.aplikasiauth.network.RetrofitClient
import kotlinx.coroutines.launch

class RegisterActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_register)

        val etNama = findViewById<EditText>(R.id.etRegNama)
        val etEmail = findViewById<EditText>(R.id.etRegEmail)
        val etPassword = findViewById<EditText>(R.id.etRegPassword)
        val btnRegister = findViewById<Button>(R.id.btnRegister)
        val tvKeLogin = findViewById<TextView>(R.id.tvKeLogin)
        val progressBar = findViewById<ProgressBar>(R.id.pbRegister)

        tvKeLogin.setOnClickListener {
            finish()
        }

        btnRegister.setOnClickListener {
            val nama = etNama.text.toString().trim()
            val email = etEmail.text.toString().trim()
            val password = etPassword.text.toString().trim()

            if (nama.isEmpty() || email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Semua kolom wajib diisi", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            progressBar.visibility = View.VISIBLE
            btnRegister.isEnabled = false

            lifecycleScope.launch {
                try {
                    val response = RetrofitClient.instance.register(RegisterRequest(nama, email, password))
                    val body = response.body()

                    if (response.isSuccessful && body != null && body.status) {
                        Toast.makeText(this@RegisterActivity, body.message, Toast.LENGTH_SHORT).show()
                        finish()
                    } else {
                        Toast.makeText(this@RegisterActivity, body?.message ?: "Registrasi gagal", Toast.LENGTH_SHORT).show()
                    }
                } catch (e: Exception) {
                    Toast.makeText(this@RegisterActivity, "Error: ${e.message}", Toast.LENGTH_LONG).show()
                } finally {
                    progressBar.visibility = View.GONE
                    btnRegister.isEnabled = true
                }
            }
        }
    }
}
```

### Langkah 3.3: Halaman Login (`activity_login.xml` & `LoginActivity.kt`)
1. Buat file layout **`res/layout/activity_login.xml`**:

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
        android:layout_marginBottom="24dp"
        android:text="Silakan Login"
        android:textSize="24sp"
        android:textStyle="bold" />

    <EditText
        android:id="@+id/etEmail"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:hint="Email"
        android:inputType="textEmailAddress" />

    <EditText
        android:id="@+id/etPassword"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:hint="Password"
        android:inputType="textPassword" />

    <Button
        android:id="@+id/btnLogin"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="20dp"
        android:text="Masuk" />

    <TextView
        android:id="@+id/tvKeRegister"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:text="Belum punya akun? Daftar sekarang"
        android:textColor="#1976D2" />

    <ProgressBar
        android:id="@+id/pbLogin"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:visibility="gone" />

</LinearLayout>
```

2. Buat file Kotlin baru bernama **`LoginActivity.kt`**:

```kotlin
package com.example.aplikasiauth

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.aplikasiauth.network.LoginRequest
import com.example.aplikasiauth.network.RetrofitClient
import kotlinx.coroutines.launch

class LoginActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_login)

        val etEmail = findViewById<EditText>(R.id.etEmail)
        val etPassword = findViewById<EditText>(R.id.etPassword)
        val btnLogin = findViewById<Button>(R.id.btnLogin)
        val tvKeRegister = findViewById<TextView>(R.id.tvKeRegister)
        val progressBar = findViewById<ProgressBar>(R.id.pbLogin)

        tvKeRegister.setOnClickListener {
            startActivity(Intent(this, RegisterActivity::class.java))
        }

        btnLogin.setOnClickListener {
            val email = etEmail.text.toString().trim()
            val password = etPassword.text.toString().trim()

            if (email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Email dan password wajib diisi", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            progressBar.visibility = View.VISIBLE
            btnLogin.isEnabled = false

            lifecycleScope.launch {
                try {
                    val response = RetrofitClient.instance.login(LoginRequest(email, password))
                    val body = response.body()

                    if (response.isSuccessful && body != null && body.status) {
                        val sharedPref = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
                        sharedPref.edit().putString("USER_TOKEN", body.token).apply()

                        Toast.makeText(this@LoginActivity, "Login Berhasil!", Toast.LENGTH_SHORT).show()
                        startActivity(Intent(this@LoginActivity, HomeActivity::class.java))
                        finish()
                    } else {
                        Toast.makeText(this@LoginActivity, body?.message ?: "Login gagal", Toast.LENGTH_SHORT).show()
                    }
                } catch (e: Exception) {
                    Toast.makeText(this@LoginActivity, "Gagal terhubung: ${e.message}", Toast.LENGTH_LONG).show()
                } finally {
                    progressBar.visibility = View.GONE
                    btnLogin.isEnabled = true
                }
            }
        }
    }
}
```

### Langkah 3.4: Halaman Utama & Logout (`activity_home.xml` & `HomeActivity.kt`)
1. Buat file layout **`res/layout/activity_home.xml`**:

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
        android:id="@+id/btnLogout"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="28dp"
        android:backgroundTint="#D32F2F"
        android:text="Logout" />

</LinearLayout>
```

2. Buat file Kotlin baru bernama **`HomeActivity.kt`**:

```kotlin
package com.example.aplikasiauth

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.aplikasiauth.network.RetrofitClient
import kotlinx.coroutines.launch

class HomeActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_home)

        val tvHasilData = findViewById<TextView>(R.id.tvHasilData)
        val btnLogout = findViewById<Button>(R.id.btnLogout)

        val sharedPref = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
        val token = sharedPref.getString("USER_TOKEN", "") ?: ""

        // Ambil data profil pengguna dari API PHP
        ambilDataProfil(token, tvHasilData)

        // Proses Logout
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

## BAGIAN 4: Lembar Pengujian Praktikum (Testing Checklist)
Lakukan pengujian berurutan di bawah ini untuk memastikan seluruh fitur berjalan dengan baik:

| **No** | **Skenario Pengujian** | **Langkah Pengujian** | **Hasil yang Diharapkan** | **Status (✓)** |
|---|---|---|---|---|
| 1 | **Splash Screen** | Jalankan aplikasi pertama kali dari Android Studio. | Logo aplikasi muncul sebentar, lalu otomatis berpindah ke Halaman Login. |  |
| 2 | **Register Akun** | Klik *"Belum punya akun? Daftar sekarang"*, isi Nama, Email, & Password, klik **Daftar Sekarang**. | Muncul pesan *"Registrasi berhasil"* dan data tersimpan di tabel `users` MySQL dengan password terenkripsi. |  |
| 3 | **Login Valid** | Masukkan Email & Password yang sudah terdaftar, lalu klik **Masuk**. | Aplikasi berpindah ke Halaman Profil dan menampilkan ID, Nama, dan Email dari database. |  |
| 4 | **Sesi Persisten** | Tutup aplikasi sepenuhnya (*Swipe* dari *Recent Apps*), lalu buka kembali aplikasi. | Aplikasi melewati Halaman Login dan langsung menuju Halaman Profil. |  |
| 5 | **Logout** | Pada Halaman Profil, klik tombol **Logout**. | Token di database berubah menjadi `NULL` dan aplikasi kembali ke Halaman Login. |  |

---

### Troubleshooting (Solusi Masalah Umum)
* **Error `Cleartext HTTP traffic not permitted`:** Pastikan atribut `android:usesCleartextTraffic="true"` sudah ditambahkan di dalam tag `<application>` pada `AndroidManifest.xml`.
* **Error `Failed to connect to /10.0.2.2`:** Pastikan modul **Apache** di XAMPP dalam keadaan berjalan (hijau) dan nama folder di `htdocs` tepat bernama `api_android`.
* **Error `Sesi tidak valid` saat mengambil profil:** Beberapa konfigurasi Apache menghapus header `Authorization`. Jika terjadi, tambahkan baris berikut di bagian paling atas file `.htaccess` di dalam folder `api_android`:

```apache
RewriteEngine On
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```
