# Aktivitas 4 - Mengenal Spinner dan Menampilkan Pilihan

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Mengenal Spinner dan Menampilkan Pilihan |
| **Sub-CPMK** | Sub-CPMK 3 (kode 3.2): Mengonfigurasi `Spinner` dengan `ArrayAdapter` yang bersumber dari `string-array` pada `strings.xml`, menyimpan teks pada resource string, serta menampilkan hasil pilihan melalui event `OnClick`. |
| **Proyek wajib** | `PilihMenu` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Menyiapkan daftar pilihan pada `string-array` di `strings.xml`.
2. Mengonfigurasi `Spinner` dengan `ArrayAdapter` dari resource `string-array`.
3. Membaca item terpilih pada `Spinner` dan memeriksa keadaan belum memilih.
4. Menampilkan hasil pilihan pada `MaterialCardView` dengan judul dan isi terstruktur melalui `setOnClickListener`.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 3 sudah selesai; `EditText`, `Button`, `TextView`, `ConstraintLayout`, dan `MaterialCardView` telah dikenal.
- Android Studio rilis stabil dan satu AVD yang siap digunakan.
- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet untuk mengunduh Gradle dan dependensi pada *sync* pertama.
- Proyek baru bernama `PilihMenu` (template **Empty Views Activity**, bahasa Kotlin, Minimum SDK **API 24**).

---

## A. Konsep: Spinner dan Pilihan Menu

### `Spinner` dan `ArrayAdapter`

`Spinner` menampilkan satu nilai terpilih dan membuka daftar pilihan saat disentuh *user*. Daftar pilihan tidak ditulis satu per satu di layout. Daftar itu dipasok oleh *adapter* yang membaca sumber data. Dengan cara ini, isi daftar dapat diubah tanpa mengubah kode Activity.

1. **`Spinner`** menampilkan nilai terpilih pada satu baris dan membuka daftar saat ditekan.
2. **`ArrayAdapter`** memetakan tiap item sumber data menjadi baris tampilan yang dibaca `Spinner`.
3. **`string-array`** menyimpan daftar pilihan pada resource, sehingga isi dan urutan pilihan berada di luar kode Kotlin.
4. **`setDropDownViewResource`** menentukan tampilan baris pada daftar yang terbuka, misalnya `android.R.layout.simple_spinner_dropdown_item`.

### Menyimpan teks pada `strings.xml`

Seluruh teks tampilan disimpan sebagai resource di `res/values/strings.xml`. Penyimpanan terpusat menjaga teks tetap konsisten dan memudahkan perubahan.

1. **`<string name="...">`** mendefinisikan satu teks bernama, misalnya judul, label, atau isi kartu hasil.
2. **`<string-array name="...">`** mengelompokkan beberapa teks menjadi satu daftar bernama untuk `Spinner`.
3. **`@string/nama`** merujuk resource string dari layout XML.
4. **`R.string.nama` dan `R.array.nama`** merujuk resource dari kode Kotlin.

### Membaca pilihan dan menampilkan hasil

Pilihan pada `Spinner` dapat dibaca saat tombol ditekan. Item terpilih diambil melalui `selectedItem`, lalu diperiksa apakah *user* masih berada pada pilihan awal.

1. **`selectedItem`** mengambil item yang sedang tampil pada `Spinner`.
2. **`selectedItemPosition`** menunjukkan posisi item terpilih; posisi 0 dipakai sebagai penanda belum memilih.
3. **`setOnClickListener`** memasang aksi yang dijalankan saat tombol ditekan.
4. **`MaterialCardView`** menampilkan hasil pilihan dalam kartu yang rapi. Kartu ini memuat judul dan isi terstruktur agar *user* dapat membaca status dan informasi pilihan dengan jelas.

---

## B. Praktikum: Membuat Aplikasi PilihMenu

> Ikuti Aktivitas 4.1 sampai 4.4 secara berurutan dan jangan melompati ✅ checkpoint. `Spinner` menampilkan daftar dengan benar setelah resource, layout, dan adapter terpasang.

### Aktivitas 4.1 - Buat proyek PilihMenu

**Praktikkan:** buat proyek baru bernama `PilihMenu` melalui template **Empty Views Activity** dengan bahasa Kotlin.

1. Dari *Welcome Screen* Android Studio, klik **New Project**; bila jendela utama sudah terbuka, pilih menu **File → New → New Project**.

   ![Dialog New Project](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.1a_dialog_new_project.png)

2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut.

   | Kolom | Nilai |
   |---|---|
   | Name | `PilihMenu` |
   | Package name | `com.example.pilihmenu` |
   | Save location | folder kerja milik sendiri (hindari folder berakar `C:\`) |
   | Language | **Kotlin** |
   | Minimum SDK | **API 24 (Android 7.0)** |
   | Build configuration language | *Kotlin DSL* |

   ![Form inputan proyek PilihMenu](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.1b_form_isian_pilihmenu.png)

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai.

**Catatan:** nama proyek ditulis tanpa spasi. **Package name** memakai huruf kecil seluruhnya.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL`.

**Hasil yang diharapkan:** proses *sync* selesai tanpa *error* dan proyek siap disunting.

![Panel Build menampilkan BUILD SUCCESSFUL](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.1_build_successful.png)

**Gambar 4.1: Panel Build menampilkan BUILD SUCCESSFUL.**

### Aktivitas 4.2 - Siapkan `strings.xml` dan `string-array`

**Praktikkan:** ganti isi `strings.xml` dengan teks tampilan, `string-array` daftar menu, dan teks kartu hasil.

1. Buka `strings.xml` melalui `app/res/values`.
2. Hapus seluruh isi file, lalu salin Listing 4.1 secara persis.
3. Simpan file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">PilihMenu</string>
    <string name="judul_pilih_menu">Pilih Menu Kantin</string>
    <string name="label_menu">Menu</string>
    <string name="tombol_tampil">Tampilkan Pilihan</string>
    <string name="judul_hasil">Hasil Pilihan</string>
    <string name="isi_awal">Status: Belum ada pilihan</string>
    <string name="isi_belum_memilih">Status: Belum memilih\nPesan: Silakan pilih menu terlebih dahulu</string>
    <string name="isi_hasil">Menu terpilih: %1$s\nStatus: Pilihan berhasil ditampilkan</string>

    <string-array name="daftar_menu">
        <item>Pilih menu</item>
        <item>Nasi Goreng</item>
        <item>Mie Ayam</item>
        <item>Soto</item>
        <item>Es Teh</item>
    </string-array>
</resources>
```

**Listing 4.1: `strings.xml` berisi teks tampilan, teks kartu hasil, dan `string-array` daftar menu.**

**Penjelasan Listing 4.1:**

1. `app_name`, `judul_pilih_menu`, `label_menu`, dan `tombol_tampil` menyimpan teks yang dipakai pada layout.
2. `judul_hasil` menyimpan judul kartu hasil.
3. `isi_awal`, `isi_belum_memilih`, dan `isi_hasil` menyimpan isi kartu dalam bentuk terstruktur (status, pesan, dan menu terpilih).
4. `isi_hasil` memakai penanda `%1$s` untuk menampilkan nama menu yang dipilih *user*.
5. `daftar_menu` adalah `string-array` sumber data `Spinner`; item pertama `Pilih menu` berada pada posisi 0 sebagai penanda belum memilih.

> ✅ **Checkpoint:** file `strings.xml` tersimpan tanpa tanda *error* merah pada editor.

![Isi strings.xml dengan string-array daftar_menu](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.2_strings_daftar_menu.png)

**Gambar 4.2: Isi strings.xml dengan string-array daftar_menu.**

### Aktivitas 4.3 - Susun layout

**Praktikkan:** ganti isi `activity_main.xml` dengan layout `ConstraintLayout` yang memuat `Spinner`, `Button`, dan `MaterialCardView` hasil.

1. Buka `activity_main.xml` melalui `app/res/layout`, lalu pilih tab **Code** atau **Split**.
2. Hapus seluruh isi file, lalu salin Listing 4.2 secara persis.
3. Simpan file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:id="@+id/main"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:padding="16dp"
    tools:context=".MainActivity">

    <TextView
        android:id="@+id/teksJudul"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:text="@string/judul_pilih_menu"
        android:textSize="20sp"
        android:textStyle="bold"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <TextView
        android:id="@+id/labelMenu"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:text="@string/label_menu"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/teksJudul" />

    <Spinner
        android:id="@+id/spinnerMenu"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/labelMenu" />

    <Button
        android:id="@+id/tombolTampil"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:text="@string/tombol_tampil"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/spinnerMenu" />

    <com.google.android.material.card.MaterialCardView
        android:id="@+id/kartuHasil"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        app:cardCornerRadius="12dp"
        app:cardElevation="2dp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/tombolTampil">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:padding="16dp">

            <TextView
                android:id="@+id/teksJudulHasil"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:text="@string/judul_hasil"
                android:textSize="16sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/teksIsiHasil"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:text="@string/isi_awal" />
        </LinearLayout>
    </com.google.android.material.card.MaterialCardView>

</androidx.constraintlayout.widget.ConstraintLayout>
```

**Listing 4.2: Layout `activity_main.xml` dengan `Spinner`, `Button`, dan `MaterialCardView` hasil.**

**Penjelasan Listing 4.2:**

1. `ConstraintLayout` sebagai root menyusun komponen secara vertikal melalui *constraint* `app:layout_constraintTop_toTopOf` dan `app:layout_constraintTop_toBottomOf`.
2. Root memakai `xmlns:app`, `xmlns:tools`, `android:id="@+id/main"`, dan `tools:context=".MainActivity"` agar atribut dan pratinjau dikenali dengan benar.
3. `TextView`, `Spinner`, dan `MaterialCardView` memakai lebar `0dp` dengan batas kiri dan kanan ke induk (`app:layout_constraintStart_toStartOf` dan `app:layout_constraintEnd_toEndOf`) agar mengikuti lebar layar.
4. `Spinner` (`spinnerMenu`) dan `Button` (`tombolTampil`) menangani pemilihan dan aksi menampilkan hasil.
5. `MaterialCardView` (`kartuHasil`) memuat judul (`teksJudulHasil`) dan isi (`teksIsiHasil`) secara terstruktur; susunan di dalam kartu memakai `LinearLayout` vertikal agar tetap rapi.

> ✅ **Checkpoint:** pratinjau layout menampilkan judul, label, `Spinner`, tombol, dan kartu hasil tanpa atribut merah.

![Pratinjau layout PilihMenu pada tab Split](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.3_layout_pilihmenu.png)

**Gambar 4.3: Pratinjau layout PilihMenu pada tab Split.**

### Aktivitas 4.4 - Pasang adapter dan tampilkan pilihan

**Praktikkan:** ganti isi `MainActivity.kt` agar `Spinner` membaca `daftar_menu` dan tombol menampilkan pilihan pada kartu hasil.

1. Buka `MainActivity.kt` melalui `app/java/com.example.pilihmenu`.
2. Hapus seluruh isi file, lalu salin Listing 4.3 secara persis.
3. Simpan file, lalu jalankan aplikasi pada AVD melalui tombol **Run ▶**.
4. Ketuk `Spinner`, pilih salah satu menu, lalu tekan tombol **Tampilkan Pilihan**.
5. Uji juga kondisi tanpa memilih menu dengan membiarkan pilihan pada `Pilih menu`, lalu tekan tombol.

```kotlin
package com.example.pilihmenu

import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.Spinner
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val spinnerMenu = findViewById<Spinner>(R.id.spinnerMenu)
        val tombolTampil = findViewById<Button>(R.id.tombolTampil)
        val teksJudulHasil = findViewById<TextView>(R.id.teksJudulHasil)
        val teksIsiHasil = findViewById<TextView>(R.id.teksIsiHasil)

        teksJudulHasil.text = getString(R.string.judul_hasil)
        teksIsiHasil.text = getString(R.string.isi_awal)

        val adapterMenu = ArrayAdapter.createFromResource(
            this,
            R.array.daftar_menu,
            android.R.layout.simple_spinner_item
        )
        adapterMenu.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        spinnerMenu.adapter = adapterMenu

        tombolTampil.setOnClickListener {
            if (spinnerMenu.selectedItemPosition == 0) {
                teksIsiHasil.text = getString(R.string.isi_belum_memilih)
            } else {
                val pilihan = spinnerMenu.selectedItem.toString()
                teksIsiHasil.text = getString(R.string.isi_hasil, pilihan)
            }
        }
    }
}
```

**Listing 4.3: `MainActivity.kt` dengan `ArrayAdapter` dan `setOnClickListener` pada tombol.**

**Penjelasan Listing 4.3:**

1. `findViewById` menghubungkan variabel Kotlin dengan `Spinner`, `Button`, `teksJudulHasil`, dan `teksIsiHasil` pada layout.
2. `teksJudulHasil` dan `teksIsiHasil` diisi teks awal dari resource agar kartu hasil menampilkan judul dan status awal yang jelas.
3. `ArrayAdapter.createFromResource` membuat adapter dari `R.array.daftar_menu`, lalu dipasang ke `spinnerMenu` agar daftar menu tampil.
4. `setOnClickListener` memeriksa `selectedItemPosition`: jika bernilai 0, isi kartu menampilkan status belum memilih beserta pesan; jika tidak, `selectedItem` dibaca dan ditampilkan sebagai menu terpilih dengan status berhasil.
5. Seluruh teks kartu diambil dari `strings.xml`, termasuk `isi_hasil` yang mengisi nama menu melalui `getString`.

![Daftar Spinner menampilkan pilihan menu](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.4_dropdown_spinner.png)

**Gambar 4.4: Daftar Spinner menampilkan pilihan menu.**

**Hasil yang diharapkan:** `Spinner` menampilkan daftar menu saat diketuk. Saat *user* memilih menu selain `Pilih menu` lalu menekan tombol, kartu hasil menampilkan judul dan isi terstruktur yang memuat menu terpilih beserta status. Saat pilihan masih `Pilih menu`, kartu hasil menampilkan status belum memilih beserta pesan.

```text
Contoh isi kartu saat memilih Nasi Goreng:
Judul: Hasil Pilihan
Isi:
Menu terpilih: Nasi Goreng
Status: Pilihan berhasil ditampilkan
```

![Kartu hasil menampilkan pilihan menu dengan judul dan isi terstruktur](assets/gambar/Aktivitas_04_Mengenal_Spinner/4.5_hasil_pilihan.png)

**Gambar 4.5: Kartu hasil menampilkan pilihan menu dengan judul dan isi terstruktur.**

> ✅ **Checkpoint:** daftar `Spinner` dapat dibuka, kartu hasil menampilkan menu terpilih dengan judul dan isi terstruktur, dan kartu menampilkan pesan saat pilihan masih pada item pertama.

---

## C. Latihan mandiri

Kerjakan sendiri pada proyek `PilihMenu` yang sama. Tambahkan `Spinner` untuk jumlah porsi sesuai **hasil yang diharapkan** berikut, lalu pastikan seluruh **kriteria selesai** terpenuhi.

**Hasil yang diharapkan:** Aplikasi menampilkan dua `Spinner`, yaitu menu dan jumlah porsi. Saat tombol ditekan, kartu hasil menampilkan menu terpilih dan jumlah porsi, atau pesan belum memilih, secara terstruktur pada `MaterialCardView`. Latihan ini tidak menggunakan `Toast`.

1. Buka `strings.xml`, lalu tambahkan resource untuk jumlah porsi dan perbarui teks kartu hasil.
   - Tambahkan label `label_porsi` dengan nilai `Jumlah porsi`.
   - Tambahkan `string-array` bernama `daftar_porsi` berisi `Pilih porsi`, `1 porsi`, `2 porsi`, dan `3 porsi`. Item pertama berada pada posisi 0 sebagai penanda belum memilih.
   - Ganti `isi_belum_memilih` menjadi dua resource terpisah, misalnya `isi_belum_memilih_menu` berisi `Status: Belum memilih\nPesan: Silakan pilih menu terlebih dahulu` dan `isi_belum_memilih_porsi` berisi `Status: Belum memilih\nPesan: Silakan pilih jumlah porsi terlebih dahulu`.
   - Ubah `isi_hasil` menjadi `Menu terpilih: %1$s\nJumlah porsi: %2$s\nStatus: Pilihan berhasil ditampilkan` agar kartu menampilkan menu dan porsi.
2. Buka `activity_main.xml`, lalu tambahkan satu `TextView` label porsi dan satu `Spinner` dengan id `spinnerPorsi` di antara `spinnerMenu` dan `tombolTampil`. Atur *constraint* agar urutan tampilan tetap rapi, lalu sesuaikan *constraint* `tombolTampil` agar berada di bawah `spinnerPorsi`.
3. Buka `MainActivity.kt`, lalu hubungkan `spinnerPorsi` melalui `findViewById` dan pasang `ArrayAdapter` dari `R.array.daftar_porsi`. Pada `setOnClickListener`, periksa pilihan *user*: jika `spinnerMenu.selectedItemPosition == 0`, tampilkan `isi_belum_memilih_menu` pada `teksIsiHasil`; jika `spinnerPorsi.selectedItemPosition == 0`, tampilkan `isi_belum_memilih_porsi`; jika keduanya valid, ambil kedua pilihan dengan `selectedItem.toString()` dan tampilkan ke kartu melalui `getString(R.string.isi_hasil, menu, porsi)`.

**Kriteria selesai:**

1. `strings.xml` memuat `label_porsi`, `daftar_porsi`, dan teks kartu terstruktur untuk menu, jumlah porsi, serta keadaan belum memilih.
2. Layout menampilkan dua `Spinner` (`spinnerMenu` dan `spinnerPorsi`) yang tertata rapi.
3. Kedua `Spinner` memakai `ArrayAdapter` dari `R.array.daftar_menu` dan `R.array.daftar_porsi`.
4. Kartu hasil menampilkan judul yang jelas serta isi terstruktur untuk pilihan valid dan untuk keadaan belum memilih, tanpa menggunakan `Toast`.
5. Tangkapan layar hasil uji disimpan sebagai bukti pengerjaan.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada AVD atau perangkat yang digunakan. Tanda ✗ berarti langkah terkait diperbaiki sebelum melanjutkan.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Proyek dan *sync* (Aktivitas 4.1) | Panel **Build** menampilkan `BUILD SUCCESSFUL` | | |
| 2 | Resource string dan array (Aktivitas 4.2) | `strings.xml` berisi teks tampilan, teks kartu hasil, dan `daftar_menu` tanpa tanda merah | | |
| 3 | Layout (Aktivitas 4.3) | `Spinner`, `Button`, dan `MaterialCardView` hasil tampil pada layar | | |
| 4 | Adapter dan pilihan valid (Aktivitas 4.4) | Daftar `Spinner` terbuka dan kartu hasil menampilkan menu terpilih dengan isi terstruktur | | |
| 5 | Pilihan belum dipilih (Aktivitas 4.4) | Kartu hasil menampilkan status belum memilih beserta pesan saat item pertama dipilih | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 4.1 sampai 4.4 selesai dengan ✅ | |
| 2 | Seluruh teks dan `string-array` berada pada `strings.xml` | |
| 3 | `Spinner` memakai `ArrayAdapter` dari `R.array.daftar_menu` | |
| 4 | Tombol menampilkan hasil pada kartu dengan judul dan isi terstruktur serta menangani keadaan belum memilih | |
| 5 | Luaran disiapkan: ZIP proyek `PilihMenu` dan laporan PDF berisi tangkapan layar hasil uji serta kendala dan solusi | |
