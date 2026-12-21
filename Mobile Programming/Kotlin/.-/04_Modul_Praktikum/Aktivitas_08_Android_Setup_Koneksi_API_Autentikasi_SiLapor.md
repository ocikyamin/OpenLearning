# Aktivitas 8 - Setup Proyek Android SiLapor & Koneksi API Autentikasi

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Setup Proyek Android SiLapor & Koneksi API Autentikasi |
| **Sub-CPMK** | Sub-CPMK 7 (kode 4.1): Menyiapkan proyek aplikasi Android, konfigurasi dasar, resource, dan layer koneksi API autentikasi. |
| **Proyek wajib** | `SiLapor` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Membuat proyek Android SiLapor dan mengonfigurasi Gradle, tema, manifest, serta resource dasar.
2. Menyiapkan resource splash screen (logo PNG dan drawable ring loading).
3. Membangun layer jaringan Retrofit (model, service, client) untuk endpoint autentikasi Aktivitas 7.
4. Memastikan proyek siap di-build untuk implementasi UI autentikasi pada Aktivitas 9.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 1-6 telah selesai sebagai dasar Android Studio, Kotlin, XML layout, dan konsep HTTP/JSON.
- Aktivitas 7 (`Aktivitas_07_Backend_REST_API_Autentikasi_PHP_MySQL_SiLapor.md`) selesai dan endpoint autentikasi lulus uji.
- XAMPP (Apache & MySQL) aktif; endpoint dapat diakses di `http://localhost/api-android/user/`.
- Database `db_aplikasi` dan tabel `users` sudah tersedia.
- Folder API hasil Aktivitas 7 sudah ada (`koneksi.php` dan `user/register.php|login.php|profile.php|logout.php`).
- Android Studio rilis stabil, koneksi internet untuk Gradle sync, dan emulator/perangkat untuk uji build.

---

## A. Konsep: Struktur Proyek Android dan Layer Koneksi API

Aktivitas ini menyiapkan sisi klien Android yang akan memakai endpoint autentikasi dari Aktivitas 7. Implementasi UI dan sesi dilakukan pada Aktivitas 9.

```text
[Project SiLapor] -> konfigurasi (Gradle/Manifest/Theme/Resource)
                 -> network (ApiModels, ApiService, RetrofitClient)
                 -> endpoint auth Aktivitas 7
```

**Kontrak endpoint yang digunakan:**

| Fungsi | Method | Endpoint | Header | Body |
|---|---|---|---|---|
| Register | POST | `user/register.php` | - | `nama, email, password` |
| Login | POST | `user/login.php` | - | `email, password` |
| Profil | GET | `user/profile.php` | `Authorization: Bearer <token>` | - |
| Logout | POST | `user/logout.php` | `Authorization: Bearer <token>` | - |

---

## B. Praktikum: Menyiapkan Proyek dan Layer Retrofit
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

### 8.1 Konfigurasi proyek Android Studio

1. Buka **Android Studio**, pilih **New Project** ➔ **Empty Views Activity**.
2. Isi konfigurasi berikut:
   * **Name:** `SiLapor`
   * **Package name:** `com.example.silapor`
   * **Language:** `Kotlin`
   * **Minimum SDK:** `API 24 (Android 7.0)`
3. Klik **Finish** dan tunggu proses *Gradle Build* selesai.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_08/A08_01_android_project_structure.png`
>
> ![Struktur project SiLapor di Android Studio](assets/gambar/Aktivitas_08/A08_01_android_project_structure.png)
>
> *Ambil screenshot: Struktur project SiLapor di Android Studio. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_08/A08_01_android_project_structure.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_08/A08_02_gradle_sync_sukses.png`
>
> ![Gradle Sync selesai tanpa error](assets/gambar/Aktivitas_08/A08_02_gradle_sync_sukses.png)
![alt text](image.png)
>
> *Ambil screenshot: Gradle Sync selesai tanpa error. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_08/A08_02_gradle_sync_sukses.png`.*


#### Langkah 8.1.1 Menambahkan dependensi (`build.gradle.kts` Module :app)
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

#### Langkah 8.1.2 Mengatur tema splash screen (`res/values/themes.xml`)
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

#### Langkah 8.1.3 Mengatur izin internet dan activity (`AndroidManifest.xml`)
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

#### Langkah 8.1.4 Menyiapkan logo dan drawable ring loading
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

#### Langkah 8.1.5 Struktur direktori proyek Android (acuan Aktivitas 8-9)
Pastikan struktur project Android SiLapor mengikuti acuan berikut. Pada Aktivitas 8 Anda menyiapkan file konfigurasi/resource/network; file Activity/layout auth dikerjakan pada Aktivitas 9.

```text
SiLapor/  (Nama Project Android Studio)
├── app/
│   ├── build.gradle.kts
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/com/example/silapor/
│       │   ├── MainActivity.kt          (dibuat/diisi Aktivitas 9)
│       │   ├── LoginActivity.kt         (Aktivitas 9)
│       │   ├── RegisterActivity.kt      (Aktivitas 9)
│       │   ├── HomeActivity.kt          (Aktivitas 9)
│       │   └── network/
│       │       ├── ApiModels.kt         (Aktivitas 8)
│       │       ├── ApiService.kt        (Aktivitas 8)
│       │       └── RetrofitClient.kt    (Aktivitas 8)
│       └── res/
│           ├── drawable/
│           │   ├── logo.png             (Aktivitas 8)
│           │   └── bg_ring_loading.xml  (Aktivitas 8)
│           ├── layout/
│           │   ├── activity_splash.xml   (Aktivitas 9)
│           │   ├── activity_login.xml    (Aktivitas 9)
│           │   ├── activity_register.xml (Aktivitas 9)
│           │   └── activity_home.xml     (Aktivitas 9)
│           └── values/
│               └── themes.xml            (Aktivitas 8)
├── build.gradle.kts
└── settings.gradle.kts
```

---

### 8.2 Membangun layer jaringan (Retrofit)
Klik kanan pada package `com.example.silapor` di folder `app > java`, pilih **New > Package**, lalu beri nama **`network`**. Buatlah **3 file Kotlin** di dalam package `network` tersebut.

#### Langkah 8.2.1 Membuat model data (`network/ApiModels.kt`)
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

#### Langkah 8.2.2 Membuat interface endpoint (`network/ApiService.kt`)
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

#### Langkah 8.2.3 Membuat konfigurasi koneksi (`network/RetrofitClient.kt`)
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

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_08/A08_03_folder_network_retrofit.png`
>
> ![Package network berisi ApiModels.kt ApiService.kt RetrofitClient.kt](assets/gambar/Aktivitas_08/A08_03_folder_network_retrofit.png)
>
> *Ambil screenshot: Package network berisi ApiModels.kt ApiService.kt RetrofitClient.kt. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_08/A08_03_folder_network_retrofit.png`.*


---


### Lanjutan
Setup project dan layer jaringan autentikasi sudah siap. Lanjutkan ke **[Aktivitas 9: Implementasi UI & Sesi Autentikasi Android SiLapor](Aktivitas_09_Android_UI_Sesi_Autentikasi_SiLapor.md)** untuk membuat splash screen, halaman register/login, profil, logout, dan pengujian sesi.