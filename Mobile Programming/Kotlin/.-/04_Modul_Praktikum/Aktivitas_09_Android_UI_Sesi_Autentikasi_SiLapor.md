# Aktivitas 9 - Implementasi UI & Sesi Autentikasi Android SiLapor

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Implementasi UI & Sesi Autentikasi Android SiLapor |
| **Sub-CPMK** | Sub-CPMK 7 (kode 4.1): Mengimplementasikan UI dan sesi autentikasi aplikasi Android dengan Web Service menggunakan Retrofit. |
| **Proyek wajib** | `SiLapor` (lanjutan) |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Membangun layout splash, register, login, dan profil.
2. Mengimplementasikan alur splash dengan pemeriksaan sesi token lokal.
3. Menghubungkan register, login, profil, dan logout ke endpoint autentikasi melalui Retrofit.
4. Menyimpan, memakai, dan membersihkan token sesi secara benar.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 7 selesai (API autentikasi berjalan dan lulus uji).
- Aktivitas 8 selesai (proyek SiLapor, konfigurasi Gradle/theme/manifest, resource splash, dan layer Retrofit `network/` sudah ada).
- XAMPP (Apache & MySQL) aktif.
- Android Studio, emulator/perangkat, dan koneksi ke server lokal tersedia.
- Pastikan file berikut sudah ada: `build.gradle.kts` (dependency Retrofit/Coroutines/SplashScreen), `themes.xml`, `AndroidManifest.xml`, `drawable/logo.png`, `drawable/bg_ring_loading.xml`, serta package `network` (`ApiModels.kt`, `ApiService.kt`, `RetrofitClient.kt`).

---

## A. Konsep: Alur UI dan Sesi Autentikasi

Aktivitas ini melanjutkan proyek SiLapor dari Aktivitas 8. UI Android memanggil endpoint autentikasi, lalu token disimpan lokal untuk menjaga sesi login.

```text
Splash -> cek token lokal -> Login/Register atau Home/Profil
Login/Register -> API auth -> simpan token -> Profil
Profil -> Logout API -> hapus token lokal -> Login
```

1. **Splash + guard sesi** menentukan layar awal berdasarkan keberadaan token.
2. **SharedPreferences/SessionManager** menyimpan token dan data *user* secara lokal.
3. **Retrofit call** menjalankan request autentikasi secara asinkron.
4. **Logout** menghapus token lokal agar sesi tertutup.

> **Catatan:** Jika saat Aktivitas 8 ada error merah karena Activity/layout belum dibuat, error tersebut akan selesai setelah seluruh langkah Aktivitas 9 dikerjakan.

---

## B. Praktikum: Mengimplementasikan UI dan Sesi Autentikasi

> **Urutan pengerjaan:** Ikuti langkah 9.1 sampai 9.5 secara berurutan. Pastikan nama file dan nama class sama persis dengan yang terdaftar di `AndroidManifest.xml`.

#### Langkah 9.1.1 Layout splash screen (`activity_splash.xml`)
Buat file layout baru di **`res/layout/`** dengan nama **`activity_splash.xml`** (klik kanan folder `layout` > **New > Layout Resource File**). Pilih **Root element: ConstraintLayout** (atau biarkan, lalu tempel kode berikut), kemudian isi dengan kode:

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#7B1E1E">

    <!-- Logo PNG di tengah -->
    <ImageView
        android:id="@+id/imgLogo"
        android:layout_width="140dp"
        android:layout_height="140dp"
        android:contentDescription="Logo aplikasi"
        android:src="@drawable/logo"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <!-- Lingkaran loading berputar mengelilingi logo -->
    <ProgressBar
        android:id="@+id/progressLoading"
        android:layout_width="210dp"
        android:layout_height="210dp"
        android:indeterminate="true"
        android:indeterminateDrawable="@drawable/bg_ring_loading"
        app:layout_constraintBottom_toBottomOf="@id/imgLogo"
        app:layout_constraintEnd_toEndOf="@id/imgLogo"
        app:layout_constraintStart_toStartOf="@id/imgLogo"
        app:layout_constraintTop_toTopOf="@id/imgLogo" />

</androidx.constraintlayout.widget.ConstraintLayout>
```

> **Penjelasan:** `ImageView` menampilkan logo PNG di tengah layar dengan latar maroon (`#7B1E1E`). `ProgressBar` berukuran lebih besar ditempatkan tepat di atas logo (constraint diikat ke sisi logo) sehingga cincin gradasi emas-putih tampak mengelilingi logo. Atribut `indeterminate="true"` membuat drawable ring berputar otomatis.

#### Langkah 9.1.2 Logika splash screen dan cek sesi (`MainActivity.kt`)
Buka file `MainActivity.kt` yang sudah tersedia, lalu ganti seluruh isinya dengan kode berikut:

```kotlin
package com.example.silapor

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private var isChecking = true

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        // Tahan system splash sampai layout custom siap
        splashScreen.setKeepOnScreenCondition { isChecking }

        lifecycleScope.launch {
            // Tampilkan animasi loading sebelum pindah halaman
            delay(1500)

            val token = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
                .getString("USER_TOKEN", null)

            isChecking = false
            val tujuan = if (token.isNullOrEmpty()) {
                LoginActivity::class.java
            } else {
                HomeActivity::class.java
            }
            startActivity(Intent(this@MainActivity, tujuan))
            finish()
        }
    }
}
```

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_09/A09_01_splash_screen_silapor.png`
>
> ![Splash screen SiLapor maroon dengan logo PNG dan ring loading emas-putih berputar](assets/gambar/Aktivitas_09/A09_01_splash_screen_silapor.png)
>
> *Ambil screenshot: Splash screen SiLapor maroon dengan logo PNG dan ring loading emas-putih berputar. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_09/A09_01_splash_screen_silapor.png`.*


#### Langkah 9.2 Halaman register (`activity_register.xml` & `RegisterActivity.kt`)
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

2. Buat file Kotlin baru di `com.example.silapor` bernama **`RegisterActivity.kt`**:

```kotlin
package com.example.silapor

import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.silapor.network.RegisterRequest
import com.example.silapor.network.RetrofitClient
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

#### Langkah 9.3 Halaman login (`activity_login.xml` & `LoginActivity.kt`)

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_09/A09_02_register_akun.png`
>
> ![Halaman register akun SiLapor](assets/gambar/Aktivitas_09/A09_02_register_akun.png)
>
> *Ambil screenshot: Halaman register akun SiLapor. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_09/A09_02_register_akun.png`.*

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
package com.example.silapor

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.silapor.network.LoginRequest
import com.example.silapor.network.RetrofitClient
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

#### Langkah 9.4 Halaman utama/profil dan logout (`activity_home.xml` & `HomeActivity.kt`)

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_09/A09_03_login_berhasil.png`
>
> ![Halaman login SiLapor / proses login berhasil](assets/gambar/Aktivitas_09/A09_03_login_berhasil.png)
>
> *Ambil screenshot: Halaman login SiLapor / proses login berhasil. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_09/A09_03_login_berhasil.png`.*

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

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_09/A09_04_home_profil.png`
>
> ![Halaman profil menampilkan data user dari API](assets/gambar/Aktivitas_09/A09_04_home_profil.png)
>
> *Ambil screenshot: Halaman profil menampilkan data user dari API. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_09/A09_04_home_profil.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_09/A09_05_logout_kembali_login.png`
>
> ![Setelah logout kembali ke halaman login](assets/gambar/Aktivitas_09/A09_05_logout_kembali_login.png)
>
> *Ambil screenshot: Setelah logout kembali ke halaman login. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_09/A09_05_logout_kembali_login.png`.*


---

### 9.5 Pengujian autentikasi
Lakukan pengujian berurutan di bawah ini untuk memastikan seluruh fitur berjalan dengan baik:

| **No** | **Skenario Pengujian** | **Langkah Pengujian** | **Hasil yang Diharapkan** | **Status (✓)** |
|---|---|---|---|---|
| 1 | **Splash Screen** | Jalankan aplikasi pertama kali dari Android Studio. | Splash screen berlatar maroon tampil dengan logo PNG di tengah dan lingkaran loading emas-putih berputar, lalu otomatis berpindah ke Halaman Login. |  |
| 2 | **Register Akun** | Klik *"Belum punya akun? Daftar sekarang"*, isi Nama, Email, & Password, klik **Daftar Sekarang**. | Muncul pesan *"Registrasi berhasil"* dan data tersimpan di tabel `users` MySQL dengan password terenkripsi. |  |
| 3 | **Login Valid** | Masukkan Email & Password yang sudah terdaftar, lalu klik **Masuk**. | Aplikasi berpindah ke Halaman Profil dan menampilkan ID, Nama, dan Email dari database. |  |
| 4 | **Sesi Persisten** | Tutup aplikasi sepenuhnya (*Swipe* dari *Recent Apps*), lalu buka kembali aplikasi. | Aplikasi melewati Halaman Login dan langsung menuju Halaman Profil. |  |
| 5 | **Logout** | Pada Halaman Profil, klik tombol **Logout**. | Token di database berubah menjadi `NULL` dan aplikasi kembali ke Halaman Login. |  |

---

### Troubleshooting
* **Error `Cleartext HTTP traffic not permitted`:** Pastikan atribut `android:usesCleartextTraffic="true"` sudah ditambahkan di dalam tag `<application>` pada `AndroidManifest.xml`.
* **Error `Failed to connect to /10.0.2.2`:** Pastikan modul **Apache** di XAMPP dalam keadaan berjalan (hijau) dan nama folder di `htdocs` tepat bernama `api-android`.
* **Error `Sesi tidak valid` saat mengambil profil:** Beberapa konfigurasi Apache menghapus header `Authorization`. Jika terjadi, tambahkan baris berikut di bagian paling atas file `.htaccess` di dalam folder `api-android`:

```apache
RewriteEngine On
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```

---


### Lanjutan
Fitur autentikasi SiLapor sudah berjalan. Lanjutkan ke **[Aktivitas 10: Backend REST API CRUD Laporan (PHP & MySQL)](Aktivitas_10_Backend_REST_API_CRUD_Laporan_PHP_MySQL_SiLapor.md)** untuk menyiapkan API laporan, lalu ke **Aktivitas 11 dan 12** untuk integrasi CRUD laporan di Android.