# Aktivitas Praktikum 9
## Setup Proyek Android SiLapor & Koneksi API Autentikasi (Kotlin, XML, Retrofit)

**Fokus Aktivitas 9:** menyiapkan project Android SiLapor, konfigurasi dasar, resource splash, dan layer jaringan Retrofit untuk endpoint autentikasi Aktivitas 8. Implementasi UI/sesi ada di Aktivitas 10.

---

### A. Tujuan Praktikum
Setelah menyelesaikan modul ini, mahasiswa diharapkan mampu:
1. Membuat project Android SiLapor dan melakukan konfigurasi dasar (Gradle, theme, manifest, resource).
2. Menyiapkan resource splash screen (logo PNG + drawable ring loading).
3. Membuat layer jaringan Retrofit (model, service, client) untuk endpoint autentikasi Aktivitas 8.

---

### B. Prasyarat
* **Aktivitas 8** (`Aktivitas_08_Backend_REST_API_Autentikasi_PHP_MySQL_SiLapor.md`) sudah selesai dan lulus uji endpoint.
* XAMPP (Apache & MySQL) aktif, endpoint dapat diakses di: `http://localhost/api-android/user/`.
* Tabel `users` pada database `db_aplikasi` sudah dibuat.

### C. Prasyarat/Kondisi Awal (Lanjutan dari Aktivitas 7 & Hasil Aktivitas 8)
Aktivitas 9 adalah lanjutan langsung dari **Aktivitas 8** (dan rangkaian Aktivitas 1–7 di modul/folder terpisah). Pastikan state berikut sudah ada sebelum mulai:

**A. State yang diasumsikan dari Aktivitas 1–7 (modul/folder terpisah):**
- Dasar Android Studio (membuat project, struktur folder `app/src/main`, menjalankan app di emulator/device).
- Dasar Kotlin (variabel, fungsi, class, event klik) dan dasar XML layout (View, ID, Constraint/LinearLayout).
- Dasar konsep HTTP/REST API & JSON (request/response, method GET/POST, header).
- (Dari Aktivitas 8) dasar PHP/MySQL sudah dipraktikkan.

**B. State WAJIB hasil Aktivitas 8 (harus sudah selesai):**
- XAMPP Apache & MySQL aktif.
- Database `db_aplikasi` ada dan tabel `users` sudah dibuat.
- Folder API sudah ada dengan struktur:
  ```text
  C:\xampp\htdocs\api-android\
  ├── koneksi.php
  └── user\
      ├── register.php
      ├── login.php
      ├── profile.php
      └── logout.php
  ```
- Endpoint lulus uji Postman/browser: `user/register.php`, `user/login.php`, `user/profile.php` (Bearer token), `user/logout.php`.

**C. Yang BELUM perlu ada (akan dibuat di Aktivitas 9):**
- Project Android Studio `SiLapor` beserta konfigurasi Gradle/theme/manifest/resource/layer Retrofit akan dibuat di aktivitas ini.

> **Jika point B belum beres:** kembali selesaikan **Aktivitas 8** terlebih dahulu. Jika tool/dasar Android belum siap: selesaikan dulu materi Aktivitas 1–7 (Android dasar) pada modul/folder terpisah.

**Kontrak endpoint yang digunakan:**

| Fungsi | Method | Endpoint | Header | Body |
|---|---|---|---|---|
| Register | POST | `user/register.php` | - | `nama, email, password` |
| Login | POST | `user/login.php` | - | `email, password` |
| Profil | GET | `user/profile.php` | `Authorization: Bearer <token>` | - |
| Logout | POST | `user/logout.php` | `Authorization: Bearer <token>` | - |

---

### D. Alur Kerja Aplikasi (Arsitektur Sistem)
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

### E. Alat dan Bahan
* **Android Studio** (Versi terbaru dengan SDK Android minimal API 24 / Nougat).
* **Emulator Android** atau **Perangkat Android Fisik** (dengan kabel data USB).
* **XAMPP** aktif sebagai server backend.

---

## BAGIAN 1: Konfigurasi Proyek Android Studio

1. Buka **Android Studio**, pilih **New Project** ➔ **Empty Views Activity**.
2. Isi konfigurasi berikut:
   * **Name:** `SiLapor`
   * **Package name:** `com.example.silapor`
   * **Language:** `Kotlin`
   * **Minimum SDK:** `API 24 (Android 7.0)`
3. Klik **Finish** dan tunggu proses *Gradle Build* selesai.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A09_01_android_project_structure.png`
>
> ![Struktur project SiLapor di Android Studio](../assets/screenshots/A09_01_android_project_structure.png)
>
> *Ambil screenshot: Struktur project SiLapor di Android Studio. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A09_01_android_project_structure.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A09_02_gradle_sync_sukses.png`
>
> ![Gradle Sync selesai tanpa error](../assets/screenshots/A09_02_gradle_sync_sukses.png)
>
> *Ambil screenshot: Gradle Sync selesai tanpa error. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A09_02_gradle_sync_sukses.png`.*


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

> **Catatan:** Dependency `ConstraintLayout` dan Material biasanya sudah tersedia dari template *Empty Views Activity*. Jika muncul error pada layout, pastikan `implementation("androidx.constraintlayout:constraintlayout:...")` ada di dependencies (gunakan versi yang disarankan Android Studio).

### Langkah 1.2: Mengatur Tema Splash Screen (`res/values/themes.xml`)
Buka file **app > res > values > themes > themes.xml**, lalu ubah isinya menjadi seperti berikut:

```xml
<resources>
    <!-- Tema Utama Aplikasi -->
    <style name="Theme.SiLapor" parent="Theme.Material3.DayNight.NoActionBar" />

    <!-- Tema Splash (system splash Android 12+) -->
    <style name="Theme.App.Starting" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#7B1E1E</item>
        <item name="windowSplashScreenAnimatedIcon">@android:color/transparent</item>
        <item name="postSplashScreenTheme">@style/Theme.SiLapor</item>
    </style>
</resources>
```

> **Catatan:** Warna latar maroon (`#7B1E1E`) digunakan sebagai identitas splash screen. Ikon sistem dibuat transparan agar tidak menumpuk dengan logo kustom yang akan ditampilkan pada layout splash.

### Langkah 1.3: Mengatur Izin Internet & Activity (`AndroidManifest.xml`)
Buka file **app > manifests > AndroidManifest.xml**, tambahkan izin internet (`INTERNET`), atribut `usesCleartextTraffic="true"` (agar diizinkan mengakses server lokal `http://`), dan daftarkan seluruh halaman Activity:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="SiLapor"
        android:theme="@style/Theme.SiLapor"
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

> **Catatan penting (step-by-step):** Pada tahap ini Android Studio mungkin menampilkan error merah karena `LoginActivity`, `RegisterActivity`, `HomeActivity`, dan `activity_splash` belum dibuat. Ini normal - lanjutkan urutan langkah di bawah sampai Bagian 3 selesai, lalu error akan hilang.

### Langkah 1.4: Menyiapkan Logo & Drawable Ring Loading
1. Siapkan file logo berformat PNG bernama **`logo.png`**, lalu salin ke folder **`app/src/main/res/drawable/logo.png`**.
   > Gunakan gambar PNG dengan latar transparan agar menyatu dengan background maroon splash screen.

2. Buat file drawable baru di **`app/src/main/res/drawable/`** dengan nama **`bg_ring_loading.xml`** (klik kanan folder `drawable` > **New > Drawable Resource File**), lalu isi dengan kode berikut:

```xml
<?xml version="1.0" encoding="utf-8"?>
<rotate xmlns:android="http://schemas.android.com/apk/res/android"
    android:fromDegrees="0"
    android:toDegrees="360"
    android:pivotX="50%"
    android:pivotY="50%">

    <shape
        android:shape="ring"
        android:innerRadiusRatio="2.6"
        android:thicknessRatio="18"
        android:useLevel="false">
        <size
            android:width="220dp"
            android:height="220dp" />
        <gradient
            android:type="sweep"
            android:startColor="#00FFFFFF"
            android:centerColor="#FFD700"
            android:endColor="#FFFFFFFF" />
    </shape>
</rotate>
```

> **Penjelasan:** Drawable ini membentuk cincin (ring) dengan gradasi *sweep* dari transparan (`#00FFFFFF`) → kuning emas (`#FFD700`) → putih terang (`#FFFFFFFF`). Ketika dipakai sebagai `indeterminateDrawable` pada `ProgressBar`, drawable akan diputar otomatis sehingga menghasilkan efek lingkaran loading modern yang mengelilingi logo.

---

### Langkah 1.5: Struktur Direktori Project Android (Acuan Aktivitas 9-3)
Pastikan struktur project Android SiLapor mengikuti acuan berikut. Pada Aktivitas 9 Anda menyiapkan file konfigurasi/resource/network; file Activity/layout auth dikerjakan pada Aktivitas 10.

```text
SiLapor/  (Nama Project Android Studio)
├── app/
│   ├── build.gradle.kts
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/com/example/silapor/
│       │   ├── MainActivity.kt          (dibuat/diisi Aktivitas 10)
│       │   ├── LoginActivity.kt         (Aktivitas 10)
│       │   ├── RegisterActivity.kt      (Aktivitas 10)
│       │   ├── HomeActivity.kt          (Aktivitas 10)
│       │   └── network/
│       │       ├── ApiModels.kt         (Aktivitas 9)
│       │       ├── ApiService.kt        (Aktivitas 9)
│       │       └── RetrofitClient.kt    (Aktivitas 9)
│       └── res/
│           ├── drawable/
│           │   ├── logo.png             (Aktivitas 9)
│           │   └── bg_ring_loading.xml  (Aktivitas 9)
│           ├── layout/
│           │   ├── activity_splash.xml   (Aktivitas 10)
│           │   ├── activity_login.xml    (Aktivitas 10)
│           │   ├── activity_register.xml (Aktivitas 10)
│           │   └── activity_home.xml     (Aktivitas 10)
│           └── values/
│               └── themes.xml            (Aktivitas 9)
├── build.gradle.kts
└── settings.gradle.kts
```

---

## BAGIAN 2: Membangun Layer Jaringan (Retrofit)
Klik kanan pada package `com.example.silapor` di folder `app > java`, pilih **New > Package**, lalu beri nama **`network`**. Buatlah **3 file Kotlin** di dalam package `network` tersebut.

### Langkah 2.1: Membuat Model Data (`network/ApiModels.kt`)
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
```

### Langkah 2.2: Membuat Interface Endpoint (`network/ApiService.kt`)
```kotlin
package com.example.silapor.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST

interface ApiService {
    @POST("user/register.php")
    suspend fun register(@Body request: RegisterRequest): Response<BasicResponse>

    @POST("user/login.php")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    @GET("user/profile.php")
    suspend fun getProfile(@Header("Authorization") token: String): Response<UserProfileResponse>

    @POST("user/logout.php")
    suspend fun logout(@Header("Authorization") token: String): Response<BasicResponse>
}
```

### Langkah 2.3: Membuat Konfigurasi Koneksi (`network/RetrofitClient.kt`)
> **Catatan Penting:**
> * Jika menggunakan **Emulator Android**, gunakan alamat `http://10.0.2.2/api-android/`.
> * Jika menggunakan **HP Fisik**, pastikan HP dan Laptop terhubung ke Wi-Fi yang sama, cek IP Laptop melalui CMD (`ipconfig`), lalu ganti `10.0.2.2` dengan IP Laptop (contoh: `http://192.168.1.10/api-android/`).

```kotlin
package com.example.silapor.network

import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

object RetrofitClient {
    private const val BASE_URL = "http://10.0.2.2/api-android/"

    val instance: ApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(ApiService::class.java)
    }
}
```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/screenshots/A09_03_folder_network_retrofit.png`
>
> ![Package network berisi ApiModels.kt ApiService.kt RetrofitClient.kt](../assets/screenshots/A09_03_folder_network_retrofit.png)
>
> *Ambil screenshot: Package network berisi ApiModels.kt ApiService.kt RetrofitClient.kt. Simpan/timpa file dengan nama yang sama di `assets/screenshots/A09_03_folder_network_retrofit.png`.*


---


## Lanjutan
Setup project dan layer jaringan autentikasi sudah siap. Lanjutkan ke **[Aktivitas 10: Implementasi UI & Sesi Autentikasi Android SiLapor](Aktivitas_10_Android_UI_Sesi_Autentikasi_SiLapor.md)** untuk membuat splash screen, halaman register/login, profil, logout, dan pengujian sesi.