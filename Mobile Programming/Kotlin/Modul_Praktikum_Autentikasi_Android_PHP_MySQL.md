# MODUL PRAKTIKUM PEMROGRAMAN MOBILE
## Membangun Aplikasi Autentikasi Android (Kotlin & XML) dengan REST API PHP & MySQL

---

### A. Tujuan Praktikum
Setelah menyelesaikan modul praktikum ini, mahasiswa diharapkan mampu:
1. Merancang database MySQL dan membuat REST API sederhana menggunakan PHP Native (Register, Login, Get Profile, dan Logout).
2. Mengimplementasikan **SplashScreen API** resmi Android untuk pengecekan sesi pengguna secara otomatis.
3. Menghubungkan aplikasi Android (Kotlin & XML) dengan server backend menggunakan library **Retrofit** dan **Kotlin Coroutines**.
4. Mengelola penyimpanan sesi pengguna secara lokal menggunakan **SharedPreferences**.

---

### B. Alur Kerja Aplikasi (Arsitektur Sistem)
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

### C. Alat dan Bahan
* **Android Studio** (Versi terbaru dengan SDK Android minimal API 24 / Nougat).
* **XAMPP** (Apache & MySQL).
* **Emulator Android** atau **Perangkat Android Fisik** (dengan kabel data USB).
* **Text Editor** (VS Code / Sublime Text / Notepad++ untuk menulis kode PHP).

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

## BAGIAN 2: Konfigurasi Proyek Android Studio

1. Buka **Android Studio**, pilih **New Project** ➔ **Empty Views Activity**.
2. Isi konfigurasi berikut:
   * **Name:** `AplikasiAuth`
   * **Package name:** `com.example.aplikasiauth`
   * **Language:** `Kotlin`
   * **Minimum SDK:** `API 24 (Android 7.0)`
3. Klik **Finish** dan tunggu proses *Gradle Build* selesai.

### Langkah 2.1: Menambahkan Dependensi (`build.gradle.kts` Module :app)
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

### Langkah 2.2: Mengatur Tema Splash Screen (`res/values/themes.xml`)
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

### Langkah 2.3: Mengatur Izin Internet & Activity (`AndroidManifest.xml`)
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

## BAGIAN 3: Membangun Layer Jaringan (Retrofit)
Klik kanan pada package `com.example.aplikasiauth` di folder `app > java`, pilih **New > Package**, lalu beri nama **`network`**. Buatlah **3 file Kotlin** di dalam package `network` tersebut.

### Langkah 3.1: Membuat Model Data (`network/ApiModels.kt`)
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

### Langkah 3.2: Membuat Interface Endpoint (`network/ApiService.kt`)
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

### Langkah 3.3: Membuat Konfigurasi Koneksi (`network/RetrofitClient.kt`)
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

## BAGIAN 4: Pembuatan Antarmuka (XML) & Logika Aplikasi (Kotlin)

### Langkah 4.1: Halaman Splash Screen & Cek Sesi (`MainActivity.kt`)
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

### Langkah 4.2: Halaman Register (`activity_register.xml` & `RegisterActivity.kt`)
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

### Langkah 4.3: Halaman Login (`activity_login.xml` & `LoginActivity.kt`)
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

### Langkah 4.4: Halaman Utama & Logout (`activity_home.xml` & `HomeActivity.kt`)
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
                    tvHasilData.text = "ID Pengguna: ${userData.id}
Nama: ${userData.nama}
Email: ${userData.email}"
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

## BAGIAN 5: Lembar Pengujian Praktikum (Testing Checklist)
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
