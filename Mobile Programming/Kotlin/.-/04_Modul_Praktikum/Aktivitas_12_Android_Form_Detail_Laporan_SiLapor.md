# Aktivitas 12 - Form, Detail, Ubah, dan Hapus Laporan Android SiLapor

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Form, Detail, Ubah, dan Hapus Laporan Android SiLapor |
| **Sub-CPMK** | Sub-CPMK 10 (kode 5.2): Mengimplementasikan tambah, ubah, dan hapus data serta mengevaluasi alur CRUD end-to-end pada aplikasi Android. |
| **Proyek wajib** | `SiLapor` (lanjutan) |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Membuat form tambah dan ubah laporan pada aplikasi Android.
2. Membuat halaman detail laporan serta fitur hapus dengan konfirmasi.
3. Menghubungkan operasi tambah/ubah/hapus ke endpoint CRUD laporan.
4. Menguji alur CRUD laporan end-to-end (Android, API, dan MySQL).

## 2. Prasyarat, bahan & persiapan

- Aktivitas 7-11 selesai.
- Halaman daftar laporan (`LaporanActivity`) sudah dapat dibuka dari `HomeActivity`.
- Endpoint API laporan (`/api-android/laporan/*.php`) sudah berjalan.
- Android Studio, emulator/perangkat, XAMPP, dan koneksi ke server lokal tersedia.

---

## A. Konsep: Alur CRUD End-to-End

Aktivitas ini melengkapi fitur CRUD SiLapor pada sisi Android. Data dikirim/diambil melalui Retrofit ke API PHP, lalu disimpan di MySQL.

```text
Daftar -> Tambah (POST create) -> Daftar
Daftar -> Detail (GET detail) -> Ubah (POST update) / Hapus (POST delete)
```

1. **Form tambah/ubah** memakai layar yang sama dengan mode berbeda berdasarkan `LAPORAN_ID`.
2. **Detail** menampilkan data satu laporan dan menyediakan aksi ubah/hapus.
3. **Konfirmasi hapus** mencegah penghapusan tanpa persetujuan *user*.
4. **Refresh data** dilakukan saat kembali ke daftar/detail agar tampilan sesuai kondisi server.

---

## B. Praktikum: Melengkapi CRUD Laporan Android

### 12.1 Halaman tambah dan ubah laporan (Create/Update)

Halaman ini dipakai untuk dua fungsi sekaligus: **tambah** (jika tidak ada `LAPORAN_ID`) dan **ubah** (jika ada `LAPORAN_ID`).

#### Langkah 12.1.1 Layout form laporan (`activity_form_laporan.xml`)
Buat file layout baru **`res/layout/activity_form_laporan.xml`**:

```xml
<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="24dp">

        <TextView
            android:id="@+id/tvFormTitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginBottom="20dp"
            android:text="Tambah Laporan"
            android:textSize="22sp"
            android:textStyle="bold" />

        <EditText
            android:id="@+id/etJudul"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:hint="Judul laporan"
            android:inputType="textCapSentences" />

        <EditText
            android:id="@+id/etIsi"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:gravity="top"
            android:hint="Isi laporan"
            android:inputType="textMultiLine"
            android:minLines="4" />

        <EditText
            android:id="@+id/etTanggal"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:hint="Tanggal (YYYY-MM-DD), kosongkan untuk hari ini"
            android:inputType="date" />

        <Button
            android:id="@+id/btnSimpanLaporan"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:text="Simpan" />

        <ProgressBar
            android:id="@+id/pbForm"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="center"
            android:layout_marginTop="16dp"
            android:visibility="gone" />

    </LinearLayout>
</ScrollView>
```

#### Langkah 12.1.2 Logika form laporan (`FormLaporanActivity.kt`)
Buka file **`FormLaporanActivity.kt`** (stub dari Aktivitas 11), lalu **ganti seluruh isinya** dengan kode berikut:

```kotlin
package com.example.silapor

import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.silapor.network.LaporanRequest
import com.example.silapor.network.RetrofitClient
import kotlinx.coroutines.launch

class FormLaporanActivity : AppCompatActivity() {

    private var laporanId: Int = -1

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_form_laporan)

        val tvFormTitle = findViewById<TextView>(R.id.tvFormTitle)
        val etJudul = findViewById<EditText>(R.id.etJudul)
        val etIsi = findViewById<EditText>(R.id.etIsi)
        val etTanggal = findViewById<EditText>(R.id.etTanggal)
        val btnSimpan = findViewById<Button>(R.id.btnSimpanLaporan)
        val progressBar = findViewById<ProgressBar>(R.id.pbForm)

        laporanId = intent.getIntExtra("LAPORAN_ID", -1)
        val isEdit = laporanId != -1

        if (isEdit) {
            tvFormTitle.text = "Ubah Laporan"
            btnSimpan.text = "Perbarui"
            etJudul.setText(intent.getStringExtra("LAPORAN_JUDUL") ?: "")
            etIsi.setText(intent.getStringExtra("LAPORAN_ISI") ?: "")
            etTanggal.setText(intent.getStringExtra("LAPORAN_TANGGAL") ?: "")
        } else {
            tvFormTitle.text = "Tambah Laporan"
            btnSimpan.text = "Simpan"
        }

        btnSimpan.setOnClickListener {
            val judul = etJudul.text.toString().trim()
            val isi = etIsi.text.toString().trim()
            val tanggalInput = etTanggal.text.toString().trim()
            val tanggal = tanggalInput.ifEmpty { null }

            if (judul.isEmpty() || isi.isEmpty()) {
                Toast.makeText(this, "Judul dan isi wajib diisi", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val token = getSharedPreferences("APP_SESSION", MODE_PRIVATE)
                .getString("USER_TOKEN", "") ?: ""

            if (token.isEmpty()) {
                Toast.makeText(this, "Sesi tidak valid, silakan login ulang", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            progressBar.visibility = View.VISIBLE
            btnSimpan.isEnabled = false

            lifecycleScope.launch {
                try {
                    if (isEdit) {
                        val tanggalWajib = tanggal ?: run {
                            Toast.makeText(this@FormLaporanActivity, "Tanggal wajib diisi saat mengubah laporan", Toast.LENGTH_SHORT).show()
                            progressBar.visibility = View.GONE
                            btnSimpan.isEnabled = true
                            return@launch
                        }
                        val response = RetrofitClient.instance.updateLaporan(
                            "Bearer $token",
                            LaporanRequest(id = laporanId, judul = judul, isi = isi, tanggal = tanggalWajib)
                        )
                        val body = response.body()
                        if (response.isSuccessful && body != null && body.status) {
                            Toast.makeText(this@FormLaporanActivity, body.message, Toast.LENGTH_SHORT).show()
                            finish()
                        } else {
                            Toast.makeText(this@FormLaporanActivity, body?.message ?: "Gagal memperbarui laporan", Toast.LENGTH_SHORT).show()
                        }
                    } else {
                        val response = RetrofitClient.instance.createLaporan(
                            "Bearer $token",
                            LaporanRequest(judul = judul, isi = isi, tanggal = tanggal)
                        )
                        val body = response.body()
                        if (response.isSuccessful && body != null && body.status) {
                            Toast.makeText(this@FormLaporanActivity, body.message, Toast.LENGTH_SHORT).show()
                            finish()
                        } else {
                            Toast.makeText(this@FormLaporanActivity, body?.message ?: "Gagal membuat laporan", Toast.LENGTH_SHORT).show()
                        }
                    }
                } catch (e: Exception) {
                    Toast.makeText(this@FormLaporanActivity, "Error: ${e.message}", Toast.LENGTH_LONG).show()
                } finally {
                    progressBar.visibility = View.GONE
                    btnSimpan.isEnabled = true
                }
            }
        }
    }
}
```

> **Catatan:** Saat tambah laporan, field tanggal boleh dikosongkan karena server akan mengisi tanggal hari ini. Saat ubah laporan, tanggal diisi dari data lama dan dikirim kembali.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_12/A12_01_form_tambah_laporan.png`
>
> ![Form tambah laporan (mode Tambah)](assets/gambar/Aktivitas_12/A12_01_form_tambah_laporan.png)
>
> *Ambil screenshot: Form tambah laporan (mode Tambah). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_12/A12_01_form_tambah_laporan.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_12/A12_03_form_ubah_laporan.png`
>
> ![Form ubah laporan (mode Ubah, data terisi)](assets/gambar/Aktivitas_12/A12_03_form_ubah_laporan.png)
>
> *Ambil screenshot: Form ubah laporan (mode Ubah, data terisi). Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_12/A12_03_form_ubah_laporan.png`.*


---

### 12.2 Halaman detail dan hapus laporan (Read Detail/Delete)

#### Langkah 12.2.1 Layout detail laporan (`activity_detail_laporan.xml`)
Buat file layout baru **`res/layout/activity_detail_laporan.xml`**:

```xml
<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="24dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginBottom="16dp"
            android:text="Detail Laporan"
            android:textSize="22sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvDetailJudul"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Judul"
            android:textColor="#212121"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvDetailTanggal"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:text="Tanggal"
            android:textColor="#757575"
            android:textSize="14sp" />

        <TextView
            android:id="@+id/tvDetailIsi"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:text="Isi laporan"
            android:textColor="#424242"
            android:textSize="16sp" />

        <ProgressBar
            android:id="@+id/pbDetail"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="center"
            android:layout_marginTop="16dp"
            android:visibility="gone" />

        <Button
            android:id="@+id/btnEditLaporan"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="24dp"
            android:text="Edit Laporan" />

        <Button
            android:id="@+id/btnHapusLaporan"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:backgroundTint="#D32F2F"
            android:text="Hapus Laporan" />

    </LinearLayout>
</ScrollView>
```

#### Langkah 12.2.2 Logika detail laporan (`DetailLaporanActivity.kt`)
Buka file **`DetailLaporanActivity.kt`** (stub dari Aktivitas 11), lalu **ganti seluruh isinya** dengan kode berikut:

```kotlin
package com.example.silapor

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.silapor.network.LaporanData
import com.example.silapor.network.LaporanRequest
import com.example.silapor.network.RetrofitClient
import kotlinx.coroutines.launch

class DetailLaporanActivity : AppCompatActivity() {

    private var laporanId: Int = -1
    private var currentLaporan: LaporanData? = null

    private lateinit var tvJudul: TextView
    private lateinit var tvTanggal: TextView
    private lateinit var tvIsi: TextView
    private lateinit var progressBar: ProgressBar

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_detail_laporan)

        tvJudul = findViewById(R.id.tvDetailJudul)
        tvTanggal = findViewById(R.id.tvDetailTanggal)
        tvIsi = findViewById(R.id.tvDetailIsi)
        progressBar = findViewById(R.id.pbDetail)
        val btnEdit = findViewById<Button>(R.id.btnEditLaporan)
        val btnHapus = findViewById<Button>(R.id.btnHapusLaporan)

        laporanId = intent.getIntExtra("LAPORAN_ID", -1)
        if (laporanId == -1) {
            Toast.makeText(this, "ID laporan tidak valid", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        btnEdit.setOnClickListener {
            val laporan = currentLaporan ?: return@setOnClickListener
            val intent = Intent(this, FormLaporanActivity::class.java)
            intent.putExtra("LAPORAN_ID", laporan.id)
            intent.putExtra("LAPORAN_JUDUL", laporan.judul)
            intent.putExtra("LAPORAN_ISI", laporan.isi)
            intent.putExtra("LAPORAN_TANGGAL", laporan.tanggal)
            startActivity(intent)
        }

        btnHapus.setOnClickListener {
            AlertDialog.Builder(this)
                .setTitle("Hapus Laporan")
                .setMessage("Yakin ingin menghapus laporan ini?")
                .setPositiveButton("Hapus") { _, _ -> hapusLaporan() }
                .setNegativeButton("Batal", null)
                .show()
        }
    }

    override fun onResume() {
        super.onResume()
        muatDetail()
    }

    private fun token(): String {
        return getSharedPreferences("APP_SESSION", MODE_PRIVATE)
            .getString("USER_TOKEN", "") ?: ""
    }

    private fun muatDetail() {
        val token = token()
        if (token.isEmpty()) {
            Toast.makeText(this, "Sesi tidak valid", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        progressBar.visibility = View.VISIBLE
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.instance.getLaporanDetail("Bearer $token", laporanId)
                val body = response.body()
                val data = body?.data

                if (response.isSuccessful && body != null && body.status && data != null) {
                    currentLaporan = data
                    tvJudul.text = data.judul
                    tvTanggal.text = "Tanggal: ${data.tanggal}"
                    tvIsi.text = data.isi
                } else {
                    Toast.makeText(this@DetailLaporanActivity, body?.message ?: "Laporan tidak ditemukan", Toast.LENGTH_SHORT).show()
                    finish()
                }
            } catch (e: Exception) {
                Toast.makeText(this@DetailLaporanActivity, "Gagal memuat detail: ${e.message}", Toast.LENGTH_LONG).show()
            } finally {
                progressBar.visibility = View.GONE
            }
        }
    }

    private fun hapusLaporan() {
        val token = token()
        progressBar.visibility = View.VISIBLE
        lifecycleScope.launch {
            try {
                val response = RetrofitClient.instance.deleteLaporan(
                    "Bearer $token",
                    LaporanRequest(id = laporanId, judul = "", isi = "")
                )
                val body = response.body()
                if (response.isSuccessful && body != null && body.status) {
                    Toast.makeText(this@DetailLaporanActivity, body.message, Toast.LENGTH_SHORT).show()
                    finish()
                } else {
                    Toast.makeText(this@DetailLaporanActivity, body?.message ?: "Gagal menghapus laporan", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                Toast.makeText(this@DetailLaporanActivity, "Error: ${e.message}", Toast.LENGTH_LONG).show()
            } finally {
                progressBar.visibility = View.GONE
            }
        }
    }
}
```

> **Catatan:** Detail dimuat ulang di `onResume()` agar setelah edit, data terbaru langsung tampil.

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_12/A12_02_detail_laporan.png`
>
> ![Halaman detail laporan](assets/gambar/Aktivitas_12/A12_02_detail_laporan.png)
>
> *Ambil screenshot: Halaman detail laporan. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_12/A12_02_detail_laporan.png`.*

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_12/A12_04_konfirmasi_hapus_laporan.png`
>
> ![Dialog konfirmasi hapus laporan](assets/gambar/Aktivitas_12/A12_04_konfirmasi_hapus_laporan.png)
>
> *Ambil screenshot: Dialog konfirmasi hapus laporan. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_12/A12_04_konfirmasi_hapus_laporan.png`.*


---

### 12.3 Registrasi Activity di manifest

#### Langkah 12.3.1 Memperbarui `AndroidManifest.xml`
Buka `AndroidManifest.xml`, lalu tambahkan 3 Activity baru di dalam tag `<application>` (di bawah `HomeActivity`):

> **Catatan:** Tambahkan baris activity secara manual seperti di bawah. Jangan membuat ulang lewat wizard **New > Empty Views Activity** untuk nama yang sama agar tidak terjadi duplikasi entri di manifest/layout.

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
        <activity android:name=".LaporanActivity" android:exported="false" />
        <activity android:name=".FormLaporanActivity" android:exported="false" />
        <activity android:name=".DetailLaporanActivity" android:exported="false" />

    </application>
</manifest>
```

---

### 12.4 Pengujian CRUD end-to-end

Pastikan backend Aktivitas 10 aktif (`XAMPP` Apache+MySQL, endpoint laporan bisa diakses). Lakukan pengujian berurutan:

| **No** | **Skenario Pengujian** | **Langkah Pengujian** | **Hasil yang Diharapkan** | **Status (✓)** |
|---|---|---|---|---|
| 1 | **Buka daftar laporan** | Login, lalu klik tombol **Lihat Laporan** di halaman profil. | Halaman daftar laporan terbuka; jika belum ada data tampil pesan "Belum ada laporan". |  |
| 2 | **Tambah laporan** | Klik **+ Tambah Laporan**, isi judul & isi, kosongkan tanggal, klik **Simpan**. | Muncul pesan berhasil, kembali ke daftar, laporan baru tampil (tanggal terisi otomatis). |  |
| 3 | **List laporan tampil** | Buka kembali halaman daftar laporan. | Laporan yang baru dibuat muncul di RecyclerView (judul, tanggal, ringkasan isi). |  |
| 4 | **Detail laporan** | Klik salah satu item laporan di daftar. | Halaman detail menampilkan judul, tanggal, dan isi lengkap sesuai data. |  |
| 5 | **Ubah laporan** | Di halaman detail klik **Edit Laporan**, ubah judul/isi/tanggal, klik **Perbarui**. | Muncul pesan berhasil, detail menampilkan data yang sudah diperbarui. |  |
| 6 | **Hapus laporan** | Di halaman detail klik **Hapus Laporan**, konfirmasi **Hapus**. | Muncul pesan berhasil, kembali ke daftar, laporan hilang dari list. |  |
| 7 | **Isolasi data per user** | Login dengan akun berbeda, buka daftar laporan. | Hanya menampilkan laporan milik akun tersebut (tidak menampilkan laporan akun lain). |  |
| 8 | **Validasi form** | Klik **Simpan** saat judul/isi kosong. | Muncul pesan "Judul dan isi wajib diisi", data tidak terkirim. |  |

> 📸 **Screenshot (tempel gambar asli di sini):** `assets/gambar/Aktivitas_12/A12_05_hasil_akhir_crud.png`
>
> ![Hasil akhir daftar laporan setelah uji CRUD berhasil](assets/gambar/Aktivitas_12/A12_05_hasil_akhir_crud.png)
>
> *Ambil screenshot: Hasil akhir daftar laporan setelah uji CRUD berhasil. Simpan/timpa file dengan nama yang sama di `assets/gambar/Aktivitas_12/A12_05_hasil_akhir_crud.png`.*


---

### Troubleshooting
* **Daftar kosong tapi data ada di DB:** Pastikan token login masih valid dan request memakai header `Authorization: Bearer <token>` (cek `getLaporanList` dipanggil dengan token).
* **Error `401 Token tidak ditemukan/tidak valid`:** Login ulang untuk mendapatkan token baru; pastikan `.htaccess` di `api-android` sudah meneruskan header `Authorization` (lihat Aktivitas 7).
* **Error `Failed to connect to /10.0.2.2`:** Pastikan Apache XAMPP aktif dan `BASE_URL` di `RetrofitClient.kt` sesuai (emulator: `10.0.2.2`, HP fisik: IP laptop).
* **Data tidak refresh setelah tambah/edit/hapus:** Pastikan pemuatan data ada di `onResume()` (sudah diterapkan pada `LaporanActivity` dan `DetailLaporanActivity`).
* **Error `Unresolved reference` pada `Laporan...`:** Pastikan model dan fungsi endpoint sudah ditambahkan di `ApiModels.kt` dan `ApiService.kt`, lalu lakukan **Sync Gradle**.


### Penutup
Rangkaian Aktivitas 7–12 selesai. Aplikasi **SiLapor** kini memiliki:
- Backend autentikasi & CRUD laporan (PHP/MySQL) dengan struktur `api-android/user/` dan `api-android/laporan/`.
- Aplikasi Android (Kotlin + XML + Retrofit) untuk splash, autentikasi, sesi token, dan CRUD laporan per pengguna.

