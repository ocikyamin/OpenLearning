# Aktivitas 3 - Form Pendaftaran Donor Darah dan Validasi Inputan

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Form Pendaftaran Donor Darah dan Validasi Inputan |
| **Sub-CPMK** | Sub-CPMK 3 (kode 3.2): Merancang Form Inputan pada ConstraintLayout dengan EditText yang memiliki inputType, hint, dan batas panjang sesuai kebutuhan; menerapkan validasi inputan wajib dan format beserta pesan kesalahan yang jelas; serta menguji tampilan pada variasi ukuran layar dan kondisi papan ketik aktif. |
| **Proyek wajib** | `DonorDarah` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Merancang Form Inputan minimal 5 kolom pada `ConstraintLayout` di dalam `ScrollView` dengan `EditText` yang memakai *inputType*, *hint*, dan batas panjang sesuai kebutuhan.
2. Menerapkan `RadioButton` di dalam `RadioGroup` untuk pilihan tunggal dan `CheckBox` untuk pilihan ganda pada Form pendaftaran donor darah.
3. Mengatur tata letak komponen Form menggunakan `ConstraintLayout`, `RelativeLayout`, dan `TableLayout` dengan atribut penataan posisi.
4. Menyajikan ringkasan pendaftaran pada `MaterialCardView` setelah seluruh inputan lolos validasi.
5. Menerapkan validasi inputan wajib, format, dan rentang nilai dengan `setError` serta pesan kesalahan yang spesifik bagi *user*.
6. Menguji Form UI pada variasi ukuran layar dan kondisi papan ketik aktif.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 2 (ProfilDiri) sudah selesai; struktur proyek, *lifecycle* Activity, `ImageView`, dan `LinearLayout` telah dikenal.
- Android Studio rilis stabil dan satu AVD yang siap digunakan.
- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet untuk unduhan Gradle dan dependensi pada *sync* pertama.
- Proyek baru bernama `DonorDarah` (template **Empty Views Activity**, bahasa Kotlin).
- Aplikasi tangkapan layar untuk bukti uji.

---

## A. Konsep: Komponen Form, Tata Letak, dan Validasi Inputan

### Komponen Form Inputan dan atribut Inputan

`EditText` adalah komponen UI yang menerima Inputan teks dari *user*. Setiap `EditText` membutuhkan atribut `id` agar dapat diakses dari kode Kotlin, atribut `hint` sebagai petunjuk inputan, serta atribut `inputType` yang menentukan papan ketik dan filter Inputan yang ditampilkan sistem. Kesalahan pada atribut ini membuat papan ketik yang muncul tidak sesuai kebutuhan kolom.

1. **`inputType`** menentukan jenis Inputan yang diizinkan, misalnya `textEmailAddress` pada kolom email, `phone` pada nomor telepon, `number` pada kolom angka, dan `textPassword` pada sandi.
2. **`hint`** menampilkan teks samar di dalam `EditText` sebelum *user* mengetik, sehingga *user* tahu inputan yang diharapkan pada setiap kolom.
3. **`maxLength`** membatasi jumlah karakter maksimum yang dapat diketik, misalnya 10 karakter untuk NIM atau 3 karakter untuk berat badan.
4. **`textSize` dan `textColor`** mengatur ukuran dan warna teks yang diketik *user* dalam `EditText`.
5. **`imeOptions`** menentukan tombol aksi pada papan ketik, misalnya `actionNext` agar *user* berpindah ke kolom berikutnya tanpa menutup papan ketik.

### Pilihan tunggal dan pilihan ganda: `RadioButton` dan `CheckBox`

`RadioButton` dan `CheckBox` sama-sama turunan `CompoundButton`, tetapi aturan pilihannya berbeda. `RadioButton` harus berada di dalam `RadioGroup` agar hanya satu pilihan yang aktif, sedangkan `CheckBox` berdiri sendiri dan dapat aktif bersamaan. Form pendaftaran donor darah memakai keduanya: golongan darah hanya boleh satu, sedangkan syarat donor dicentang satu per satu.

1. **`RadioGroup`** mengelompokkan `RadioButton` dan menyimpan id pilihan aktif pada `checkedRadioButtonId`.
2. **`RadioButton`** dipakai untuk pilihan yang saling eksklusif, misalnya golongan darah A, B, AB, atau O.
3. **`CheckBox`** dipakai untuk pilihan yang boleh lebih dari satu, misalnya syarat sudah makan, tidur cukup, dan tidak sedang flu.
4. **`isChecked`** membaca status setiap `CheckBox`, sedangkan `checkedRadioButtonId` bernilai `-1` bila belum ada pilihan.

### Tata letak Form: `ConstraintLayout`, `RelativeLayout`, `TableLayout`, dan `ScrollView`

`ConstraintLayout` adalah `ViewGroup` yang menyusun komponen melalui batasan relatif (*constraint*) terhadap induk atau komponen lain. Komponen yang hanya memakai satu batasan mudah bergeser ketika layar berputar. Setiap komponen minimal memerlukan batasan horizontal dan vertikal agar tidak menyebar atau tumpang tindih saat layar berputar.

1. **`startToStartOf` dan `endToEndOf`** menetapkan batasan horizontal antara sisi kiri dan kanan komponen dengan komponen referensi.
2. **`topToBottomOf` dan `bottomToTopOf`** menetapkan batasan vertikal antara bagian atas dan bawah komponen dengan komponen referensi.
3. **`bias`** menentukan posisi relatif komponen dalam rentang 0,0 sampai 1,0 saat dua batasan berseberangan dipenuhi.
4. **`chainStyle`** mengatur pengelompokan komponen dalam *chain* agar jarak antar komponen konsisten.

`RelativeLayout` adalah alternatif tata letak yang menata posisi komponen relatif terhadap induk atau komponen lain melalui atribut `toRightOf`, `below`, dan `alignParentBottom`. Ketiga tata letak dapat dipilih sesuai kompleksitas Form.

`TableLayout` menyusun komponen dalam baris melalui `TableRow`. Tata letak ini cocok untuk pasangan label dan inputan pendek yang berulang, misalnya baris pilihan golongan darah dan syarat donor.

1. **`TableRow`** menampung satu baris sel; jumlah sel mengikuti jumlah anak di dalamnya.
2. **`android:stretchColumns="1"`** membuat kolom kedua mengisi sisa lebar tabel.
3. Sel yang memuat beberapa komponen dapat diisi `LinearLayout` agar pilihan bertumpuk rapi.

`ScrollView` membungkus satu anak dan menggulung isinya ketika tinggi layar tidak mencukupi. Form pendaftaran donor darah memuat lima kolom inputan, satu tabel pilihan, satu tombol, dan satu kartu ringkasan, sehingga pada layar miring isi Form melebihi tinggi layar. `ScrollView` menjaga seluruh komponen tetap dapat dijangkau *user*.

1. **Root `ScrollView`** hanya boleh memiliki satu anak langsung, yaitu `ConstraintLayout` yang memuat seluruh komponen Form.
2. **`android:fillViewport="true"`** membuat anak mengisi tinggi layar ketika isinya lebih pendek dari layar.
3. **`android:layout_height="wrap_content"` pada anak** memungkinkan tinggi anak bertambah mengikuti jumlah komponen di dalamnya.

**Catatan:** `AbsoluteLayout` menempatkan komponen melalui koordinat `layout_x` dan `layout_y`. Tata letak ini deprecated sejak API 3 karena tidak menyesuaikan ukuran layar, sehingga hanya dibaca sebagai perbandingan dan tidak dipraktikkan pada modul ini.

### Ringkasan data dengan `MaterialCardView`

`MaterialCardView` adalah kartu berlatar putih dengan sudut membulat dan bayangan tipis yang menjadi wadah ringkasan data. Kartu ini menyatukan beberapa baris teks menjadi satu blok yang mudah dibaca setelah *user* menyelesaikan inputan. Visibilitas kartu diatur dari kode Kotlin: kartu disembunyikan selama data belum valid, lalu ditampilkan saat seluruh pemeriksaan lolos.

1. **`app:cardCornerRadius`** mengatur kelengkungan sudut kartu dalam satuan dp.
2. **`app:cardElevation`** mengatur tebal bayangan yang memisahkan kartu dari latar layar.
3. **`android:visibility="gone"`** menyembunyikan kartu tanpa memakan ruang tata letak sebelum data valid.
4. **`View.VISIBLE` dan `View.GONE`** mengubah visibilitas kartu dari kode Kotlin sesuai hasil validasi.

### Validasi Inputan dan pesan kesalahan

Validasi memastikan data yang dimasukkan *user* memenuhi syarat sebelum diproses lebih lanjut. Validasi yang terlambat membuat data tidak sah ditampilkan lebih dahulu. Metode `setError` menampilkan pesan kesalahan langsung pada `EditText` yang salah, sehingga *user* tahu kolom mana yang perlu diperbaiki.

Pemeriksaan inputan wajib berjalan sebelum tombol **Simpan Pendaftaran** ditekan, misalnya dengan memastikan kolom nama dan NIM tidak dikosongkan. Pemeriksaan format memastikan email mengandung tanda `@` dan nomor telepon hanya berisi angka. Pemeriksaan rentang memastikan berat badan calon pendonor minimal 45 kg. Pesan kesalahan melalui `setError` ditulis singkat dan faktual, misalnya "NIM wajib diisi" atau "Berat badan minimal 45 kg". Setelah *user* memperbaiki inputan, pesan itu dihapus dengan memanggil `setError(null)`.

---

## B. Praktikum: Membangun Form Pendaftaran Donor Darah dengan Validasi

> Ikuti Aktivitas 3.1 sampai 3.7 secara berurutan dan jangan melompati ✅ checkpoint. Validasi Inputan baru terlihat benar setelah seluruh kolom, komponen pilihan, dan tombol **Simpan Pendaftaran** terpasang serta diuji.

### Aktivitas 3.1 - Buat proyek DonorDarah

**Praktikkan:** buat proyek baru bernama `DonorDarah` melalui template **Empty Views Activity** dengan bahasa Kotlin.

1. Dari *Welcome Screen* Android Studio, klik **New Project**; bila jendela utama sudah terbuka, pilih menu **File → New → New Project**.


   ![Dialog New Project template Empty Views Activity](assets/gambar/Aktivitas_03/3.1_dialog_new_project_donordarahold.png)

   **Gambar 3.1: Dialog New Project dengan template Empty Views Activity.**

2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut persis.

   | Kolom | Nilai |
   |---|---|
   | Name | `DonorDarah` |
   | Package name | `com.example.donordarah` |
   | Save location | folder kerja milik sendiri (hindari folder berakar `C:\`) |
   | Language | **Kotlin** |
   | Minimum SDK | **API 24 (Android 7.0)** |
   | Build configuration language | *Kotlin DSL* |

   ![Form inputan proyek DonorDarah](assets/gambar/Aktivitas_03/3.1_dialog_new_project_donordarah.png)

   **Gambar 3.2: Form inputan proyek DonorDarah yang telah dilengkapi.**

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai tanpa menutup jendela progres.

**Catatan:** nama proyek ditulis tanpa spasi dan diawali huruf kapital, sehingga nama folder menjadi `DonorDarah`, sedangkan **Package name** memakai huruf kecil seluruhnya. Bila *sync* gagal karena folder tujuan tidak dapat ditulis, pindahkan proyek ke dalam direktori *user* lalu buat ulang proyek dari awal.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL` dan tidak ada tulisan merah.

**Hasil yang diharapkan:** panel **Build** menampilkan rangkaian Output yang diakhiri baris berikut, dan durasi proses dapat berbeda sesuai kecepatan perangkat.

```text
BUILD SUCCESSFUL in 25s
```

### Aktivitas 3.2 - Susun Form pendaftaran donor darah

**Praktikkan:** ganti isi `activity_main.xml` dengan layout Form berisi lima `EditText` dan satu `Button` di dalam `ScrollView` yang membungkus `ConstraintLayout`.

1. Buka `activity_main.xml` melalui `app/res/layout`, lalu klik tab **Code** atau **Split** di pojok kanan atas editor.
2. Hapus seluruh isi file, lalu salin Listing 3.1 secara persis.
3. Simpan file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:fillViewport="true">

    <androidx.constraintlayout.widget.ConstraintLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:padding="16dp">

        <TextView
            android:id="@+id/judulForm"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:text="Pendaftaran Donor Darah"
            android:textSize="20sp"
            android:textStyle="bold"
            app:layout_constraintTop_toTopOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <TextView
            android:id="@+id/subjudulForm"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Lengkapi data calon pendonor"
            app:layout_constraintTop_toBottomOf="@id/judulForm"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <EditText
            android:id="@+id/editNama"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:hint="Nama Lengkap"
            android:inputType="textPersonName"
            android:maxLength="50"
            app:layout_constraintTop_toBottomOf="@id/subjudulForm"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <EditText
            android:id="@+id/editNIM"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:hint="NIM"
            android:inputType="number"
            android:maxLength="10"
            app:layout_constraintTop_toBottomOf="@id/editNama"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <EditText
            android:id="@+id/editEmail"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:hint="Email Kampus"
            android:inputType="textEmailAddress"
            android:maxLength="50"
            app:layout_constraintTop_toBottomOf="@id/editNIM"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <EditText
            android:id="@+id/editTelepon"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:hint="Nomor WhatsApp"
            android:inputType="phone"
            android:maxLength="13"
            app:layout_constraintTop_toBottomOf="@id/editEmail"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <EditText
            android:id="@+id/editBerat"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:hint="Berat Badan (kg)"
            android:inputType="number"
            android:maxLength="3"
            app:layout_constraintTop_toBottomOf="@id/editTelepon"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

        <Button
            android:id="@+id/tombolSimpan"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:text="Simpan Pendaftaran"
            app:layout_constraintTop_toBottomOf="@id/editBerat"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintEnd_toEndOf="parent" />

    </androidx.constraintlayout.widget.ConstraintLayout>

</ScrollView>
```

**Listing 3.1: Layout activity_main.xml berisi lima EditText dan satu Button pada ConstraintLayout di dalam ScrollView.**

**Penjelasan Listing 3.1:**

1. Root `ScrollView` membungkus satu anak, yaitu `ConstraintLayout`, sehingga seluruh Form dapat digulung pada layar miring.
2. `android:fillViewport="true"` membuat `ConstraintLayout` mengisi tinggi layar ketika isi Form lebih pendek dari layar.
3. Setiap `EditText` memakai `android:layout_width="0dp"` dengan batasan `start_toStartOf` dan `end_toEndOf` pada induk, sehingga lebar menyesuaikan ruang yang tersedia.
4. Atribut `app:layout_constraintTop_toBottomOf` menata `EditText` berikutnya di bawah komponen sebelumnya secara berurutan.
5. `android:hint` memberi petunjuk inputan bagi *user* pada setiap kolom, sedangkan `android:maxLength` membatasi panjang karakter.
6. Tombol **Simpan Pendaftaran** diposisikan di bawah `EditText` terakhir melalui batasan vertikal pada `ConstraintLayout`.

> ✅ **Checkpoint:** editor tidak menampilkan atribut merah, tab file tidak bertanda bintang, dan pratinjau layout menampilkan lima kolom inputan serta satu tombol di bawahnya.

![Pratinjau layout Form DonorDarah pada tab Split](assets/gambar/Aktivitas_03/3.3_layout_form_donordarah_split.png)

**Gambar 3.3: Pratinjau layout Form DonorDarah pada tab Split.**

### Aktivitas 3.3 - Atur `inputType`, `hint`, dan batas panjang per kolom

**Perhatikan:** verifikasi setiap `EditText` sudah memakai `inputType`, `hint`, dan `maxLength` yang sesuai dengan jenis data yang diharapkan.

1. Kolom Nama Lengkap memakai `android:inputType="textPersonName"`, `android:hint="Nama Lengkap"`, dan `android:maxLength="50"`.
2. Kolom NIM memakai `android:inputType="number"`, `android:hint="NIM"`, dan `android:maxLength="10"` karena NIM di kampus terdiri atas 10 digit.
3. Kolom Email Kampus memakai `android:inputType="textEmailAddress"`, `android:hint="Email Kampus"`, dan `android:maxLength="50"`.
4. Kolom Nomor WhatsApp memakai `android:inputType="phone"`, `android:hint="Nomor WhatsApp"`, dan `android:maxLength="13"`.
5. Kolom Berat Badan memakai `android:inputType="number"`, `android:hint="Berat Badan (kg)"`, dan `android:maxLength="3"` karena berat badan ditulis dalam bilangan bulat.

**Catatan:** `inputType` memengaruhi papan ketik yang muncul saat *user* mengetuk kolom, misalnya papan ketik angka pada kolom NIM dan Berat Badan serta papan ketik email pada kolom Email Kampus.

### Aktivitas 3.4 - Tombol Simpan Pendaftaran dan validasi Inputan

**Praktikkan:** ganti seluruh isi `MainActivity.kt` dengan Listing 3.2, lalu hubungkan tombol `tombolSimpan` dengan validasi Inputan sebelum data diproses.

1. Buka `MainActivity.kt` melalui `app/java/com.example.donordarah`.
2. Hapus seluruh isi file, lalu salin Listing 3.2 secara persis.
3. Simpan file, lalu jalankan aplikasi untuk memastikan tombol tampil dan validasi berfungsi.

```kotlin
package com.example.donordarah

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var editNama: EditText
    private lateinit var editNIM: EditText
    private lateinit var editEmail: EditText
    private lateinit var editTelepon: EditText
    private lateinit var editBerat: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        editNama = findViewById(R.id.editNama)
        editNIM = findViewById(R.id.editNIM)
        editEmail = findViewById(R.id.editEmail)
        editTelepon = findViewById(R.id.editTelepon)
        editBerat = findViewById(R.id.editBerat)

        val tombolSimpan = findViewById<Button>(R.id.tombolSimpan)
        tombolSimpan.setOnClickListener {
            if (validasiMasukan()) {
                Toast.makeText(this, "Pendaftaran lolos validasi", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun validasiMasukan(): Boolean {
        var valid = true

        if (editNama.text.toString().isBlank()) {
            editNama.setError("Nama wajib diisi")
            valid = false
        } else {
            editNama.setError(null)
        }

        if (editNIM.text.toString().isBlank()) {
            editNIM.setError("NIM wajib diisi")
            valid = false
        } else if (editNIM.text.toString().length != 10) {
            editNIM.setError("NIM harus 10 digit")
            valid = false
        } else {
            editNIM.setError(null)
        }

        if (editEmail.text.toString().isBlank() || !editEmail.text.toString().contains("@")) {
            editEmail.setError("Format email tidak valid")
            valid = false
        } else {
            editEmail.setError(null)
        }

        if (editTelepon.text.toString().length < 10) {
            editTelepon.setError("Nomor WhatsApp minimal 10 digit")
            valid = false
        } else {
            editTelepon.setError(null)
        }

        val berat = editBerat.text.toString().toIntOrNull()
        if (berat == null) {
            editBerat.setError("Berat badan wajib diisi dengan angka")
            valid = false
        } else if (berat < 45) {
            editBerat.setError("Berat badan minimal 45 kg")
            valid = false
        } else {
            editBerat.setError(null)
        }

        return valid
    }
}
```

**Listing 3.2: MainActivity.kt dengan validasi Inputan melalui setError.**

**Penjelasan Listing 3.2:**

1. Lima variabel `editNama`, `editNIM`, `editEmail`, `editTelepon`, dan `editBerat` dideklarasikan dengan `lateinit` dan diinisialisasi melalui `findViewById` pada `onCreate`.
2. `tombolSimpan.setOnClickListener` memasang blok kode yang dijalankan setiap kali tombol ditekan.
3. `validasiMasukan()` memeriksa inputan wajib pada kolom nama dan NIM, panjang NIM 10 digit, tanda `@` pada email, panjang nomor WhatsApp minimal 10 digit, serta berat badan minimal 45 kg.
4. `toIntOrNull()` mengubah teks berat badan menjadi bilangan bulat dan menghasilkan `null` bila inputan kosong atau bukan angka, sehingga kegagalan konversi ditangani tanpa menghentikan aplikasi.
5. Jika ada inputan yang tidak memenuhi syarat, `setError` menampilkan pesan kesalahan pada `EditText` yang bersangkutan dan variabel `valid` diubah menjadi `false`.
6. Setelah *user* memperbaiki inputan, `setError(null)` menghapus pesan kesalahan agar `EditText` kembali normal.

![Form DonorDarah berjalan pada AVD](assets/gambar/Aktivitas_03/3.4_form_donordarah_di_avd.png)



**Gambar 3.4: Form DonorDarah berjalan pada AVD setelah layout dan tombol Simpan Pendaftaran terpasang.**

> ✅ **Checkpoint:** tombol **Simpan Pendaftaran** tampil di bawah lima kolom inputan, dan menekannya tanpa mengisi kolom wajib menampilkan pesan kesalahan melalui `setError` pada kolom yang kosong.

![Pesan kesalahan validasi Inputan melalui setError pada EditText](assets/gambar/Aktivitas_03/3.5_validasi_donordarah.png)

**Gambar 3.5: Pesan kesalahan validasi Inputan melalui setError pada kolom NIM, email, dan berat badan.**

### Aktivitas 3.5 - `RadioGroup`, `CheckBox`, dan `TableLayout`

**Praktikkan:** sisipkan blok `TableLayout` dari Listing 3.3 ke dalam `activity_main.xml`, tepat sebelum elemen `Button`. Tabel ini memuat dua `TableRow`, yaitu baris golongan darah dengan `RadioGroup` dan baris syarat donor dengan tiga `CheckBox`.

1. Buka `activity_main.xml`, lalu letakkan kursor pada baris kosong sebelum `<Button`.
2. Salin Listing 3.3 secara persis, lalu simpan file.
3. Ubah atribut `app:layout_constraintTop_toBottomOf` pada `Button` dari `@id/editBerat` menjadi `@id/tabelDonor`, lalu simpan kembali.
4. Periksa tab **Split**: tabel tampil dengan dua baris di bawah kolom berat badan.

**Perhatikan:** `RadioButton` yang tidak dibungkus `RadioGroup` dapat aktif bersamaan, sehingga validasi pilihan tunggal tidak berjalan. Letakkan `RadioGroup` sebagai satu sel `TableRow`, bukan `RadioButton` satu per satu.

```xml
<TableLayout
    android:id="@+id/tabelDonor"
    android:layout_width="0dp"
    android:layout_height="wrap_content"
    android:layout_marginTop="16dp"
    android:stretchColumns="1"
    app:layout_constraintTop_toBottomOf="@id/editBerat"
    app:layout_constraintStart_toStartOf="parent"
    app:layout_constraintEnd_toEndOf="parent">

    <TableRow>

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Golongan darah" />

        <RadioGroup
            android:id="@+id/grupGolongan"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content">

            <RadioButton
                android:id="@+id/radioA"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="A" />

            <RadioButton
                android:id="@+id/radioB"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="B" />

            <RadioButton
                android:id="@+id/radioAB"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="AB" />

            <RadioButton
                android:id="@+id/radioO"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="O" />
        </RadioGroup>
    </TableRow>

    <TableRow>

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Syarat donor" />

        <LinearLayout
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:orientation="vertical">

            <CheckBox
                android:id="@+id/checkMakan"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Sudah makan" />

            <CheckBox
                android:id="@+id/checkTidur"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Tidur cukup" />

            <CheckBox
                android:id="@+id/checkSehat"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Tidak sedang flu" />
        </LinearLayout>
    </TableRow>

</TableLayout>
```

**Listing 3.3: Blok TableLayout berisi RadioGroup dan CheckBox pada activity_main.xml.**

**Penjelasan Listing 3.3:**

1. `TableLayout` menempatkan setiap `TableRow` sebagai satu baris, dan `android:stretchColumns="1"` membuat kolom kedua mengisi sisa lebar tabel.
2. Baris pertama memuat label golongan darah dan `RadioGroup` berisi empat `RadioButton`, sehingga hanya satu golongan yang dapat aktif.
3. Baris kedua memuat label syarat donor dan `LinearLayout` vertikal berisi tiga `CheckBox`, sehingga pilihan bertumpuk rapi di dalam satu sel.
4. `android:id` pada `RadioGroup` dan setiap `CheckBox` diperlukan agar status pilihan dapat dibaca dari `MainActivity.kt`.
5. Batasan `top_toBottomOf` pada `@id/editBerat` menempatkan tabel tepat di bawah kolom terakhir, sedangkan batasan kiri dan kanan menjaga lebar tabel mengikuti layar.

> ✅ **Checkpoint:** tab **Split** menampilkan empat `RadioButton` dan tiga `CheckBox` di bawah kolom berat badan, tombol **Simpan Pendaftaran** bergeser ke bawah tabel, dan tidak ada atribut merah pada editor.

**Praktikkan:** tambahkan pembacaan pilihan pada `MainActivity.kt` mengikuti Listing 3.4. Sertakan juga import `android.widget.CheckBox`, `android.widget.RadioButton`, dan `android.widget.RadioGroup` pada bagian atas file.

```kotlin
private lateinit var grupGolongan: RadioGroup
private lateinit var checkMakan: CheckBox
private lateinit var checkTidur: CheckBox
private lateinit var checkSehat: CheckBox

// Di dalam onCreate, setelah findViewById kolom berat badan
grupGolongan = findViewById(R.id.grupGolongan)
checkMakan = findViewById(R.id.checkMakan)
checkTidur = findViewById(R.id.checkTidur)
checkSehat = findViewById(R.id.checkSehat)

// Di akhir validasiMasukan, sebelum return valid
if (grupGolongan.checkedRadioButtonId == -1) {
    Toast.makeText(this, "Pilih golongan darah", Toast.LENGTH_SHORT).show()
    valid = false
}

if (!checkMakan.isChecked || !checkTidur.isChecked || !checkSehat.isChecked) {
    Toast.makeText(this, "Lengkapi seluruh syarat donor", Toast.LENGTH_SHORT).show()
    valid = false
}

// Di dalam blok if (validasiMasukan()) pada tombolSimpan
val golongan = findViewById<RadioButton>(grupGolongan.checkedRadioButtonId).text.toString()
Toast.makeText(this, "Calon pendonor golongan $golongan siap diperiksa", Toast.LENGTH_LONG).show()
```

**Listing 3.4: Pembacaan RadioGroup dan CheckBox pada MainActivity.kt.**

**Penjelasan Listing 3.4:**

1. Empat variabel `lateinit` menampung `RadioGroup` dan tiga `CheckBox` agar dapat diakses dari `validasiMasukan()`.
2. `findViewById` menghubungkan setiap variabel dengan `android:id` yang ditetapkan pada Listing 3.3.
3. `checkedRadioButtonId == -1` menandakan belum ada `RadioButton` yang dipilih, sehingga validasi menampilkan pesan dan mengubah `valid` menjadi `false`.
4. Seluruh `CheckBox` syarat donor wajib tercentang; bila ada yang belum, `Toast` mengingatkan *user* dan validasi gagal.
5. `findViewById<RadioButton>(grupGolongan.checkedRadioButtonId)` mengambil `RadioButton` yang dipilih, lalu `.text` membaca label golongan darahnya.

> ✅ **Checkpoint:** pilih **O**, centang ketiga syarat donor, lalu tekan **Simpan Pendaftaran**; `Toast` menampilkan `Calon pendonor golongan O siap diperiksa`. Saat belum memilih golongan atau ada syarat yang belum dicentang, pesan peringatan muncul dan data tidak diproses.

![Komponen pilihan golongan darah dan syarat donor pada Form DonorDarah](assets/gambar/Aktivitas_03/3.6_pilihan_golongan_darah.png)


**Gambar 3.6: Komponen pilihan RadioButton dan CheckBox di dalam TableLayout pada Form DonorDarah.**

### Aktivitas 3.6 - Kartu ringkasan pendaftaran dengan `MaterialCardView`

**Praktikkan:** sisipkan `MaterialCardView` dari Listing 3.5 ke dalam `activity_main.xml` setelah elemen `Button`, lalu tampilkan kartu itu dari kode Kotlin saat validasi lolos.

1. Buka `activity_main.xml`, letakkan kursor setelah `</Button>`, lalu salin Listing 3.5 secara persis.
2. Simpan file, lalu buka `MainActivity.kt`.
3. Tambahkan import `android.view.View`, `android.widget.RadioButton`, `android.widget.TextView`, dan `com.google.android.material.card.MaterialCardView` pada bagian atas file.
4. Tambahkan blok kode Listing 3.6 pada `MainActivity.kt` sesuai penanda komentar yang diberikan, termasuk mengganti isi blok `if (validasiMasukan())` pada tombol.

```xml
<com.google.android.material.card.MaterialCardView
    android:id="@+id/kartuRingkasan"
    android:layout_width="0dp"
    android:layout_height="wrap_content"
    android:layout_marginTop="16dp"
    android:visibility="gone"
    app:cardCornerRadius="12dp"
    app:cardElevation="2dp"
    app:layout_constraintTop_toBottomOf="@id/tombolSimpan"
    app:layout_constraintStart_toStartOf="parent"
    app:layout_constraintEnd_toEndOf="parent">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Ringkasan Pendaftaran"
            android:textSize="16sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/teksRingkasan"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:lineSpacingExtra="4dp" />
    </LinearLayout>

</com.google.android.material.card.MaterialCardView>
```

**Listing 3.5: Kartu ringkasan pada activity_main.xml.**

**Penjelasan Listing 3.5:**

1. `MaterialCardView` diposisikan di bawah tombol dan memakai lebar `0dp` dengan batasan kiri serta kanan pada induk agar mengikuti lebar layar.
2. `android:visibility="gone"` menyembunyikan kartu sebelum data dinyatakan valid, sehingga layar tidak menampilkan kotak kosong.
3. `app:cardCornerRadius` dan `app:cardElevation` memberi sudut membulat serta bayangan tipis agar kartu terpisah dari latar.
4. `LinearLayout` vertikal di dalam kartu menampung judul dan `teksRingkasan`, dengan `android:padding="16dp"` agar isi tidak melekat pada tepi kartu.
5. `teksRingkasan` menjadi wadah teks ringkasan yang diisi dari kode Kotlin setelah validasi lolos.

> ✅ **Checkpoint:** kartu tidak tampil pada layar sebelum tombol ditekan, dan editor tidak menampilkan atribut merah pada blok `MaterialCardView`.

```kotlin
private lateinit var kartuRingkasan: MaterialCardView
private lateinit var teksRingkasan: TextView

// Di dalam onCreate, setelah findViewById kolom berat badan
kartuRingkasan = findViewById(R.id.kartuRingkasan)
teksRingkasan = findViewById(R.id.teksRingkasan)

// Ganti isi blok if (validasiMasukan()) pada tombolSimpan
if (validasiMasukan()) {
    tampilkanRingkasan()
} else {
    kartuRingkasan.visibility = View.GONE
}

// Fungsi baru di dalam MainActivity
private fun tampilkanRingkasan() {
    val golongan = findViewById<RadioButton>(grupGolongan.checkedRadioButtonId).text.toString()

    teksRingkasan.text = """
        Nama: ${editNama.text}
        NIM: ${editNIM.text}
        Email: ${editEmail.text}
        Golongan darah: $golongan
        Berat badan: ${editBerat.text} kg
        Syarat donor: lengkap
    """.trimIndent()

    kartuRingkasan.visibility = View.VISIBLE
}
```

**Listing 3.6: Penampilan kartu ringkasan pada MainActivity.kt.**

**Penjelasan Listing 3.6:**

1. `kartuRingkasan` dan `teksRingkasan` dideklarasikan dengan `lateinit` lalu dihubungkan melalui `findViewById` pada `onCreate`.
2. Blok `if (validasiMasukan())` memanggil `tampilkanRingkasan()` saat seluruh inputan valid, dan menyembunyikan kartu dengan `View.GONE` saat ada inputan yang salah.
3. `tampilkanRingkasan()` membaca golongan darah dari `RadioButton` yang aktif, lalu menyusun teks ringkasan dari nilai setiap `EditText`.
4. Tiga tanda kutip ganda membentuk teks banyak baris, dan `trimIndent()` menghapus indentasi kode agar teks rata kiri pada kartu.
5. `kartuRingkasan.visibility = View.VISIBLE` menampilkan kartu setelah teksnya terisi, sehingga *user* melihat ringkasan data yang baru saja dimasukkan.

> ✅ **Checkpoint:** isi seluruh kolom dengan data yang sah, centang ketiga syarat, lalu tekan **Simpan Pendaftaran**; kartu ringkasan muncul di bawah tombol dan memuat nama, NIM, email, golongan darah, serta berat badan yang baru diketik.

![Kartu ringkasan pendaftaran donor darah pada Form DonorDarah](assets/gambar/Aktivitas_03/3.7_kartu_ringkasan_donor.png)
**Gambar 3.7: Kartu ringkasan pendaftaran donor darah yang tampil setelah validasi lolos.**

### Aktivitas 3.7 - Uji variasi ukuran layar dan papan ketik

**Praktikkan:** jalankan aplikasi pada AVD, putar layar emulator, dan amati apakah Form tetap rapi tanpa komponen yang terpotong.

1. Jalankan aplikasi pada AVD melalui tombol **Run ▶**.
2. Tekan tombol putar layar pada emulator untuk menguji variasi ukuran layar (portrait dan landscape).
3. Ketik pada setiap `EditText` dan amati apakah papan ketik muncul sesuai `inputType` yang ditetapkan.
4. Gulung layar sampai bawah dan pastikan kartu ringkasan serta tombol tetap dapat dijangkau.
5. Coba menekan tombol **Simpan Pendaftaran** tanpa mengisi kolom wajib, lalu amati pesan kesalahan yang muncul.
6. Amati `TableLayout` pilihan: empat `RadioButton` tetap satu kolom dan tiga `CheckBox` tidak terpotong pada kedua orientasi.

**Hasil yang diharapkan:** Form tetap tampil utuh pada kedua orientasi layar, isi Form dapat digulung, papan ketik menyesuaikan jenis data, komponen pilihan terbaca tanpa terpotong, dan pesan kesalahan muncul pada kolom yang tidak valid.

> ✅ **Checkpoint:** lima `EditText`, empat `RadioButton`, tiga `CheckBox`, dan satu `Button` tetap terlihat tanpa terpotong saat layar diputar, seluruh isi Form dapat digulung sampai kartu ringkasan, dan papan ketik muncul sesuai `inputType` pada setiap kolom.

![Form UI tidak terpotong saat layar AVD diputar](assets/gambar/Aktivitas_03/3.8_layar_diputar.png)

**Gambar 3.8: Form UI tidak terpotong saat layar AVD diputar.**

---

## C. Latihan mandiri

Kerjakan sendiri pada proyek `DonorDarah` yang sama. Ubah tampilan dan validasi sesuai **hasil yang diharapkan** berikut, lalu pastikan seluruh **kriteria selesai** terpenuhi.

**Hasil yang diharapkan:** Form memuat satu kolom tambahan untuk kota domisili, pilihan golongan darah menampung opsi "Belum tahu", kartu ringkasan menampilkan daftar syarat donor yang dicentang, dan pesan `error` muncul saat kota domisili dikosongkan.

1. Tambahkan `EditText` baru untuk kolom kota domisili dengan `inputType="textPostalAddress"`, `hint="Kota Domisili"`, dan `maxLength="30"` pada Listing 3.1.
2. Tambahkan satu `RadioButton` bertema **Belum tahu** ke dalam `grupGolongan`, lalu pastikan pilihan tetap tunggal.
3. Perbarui `validasiMasukan()` agar kolom kota domisili wajib diisi dengan pesan `setError` yang sesuai.
4. Susun isi kartu ringkasan agar menampilkan daftar syarat donor yang benar-benar dicentang, bukan teks "lengkap".

**Kriteria selesai:**

1. Form menampilkan enam `EditText` (nama, NIM, email, telepon, berat badan, dan kota domisili) serta satu `Button` Simpan Pendaftaran.
2. Setiap `EditText` memakai `inputType`, `hint`, dan `maxLength` yang sesuai dengan jenis datanya.
3. `RadioGroup` hanya mengizinkan satu pilihan aktif, sedangkan `CheckBox` dapat dipilih lebih dari satu.
4. Validasi `setError` muncul pada kolom yang kosong, format tidak valid, atau berat badan di bawah 45 kg saat tombol ditekan.
5. Kartu ringkasan menampilkan syarat donor yang dicentang dan tetap terbaca saat layar diputar.
6. Tangkapan layar hasil akhir, validasi, dan kartu ringkasan disimpan sebagai bukti uji.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada AVD atau perangkat yang digunakan, dan tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan. Simpan lembar ini bersama tangkapan layar sebagai bukti uji sesi.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Proyek dan *sync* (Aktivitas 3.1) | Panel **Build**: `BUILD SUCCESSFUL` | | |
| 2 | Layout Form dalam `ScrollView` (Aktivitas 3.2) | Lima `EditText` dan satu `Button` tampil utuh serta dapat digulung | | |
| 3 | inputType, hint, dan maxLength (Aktivitas 3.3) | Setiap kolom memakai papan ketik sesuai jenis data | | |
| 4 | Validasi Inputan (Aktivitas 3.4) | `setError` muncul pada kolom kosong, NIM bukan 10 digit, email tanpa `@`, atau berat di bawah 45 kg | | |
| 5 | Pilihan tunggal dan ganda (Aktivitas 3.5) | Satu `RadioButton` golongan darah aktif dan tiga `CheckBox` syarat dapat dicentang bersamaan | | |
| 6 | Kartu ringkasan (Aktivitas 3.6) | Kartu tampil setelah validasi lolos dan menyembunyikan diri saat validasi gagal | | |
| 7 | Variasi layar (Aktivitas 3.7) | Form, tabel pilihan, dan kartu ringkasan tidak terpotong saat layar diputar | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 3.1 sampai 3.7 selesai dengan ✅ | |
| 2 | `RadioGroup` dan `CheckBox` terbaca pada validasi serta ringkasan | |
| 3 | Validasi `setError` berfungsi pada semua kolom wajib dan rentang berat badan | |
| 4 | Kartu ringkasan tampil dan tersembunyi sesuai hasil validasi | |
| 5 | Tampilan Form tidak terpotong pada variasi ukuran layar | |
| 6 | Bukti uji diarsipkan: tangkapan layar Form, validasi, dan kartu ringkasan minimal tiga keadaan | |
| 7 | Luaran disiapkan: ZIP proyek `DonorDarah` dan laporan PDF berisi hasil uji validasi | |
