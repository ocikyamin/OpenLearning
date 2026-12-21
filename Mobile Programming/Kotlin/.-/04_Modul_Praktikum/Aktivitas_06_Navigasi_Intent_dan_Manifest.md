# Aktivitas 6 - Navigasi Intent, Antarlayar, dan Manifest

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Navigasi Intent, Antarlayar, dan Manifest |
| **Sub-CPMK** | Sub-CPMK 6 (kode 3.5): Mengimplementasikan perpindahan antarlayar dengan `Intent` eksplisit dan implisit beserta *extras*, mendeklarasikan Activity pada `AndroidManifest.xml` beserta atribut `exported`, mengelola izin sesuai prinsip izin minimum, serta menangani alur kembali dan kegagalan Intent implisit. |
| **Proyek wajib** | `BukuTamu` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Mengirim data antarlayar memakai `Intent` eksplisit beserta `extras`.
2. Memilih tanggal dan waktu kunjungan melalui `DatePickerDialog` dan `TimePickerDialog`.
3. Menampilkan data yang diterima dan menangani keadaan data kosong dengan pesan yang jelas.
4. Mendeklarasikan tiga Activity beserta atribut `exported` pada `AndroidManifest.xml` dan menjelaskan alasan setiap pilihan.
5. Menerapkan prinsip izin minimum serta menjelaskan alasan izin lokasi hanya dipakai pada simulasi.
6. Menangani alur kembali antarlayar dan kegagalan `Intent` implisit ketika aplikasi tujuan tidak tersedia.
7. Menampilkan halaman bantuan lokal melalui `WebView` dan meminta konfirmasi melalui `AlertDialog` sebelum data dikirim.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 5 (`JajanBareng`) sudah selesai; percabangan, fungsi terpisah, dan `SwitchMaterial` telah dikenal.
- Android Studio rilis stabil dan satu AVD yang siap digunakan.
- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet untuk unduhan Gradle dan dependensi pada *sync* pertama.
- Proyek baru bernama `BukuTamu` (template **Empty Views Activity**, bahasa Kotlin).
- Aplikasi tangkapan layar untuk bukti uji lima skenario.

---

## A. Konsep: Intent, Antarlayar, Manifest, dan Izin

### `Intent` eksplisit dan implisit

`Intent` adalah pesan yang meminta sistem menjalankan suatu tindakan. `Intent` eksplisit menyebut kelas tujuan secara langsung sehingga hanya Activity itu yang dibuka, sedangkan `Intent` implisit hanya menyebut tindakan dan data sehingga sistem memilih aplikasi yang mampu menanganinya. Buku tamu digital memakai keduanya: perpindahan ke halaman detail bersifat eksplisit, sedangkan pembukaan peta bersifat implisit.

1. **`Intent(this, DetailActivity::class.java)`** membentuk `Intent` eksplisit dengan konteks Activity asal dan kelas tujuan.
2. **`Intent(Intent.ACTION_VIEW, uri)`** membentuk `Intent` implisit yang menyerahkan pemilihan aplikasi kepada sistem.
3. **`startActivity(intent)`** meminta sistem membuka Activity tujuan.
4. **`finish()`** menutup Activity yang sedang aktif setelah perpindahan dilakukan.
5. **`ActivityNotFoundException`** muncul ketika tidak ada aplikasi yang mampu menangani `Intent` implisit.

`Intent` eksplisit tidak memerlukan `intent-filter` pada manifest karena kelas tujuan sudah dinyatakan pada kode. `Intent` implisit bergantung pada aplikasi lain, sehingga kegagalannya harus ditangani agar aplikasi tidak berhenti.

Diagram berikut merangkum perpindahan antarlayar melalui `Intent` beserta data yang dititipkan.

![Alur perpindahan antarlayar dengan Intent](assets/diagram/alur_intent.svg)

**Gambar 6.1: Alur perpindahan antarlayar dengan `Intent` eksplisit dan implisit.**

### `extras` dan pembacaan data antarlayar

Data berpindah antarlayar melalui `extras`, yaitu pasangan kunci dan nilai yang dititipkan pada `Intent`. Kunci ditulis sebagai konstanta agar penulisan pada Activity pengirim dan pembaca tidak berbeda. Nilai yang dibaca kembali bertipe nullable karena `extras` dapat kosong ketika Activity dibuka dari jalur lain.

1. **`putExtra(kunci, nilai)`** menitipkan satu nilai dengan tipe yang sesuai, misalnya `String` atau `Int`.
2. **`getStringExtra(kunci)`** membaca nilai `String` dan menghasilkan `null` bila kunci tidak ada.
3. **`const val EXTRA_NAMA`** pada `companion object` mencegah salah tulis kunci antara pengirim dan pembaca.
4. **`?: "-"`** memberi nilai pengganti saat data opsional tidak tersedia.
5. **pemeriksaan `null`** menampilkan pesan yang jelas ketika data wajib tidak lengkap, alih-alih membiarkan layar kosong.

### `AndroidManifest.xml`, `exported`, dan izin

Manifest mendaftarkan komponen aplikasi kepada sistem. Setiap Activity yang dibuka dari luar aplikasi wajib menyatakan `android:exported="true"`, sedangkan Activity yang hanya dipakai di dalam aplikasi memakai `false`. Izin deklarasikan hanya ketika benar-benar dipakai, karena izin berlebih menambah permukaan risiko dan menurunkan kepercayaan *user*.

1. **`<activity android:name=".DetailActivity">`** mendaftarkan kelas yang berada pada `package` aplikasi.
2. **`android:exported="true"`** diperlukan pada Activity yang memiliki `intent-filter` peluncur, dan `false` untuk Activity internal.
3. **`<intent-filter>` dengan `MAIN` dan `LAUNCHER`** menandai Activity yang muncul sebagai ikon aplikasi.
4. **`<uses-permission>`** mendeklarasikan izin yang dibutuhkan, misalnya `ACCESS_FINE_LOCATION` untuk membaca lokasi.
5. **izin minimum** berarti aplikasi hanya meminta izin yang menopang fitur yang benar-benar disediakan.

Buku tamu digital tidak membaca lokasi perangkat, sehingga izin lokasi tidak diperlukan. Deklarasi izin lokasi pada aktivitas ini hanya dipakai untuk mengamati perilaku manifest, lalu dihapus kembali setelah pengamatan selesai.

### `DatePickerDialog`, `TimePickerDialog`, dan `AlertDialog`

Dialog adalah jendela kecil yang meminta satu keputusan sebelum proses berlanjut. `DatePickerDialog` dan `TimePickerDialog` memakai kontrol pemilih bawaan sistem sehingga *user* tidak perlu mengetik format tanggal. `AlertDialog` menampilkan ringkasan dan dua tombol pilihan sebelum data disimpan.

1. **`DatePickerDialog(this, listener, tahun, bulan, hari)`** membuka pemilih tanggal dengan nilai awal dari `Calendar`.
2. **`bulan` pada `DatePickerDialog`** dimulai dari 0 untuk Januari, sehingga nama bulan dibaca dari array berindeks sama.
3. **`TimePickerDialog(this, listener, jam, menit, true)`** membuka pemilih waktu dengan format 24 jam.
4. **`AlertDialog.Builder(this)`** menyusun judul, pesan, tombol positif, dan tombol negatif.
5. **`setPositiveButton` dan `setNegativeButton`** memisahkan tindakan melanjutkan dari tindakan membatalkan.

### `WebView` untuk halaman bantuan lokal

`WebView` menampilkan konten HTML di dalam Activity. Halaman bantuan disimpan pada folder `assets` agar dapat dibuka tanpa koneksi internet, dan alamatnya diawali `file:///android_asset/`. Fitur JavaScript dimatikan karena halaman bantuan hanya memuat teks dan gaya.

1. **`assets/bantuan.html`** disimpan di `app/src/main/assets` dan ikut terbawa ke dalam *package* aplikasi.
2. **`loadUrl("file:///android_asset/bantuan.html")`** membuka berkas lokal tersebut.
3. **`settings.javaScriptEnabled = false`** mencegah skrip berjalan karena halaman tidak membutuhkannya.
4. **`WebView` pada layout** memerlukan lebar dan tinggi yang jelas, misalnya `match_parent` di dalam `LinearLayout`.
5. **tautan luar** pada halaman bantuan sebaiknya dibuka melalui `Intent` agar tidak menumpuk di dalam `WebView`.

---

## B. Praktikum: Membangun Aplikasi Buku Tamu Digital

> Ikuti Aktivitas 6.1 sampai 6.8 secara berurutan dan jangan melompati ✅ checkpoint. Perpindahan layar baru berjalan setelah ketiga Activity terdaftar pada manifest.

### Aktivitas 6.1 - Buat proyek BukuTamu

**Praktikkan:** buat proyek baru bernama `BukuTamu` melalui template **Empty Views Activity** dengan bahasa Kotlin.

1. Dari *Welcome Screen* Android Studio, klik **New Project**; bila jendela utama sudah terbuka, pilih menu **File → New → New Project**.

   ![Dialog New Project Template Option](assets/gambar/Aktivitas_06/6.0_dialog_template_option.png)



2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut persis.

![Dialog New Project untuk proyek BukuTamu](assets/gambar/Aktivitas_06/6.1_dialog_new_project_bukutamu..png)

   **Gambar 6.2: Dialog New Project untuk proyek BukuTamu.**

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai tanpa menutup jendela progres.

**Catatan:** nama proyek ditulis tanpa spasi dan diawali huruf kapital, sedangkan **Package name** memakai huruf kecil seluruhnya. Bila *sync* gagal karena folder tujuan tidak dapat ditulis, pindahkan proyek ke dalam direktori *user* lalu buat ulang proyek dari awal.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL` dan tidak ada tulisan merah.

**Hasil yang diharapkan:** panel **Build** menampilkan rangkaian Output yang diakhiri baris berikut, dan durasi proses dapat berbeda sesuai kecepatan perangkat.

![Gambar Build Sukses](assets/gambar/Aktivitas_06/6.2_build_sukses.png)


### Aktivitas 6.2 - Susun Form buku tamu pada `CardView`

**Praktikkan:** ganti isi `activity_main.xml` dengan Form berisi tiga kolom inputan, dua tombol pemilih waktu, dan tiga tombol tindakan di dalam `ScrollView`.

1. Buka `activity_main.xml` melalui `app/res/layout`, lalu klik tab **Code** atau **Split** di pojok kanan atas editor.
2. Hapus seluruh isi file, lalu salin Listing 6.1 secara persis.
3. Simpan file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:fillViewport="true">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp"
        >

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Buku Tamu AMIK Bkt"
            android:textSize="20sp"
            android:layout_marginTop="@android:dimen/app_icon_size"
            android:textStyle="bold" />
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/kartuForm"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            app:cardCornerRadius="12dp"
            app:cardElevation="2dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <com.google.android.material.textfield.TextInputLayout
                    style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:hint="Nama tamu">

                    <com.google.android.material.textfield.TextInputEditText
                        android:id="@+id/editNama"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:inputType="textPersonName"
                        android:maxLength="50" />
                </com.google.android.material.textfield.TextInputLayout>

                <com.google.android.material.textfield.TextInputLayout
                    style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:hint="Instansi asal">

                    <com.google.android.material.textfield.TextInputEditText
                        android:id="@+id/editInstansi"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:inputType="text"
                        android:maxLength="50" />
                </com.google.android.material.textfield.TextInputLayout>

                <com.google.android.material.textfield.TextInputLayout
                    style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:hint="Keperluan kunjungan">

                    <com.google.android.material.textfield.TextInputEditText
                        android:id="@+id/editKeperluan"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:inputType="textMultiLine"
                        android:maxLength="100" />
                </com.google.android.material.textfield.TextInputLayout>

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="12dp"
                    android:orientation="horizontal">

                    <Button
                        android:id="@+id/tombolTanggal"
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="Pilih Tanggal" />

                    <Button
                        android:id="@+id/tombolWaktu"
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_marginStart="8dp"
                        android:layout_weight="1"
                        android:text="Pilih Waktu" />
                </LinearLayout>

                <TextView
                    android:id="@+id/teksTanggal"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:text="Tanggal belum dipilih" />

                <TextView
                    android:id="@+id/teksWaktu"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="Waktu belum dipilih" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <Button
            android:id="@+id/tombolKirim"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:text="Simpan Kunjungan" />

        <Button
            android:id="@+id/tombolBantuan"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Bantuan" />

        <Button
            android:id="@+id/tombolPeta"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Buka Peta Kampus" />


    </LinearLayout>

</ScrollView>
```

**Listing 6.1: Layout activity_main.xml berisi kartu Form, tombol pemilih waktu, dan tiga tombol tindakan.**

**Penjelasan Listing 6.1:**

1. Root `ScrollView` membungkus satu `LinearLayout` vertikal sehingga seluruh Form dapat digulung pada layar kecil.
2. `MaterialCardView` mengelompokkan kolom inputan dan pemilih waktu agar tampak sebagai satu kesatuan.
3. Tiga `TextInputLayout` memakai `inputType` yang berbeda, yaitu `textPersonName` untuk nama, `text` untuk instansi, dan `textMultiLine` untuk keperluan.
4. Dua tombol pemilih waktu memakai `layout_weight="1"` sehingga lebarnya terbagi rata pada satu baris.
5. `teksTanggal` dan `teksWaktu` menampilkan pilihan yang sudah ditetapkan, sebagai pengganti nilai awal yang masih kosong.
6. Tiga tombol di luar kartu memisahkan tindakan utama, bantuan, dan pembukaan peta.

> ✅ **Checkpoint:** tab **Split** menampilkan satu kartu berisi tiga kolom inputan, dua tombol pemilih, serta tiga tombol di bawahnya tanpa atribut merah.

![Pratinjau layout BukuTamu pada tab Split](assets/gambar/Aktivitas_06/6.3_layout_bukutamu_split.png)



**Gambar 6.3: Pratinjau layout BukuTamu pada tab Split.**

### Aktivitas 6.3 - Pilih tanggal dan waktu kunjungan

**Praktikkan:** ganti seluruh isi `MainActivity.kt` dengan Listing 6.2, lalu jalankan aplikasi dan tekan kedua tombol pemilih.

1. Buka `MainActivity.kt` melalui `app/java/com.example.bukutamu`.
2. Hapus seluruh isi file, lalu salin Listing 6.2 secara persis.
3. Simpan file, lalu jalankan aplikasi pada AVD melalui tombol **Run ▶**.
4. Tekan **Pilih Tanggal**, tentukan tanggal, lalu tekan **Pilih Waktu** dan tentukan jam.

```kotlin
package com.example.bukutamu

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import java.util.Calendar
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var editNama: EditText
    private lateinit var editInstansi: EditText
    private lateinit var editKeperluan: EditText
    private lateinit var teksTanggal: TextView
    private lateinit var teksWaktu: TextView

    private val kalender = Calendar.getInstance()
    private var tanggalDipilih = ""
    private var waktuDipilih = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        editNama = findViewById(R.id.editNama)
        editInstansi = findViewById(R.id.editInstansi)
        editKeperluan = findViewById(R.id.editKeperluan)
        teksTanggal = findViewById(R.id.teksTanggal)
        teksWaktu = findViewById(R.id.teksWaktu)

        findViewById<Button>(R.id.tombolTanggal).setOnClickListener {
            pilihTanggal()
        }
        findViewById<Button>(R.id.tombolWaktu).setOnClickListener {
            pilihWaktu()
        }
    }

    private fun pilihTanggal() {
        DatePickerDialog(
            this,
            { _, tahun, bulan, hari ->
                kalender.set(tahun, bulan, hari)
                tanggalDipilih = "${duaDigit(hari)} ${namaBulan(bulan)} $tahun"
                teksTanggal.text = tanggalDipilih
            },
            kalender.get(Calendar.YEAR),
            kalender.get(Calendar.MONTH),
            kalender.get(Calendar.DAY_OF_MONTH)
        ).show()
    }

    private fun pilihWaktu() {
        TimePickerDialog(
            this,
            { _, jam, menit ->
                waktuDipilih = "${duaDigit(jam)}:${duaDigit(menit)}"
                teksWaktu.text = waktuDipilih
            },
            kalender.get(Calendar.HOUR_OF_DAY),
            kalender.get(Calendar.MINUTE),
            true
        ).show()
    }

    private fun duaDigit(nilai: Int): String =
        String.format(Locale.forLanguageTag("id-ID"), "%02d", nilai)

    private fun namaBulan(bulan: Int): String {
        val daftar = arrayOf(
            "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember"
        )
        return daftar[bulan]
    }
}
```

**Listing 6.2: MainActivity.kt dengan DatePickerDialog, TimePickerDialog, dan penyimpanan pilihan.**

**Penjelasan Listing 6.2:**

1. `kalender` menyimpan tanggal dan waktu berjalan sebagai nilai awal kedua dialog, sehingga pemilih tidak selalu mulai dari kosong.
2. `tanggalDipilih` dan `waktuDipilih` bertipe `var` karena nilainya diisi ulang setiap kali *user* memilih.
3. `DatePickerDialog` menerima lambda dengan parameter `tahun`, `bulan`, dan `hari`, lalu menyusun teks tanggal dari ketiganya.
4. `bulan` pada `DatePickerDialog` dimulai dari 0, sehingga `namaBulan(bulan)` membaca array dengan indeks yang sama.
5. `TimePickerDialog` memakai parameter `true` untuk format 24 jam dan menampilkan hasil sebagai `jam:menit`.
6. `duaDigit` memakai `String.format` dengan pola `%02d` agar angka satu digit tampil sebagai `05`, bukan `5`.

**Catatan:** `Calendar.MONTH` mengembalikan 0 untuk Januari. Bila nama bulan meleset satu, indeks array yang dipakai perlu diperiksa, bukan urutan bulan pada tampilan dialog.

> ✅ **Checkpoint:** tanggal yang dipilih tampil sebagai misalnya `05 November 2026` dan waktu tampil sebagai misalnya `09:30` pada dua `TextView` di dalam kartu.

![Dialog pemilih tanggal pada BukuTamu](assets/gambar/Aktivitas_06/6.4_datepicker.png)

**Gambar 6.4: Dialog DatePickerDialog saat tanggal kunjungan dipilih.**

![Dialog pemilih waktu pada BukuTamu](assets/gambar/Aktivitas_06/6.5_timepicker.png)

**Gambar 6.5: Dialog TimePickerDialog saat waktu kunjungan dipilih.**

### Aktivitas 6.4 - Kirim data dengan `Intent` eksplisit

**Praktikkan:** buat `DetailActivity` baru, lalu tambahkan fungsi pengiriman data dan `AlertDialog` konfirmasi pada `MainActivity.kt`.

1. Klik kanan folder `com.example.bukutamu`, pilih **New → Activity → Empty Views Activity**.
2. Isi **Activity Name** dengan `DetailActivity`, lalu klik **Finish**. Android Studio membuat `DetailActivity.kt` dan `activity_detail.xml` sekaligus mendaftarkannya pada manifest.
3. Buka `MainActivity.kt`, lalu tambahkan blok `konfirmasiKirim()` dan `kirimKeDetail()` dari Listing 6.3 sebelum kurung kurawal penutup kelas.
4. Tambahkan import `android.content.Intent`, `androidx.appcompat.app.AlertDialog`, dan `android.widget.Toast`, lalu pasang listener tombol **Simpan Kunjungan** pada `onCreate`.

```kotlin
private fun konfirmasiKirim() {
    val nama = editNama.text.toString().trim()
    val instansi = editInstansi.text.toString().trim()
    val keperluan = editKeperluan.text.toString().trim()

    if (nama.isEmpty() || instansi.isEmpty() || keperluan.isEmpty()) {
        Toast.makeText(this, "Nama, instansi, dan keperluan wajib diisi", Toast.LENGTH_SHORT).show()
        return
    }
    if (tanggalDipilih.isEmpty() || waktuDipilih.isEmpty()) {
        Toast.makeText(this, "Pilih tanggal dan waktu kunjungan", Toast.LENGTH_SHORT).show()
        return
    }

    AlertDialog.Builder(this)
        .setTitle("Konfirmasi kunjungan")
        .setMessage("Simpan kunjungan $nama pada $tanggalDipilih pukul $waktuDipilih?")
        .setPositiveButton("Simpan") { _, _ ->
            kirimKeDetail(nama, instansi, keperluan)
        }
        .setNegativeButton("Batal", null)
        .show()
}

private fun kirimKeDetail(nama: String, instansi: String, keperluan: String) {
    val intent = Intent(this, DetailActivity::class.java)
    intent.putExtra(DetailActivity.EXTRA_NAMA, nama)
    intent.putExtra(DetailActivity.EXTRA_INSTANSI, instansi)
    intent.putExtra(DetailActivity.EXTRA_KEPERLUAN, keperluan)
    intent.putExtra(DetailActivity.EXTRA_WAKTU, "$tanggalDipilih $waktuDipilih")
    startActivity(intent)
}
```

**Listing 6.3: Fungsi konfirmasi dan pengiriman data melalui Intent eksplisit pada MainActivity.kt.**

**Penjelasan Listing 6.3:**

1. Ketiga nilai inputan dibaca dan dipangkas spasinya sebelum diperiksa, sehingga inputan berisi spasi saja tetap ditolak.
2. Pemeriksaan `isEmpty()` pada ketiga kolom dan pada dua variabel waktu menjaga agar data yang dikirim selalu lengkap.
3. `AlertDialog.Builder` menampilkan ringkasan kunjungan sebelum data dikirim, dengan tombol **Simpan** dan **Batal**.
4. `setNegativeButton("Batal", null)` menutup dialog tanpa tindakan lanjutan karena parameter listener bernilai `null`.
5. `Intent(this, DetailActivity::class.java)` membentuk `Intent` eksplisit yang hanya menuju `DetailActivity`.
6. `putExtra` menitipkan empat nilai dengan kunci berupa konstanta dari `DetailActivity`, lalu `startActivity` membuka halaman tujuan.

```kotlin
findViewById<Button>(R.id.tombolKirim).setOnClickListener {
    konfirmasiKirim()
}
```

**Listing 6.4: Pemasangan listener tombol Simpan Kunjungan pada onCreate.**

**Penjelasan Listing 6.4:**

1. Blok ini ditambahkan di dalam `onCreate` setelah listener kedua tombol pemilih waktu.
2. `konfirmasiKirim()` dipanggil pada setiap ketukan tombol **Simpan Kunjungan**.
3. Pemeriksaan inputan dan penampilan dialog berada di dalam fungsi tersebut, sehingga `onCreate` tetap ringkas.

> ✅ **Checkpoint:** menekan **Simpan Kunjungan** dengan inputan lengkap menampilkan `AlertDialog` berisi ringkasan nama, tanggal, dan waktu; menekan **Batal** menutup dialog tanpa perpindahan layar.

![AlertDialog konfirmasi kunjungan](assets/gambar/Aktivitas_06/6.6_alert_konfirmasi.png)

**Gambar 6.6: AlertDialog konfirmasi kunjungan sebelum data dikirim.**

### Aktivitas 6.5 - Tampilkan data pada `DetailActivity`

**Praktikkan:** ganti isi `activity_detail.xml` dengan Listing 6.5, lalu ganti `DetailActivity.kt` dengan Listing 6.6.

1. Buka `activity_detail.xml`, hapus seluruh isinya, lalu salin Listing 6.5.
2. Buka `DetailActivity.kt`, hapus seluruh isinya, lalu salin Listing 6.6.
3. Simpan kedua file, lalu jalankan aplikasi dan kirim satu kunjungan.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="Detail Kunjungan"
        android:textSize="20sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/teksDetail"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:lineSpacingExtra="6dp"
        android:textSize="15sp" />

    <Button
        android:id="@+id/tombolKembali"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="Kembali ke Formulir" />
</LinearLayout>
```

**Listing 6.5: Layout activity_detail.xml berisi teks detail dan tombol kembali.**

**Penjelasan Listing 6.5:**

1. Root `LinearLayout` vertikal menyusun judul, teks detail, dan tombol kembali secara berurutan.
2. `teksDetail` memakai `lineSpacingExtra` agar empat baris data tidak berimpit.
3. `tombolKembali` menjadi jalan keluar yang jelas selain tombol *back* sistem.

```kotlin
package com.example.bukutamu

import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class DetailActivity : AppCompatActivity() {

    companion object {
        const val EXTRA_NAMA = "extra_nama"
        const val EXTRA_INSTANSI = "extra_instansi"
        const val EXTRA_KEPERLUAN = "extra_keperluan"
        const val EXTRA_WAKTU = "extra_waktu"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_detail)

        val nama = intent.getStringExtra(EXTRA_NAMA)
        val instansi = intent.getStringExtra(EXTRA_INSTANSI)
        val keperluan = intent.getStringExtra(EXTRA_KEPERLUAN)
        val waktu = intent.getStringExtra(EXTRA_WAKTU)

        val teksDetail = findViewById<TextView>(R.id.teksDetail)
        teksDetail.text = if (nama == null || waktu == null) {
            "Data tamu tidak lengkap. Kembali ke formulir untuk mengisi ulang."
        } else {
            """
            Nama: $nama
            Instansi: ${instansi ?: "-"}
            Keperluan: ${keperluan ?: "-"}
            Waktu kunjungan: $waktu
            """.trimIndent()
        }

        findViewById<Button>(R.id.tombolKembali).setOnClickListener {
            finish()
        }
    }
}
```

**Listing 6.6: DetailActivity.kt dengan pembacaan extras dan penanganan data kosong.**

**Penjelasan Listing 6.6:**

1. `companion object` menyimpan empat kunci `extras` sebagai konstanta yang dipakai pengirim dan pembaca.
2. `intent.getStringExtra` membaca nilai dari `Intent` yang membuka Activity ini.
3. Pemeriksaan `nama == null || waktu == null` menampilkan pesan pengganti ketika Activity dibuka tanpa data lengkap.
4. Operator `?:` memberi tanda `-` pada data opsional yang tidak tersedia, sehingga baris tidak tampil kosong.
5. Teks banyak baris dibentuk dengan tiga tanda kutip ganda dan `trimIndent()` agar rata kiri.
6. `finish()` menutup `DetailActivity` dan mengembalikan *user* ke formulir yang masih menyimpan inputan sebelumnya.

> ✅ **Checkpoint:** data yang dikirim tampil lengkap pada halaman detail, tombol **Kembali ke Formulir** mengembalikan ke formulir, dan inputan formulir tidak hilang setelah kembali.

![Halaman detail kunjungan tamu](assets/gambar/Aktivitas_06/6.7_detail_tamu.png)

**Gambar 6.7: Halaman DetailActivity yang menampilkan data tamu yang dikirim.**

### Aktivitas 6.6 - Halaman bantuan dengan `WebView`

**Praktikkan:** buat `BantuanActivity`, tambahkan berkas `assets/bantuan.html`, dan pasang tombol bantuan pada formulir.

1. Klik kanan folder `com.example.bukutamu`, pilih **New → Activity → Empty Views Activity**, isi nama `BantuanActivity`, lalu klik **Finish**.
2. Klik kanan folder `app/src/main`, pilih **New → Directory**, isi nama `assets`, lalu klik **OK**.
3. Klik kanan folder `assets`, pilih **New → File**, isi nama `bantuan.html`, lalu salin Listing 6.7.
4. Ganti isi `activity_bantuan.xml` dengan Listing 6.8, lalu ganti `BantuanActivity.kt` dengan Listing 6.9.

```html
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bantuan Buku Tamu</title>
    <style>
        body { font-family: sans-serif; padding: 16px; line-height: 1.6; }
        h1 { font-size: 20px; }
        li { margin-bottom: 8px; }
    </style>
</head>
<body>
    <h1>Panduan Buku Tamu</h1>
    <p>Isi nama, instansi, dan keperluan, lalu tentukan tanggal serta waktu kunjungan.</p>
    <ol>
        <li>Tekan tombol Pilih Tanggal dan tentukan hari kunjungan.</li>
        <li>Tekan tombol Pilih Waktu dan tentukan jam kunjungan.</li>
        <li>Tekan tombol Simpan Kunjungan, lalu periksa ringkasan pada halaman detail.</li>
    </ol>
    <p>Halaman ini tersimpan di dalam aplikasi sehingga dapat dibuka tanpa koneksi internet.</p>
</body>
</html>
```

**Listing 6.7: Berkas assets/bantuan.html berisi panduan penggunaan buku tamu.**

**Penjelasan Listing 6.7:**

1. Tag `meta viewport` membuat halaman menyesuaikan lebar layar ponsel.
2. `style` menulis aturan tampilan sederhana tanpa berkas CSS terpisah.
3. Daftar bernomor memuat tiga langkah penggunaan aplikasi.
4. Kalimat penutup menjelaskan bahwa halaman disimpan di dalam aplikasi.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:padding="16dp"
        android:text="Bantuan"
        android:textSize="20sp"
        android:textStyle="bold" />

    <WebView
        android:id="@+id/webBantuan"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />
</LinearLayout>
```

**Listing 6.8: Layout activity_bantuan.xml berisi WebView yang mengisi sisa layar.**

**Penjelasan Listing 6.8:**

1. `LinearLayout` vertikal menempatkan judul di atas dan `WebView` di bawahnya.
2. `android:layout_height="0dp"` dengan `layout_weight="1"` membuat `WebView` mengisi seluruh ruang yang tersisa.
3. `android:id="@+id/webBantuan"` diperlukan agar `WebView` dapat diakses dari kode Kotlin.

```kotlin
package com.example.bukutamu

import android.os.Bundle
import android.webkit.WebView
import androidx.appcompat.app.AppCompatActivity

class BantuanActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_bantuan)

        val webBantuan = findViewById<WebView>(R.id.webBantuan)
        webBantuan.settings.javaScriptEnabled = false
        webBantuan.loadUrl("file:///android_asset/bantuan.html")
    }
}
```

**Listing 6.9: BantuanActivity.kt yang memuat halaman bantuan lokal.**

**Penjelasan Listing 6.9:**

1. `findViewById<WebView>` menghubungkan variabel dengan komponen pada layout.
2. `settings.javaScriptEnabled = false` mematikan JavaScript karena halaman bantuan tidak memerlukannya.
3. `loadUrl("file:///android_asset/bantuan.html")` membuka berkas dari folder `assets` di dalam *package* aplikasi.
4. Alamat diawali `file:///android_asset/` karena berkas tidak disajikan melalui jaringan.

**Praktikkan:** tambahkan listener tombol bantuan pada `onCreate` `MainActivity.kt` mengikuti Listing 6.10.

```kotlin
findViewById<Button>(R.id.tombolBantuan).setOnClickListener {
    startActivity(Intent(this, BantuanActivity::class.java))
}
```

**Listing 6.10: Listener tombol Bantuan pada MainActivity.kt.**

**Penjelasan Listing 6.10:**

1. `Intent` eksplisit menunjuk `BantuanActivity` yang berada pada `package` yang sama.
2. `startActivity` membuka halaman bantuan tanpa menutup formulir, sehingga inputan tetap tersimpan saat *user* kembali.

> ✅ **Checkpoint:** tombol **Bantuan** membuka halaman panduan berisi judul **Panduan Buku Tamu** dan tiga langkah penggunaan, tanpa memerlukan koneksi internet.

![Halaman bantuan pada WebView](assets/gambar/Aktivitas_06/6.8_webview_bantuan.png)

**Gambar 6.8: Halaman bantuan lokal yang ditampilkan melalui WebView.**

### Aktivitas 6.7 - Atur `AndroidManifest.xml` dan izin

**Praktikkan:** periksa deklarasi ketiga Activity, lalu tambahkan izin lokasi hanya untuk pengamatan.

1. Buka `app/manifests/AndroidManifest.xml`.
2. Periksa bahwa `MainActivity` memakai `android:exported="true"` dan memiliki `intent-filter` peluncur.
3. Periksa bahwa `DetailActivity` dan `BantuanActivity` memakai `android:exported="false"`.
4. Tambahkan baris izin lokasi dari Listing 6.11, jalankan aplikasi sekali, lalu hapus kembali baris tersebut.

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

**Listing 6.11: Deklarasi izin lokasi untuk pengamatan manifest.**

**Penjelasan Listing 6.11:**

1. Baris ini ditulis sebagai anak langsung `<manifest>`, sejajar dengan `<application>`.
2. `ACCESS_FINE_LOCATION` termasuk izin berbahaya yang memerlukan persetujuan *user* saat aplikasi berjalan.
3. Aplikasi buku tamu tidak membaca lokasi, sehingga izin ini tidak menopang fitur apa pun.
4. Baris dihapus setelah pengamatan agar manifest kembali memuat izin minimum.

**Catatan:** deklarasi izin tanpa pemakaian menimbulkan pertanyaan pada peninjauan aplikasi. Prinsip izin minimum menuntut setiap izin memiliki fitur yang jelas, sehingga izin lokasi hanya ditampilkan sebagai bahan pengamatan pada aktivitas ini.

> ✅ **Checkpoint:** manifest menampilkan tiga Activity, `MainActivity` bertanda `exported="true"`, dua Activity lain bertanda `exported="false"`, dan baris izin lokasi kembali dihapus setelah pengamatan.

### Aktivitas 6.8 - Uji lima skenario navigasi

**Praktikkan:** tambahkan pembukaan peta melalui `Intent` implisit mengikuti Listing 6.12, lalu jalankan lima skenario berikut.

1. Buka `MainActivity.kt`, lalu tambahkan fungsi `bukaPetaKampus()` dari Listing 6.12 sebelum kurung kurawal penutup kelas.
2. Tambahkan import `android.content.ActivityNotFoundException` dan `android.net.Uri`.
3. Pasang listener tombol **Buka Peta Kampus** pada `onCreate` dengan `findViewById<Button>(R.id.tombolPeta).setOnClickListener { bukaPetaKampus() }`.
4. Jalankan aplikasi pada AVD melalui tombol **Run ▶**.
5. Kerjakan setiap skenario pada tabel dan amati perpindahan layar.
6. Tekan tombol *back* sistem pada halaman detail dan halaman bantuan.
7. Simpan tangkapan layar setiap skenario sebagai bukti uji.

```kotlin
private fun bukaPetaKampus() {
    val lokasi = Uri.parse("geo:0,0?q=Kampus")
    val intent = Intent(Intent.ACTION_VIEW, lokasi)
    try {
        startActivity(intent)
    } catch (e: ActivityNotFoundException) {
        AlertDialog.Builder(this)
            .setTitle("Aplikasi peta tidak tersedia")
            .setMessage("Pasang aplikasi peta terlebih dahulu untuk membuka lokasi kampus.")
            .setPositiveButton("Mengerti", null)
            .show()
    }
}
```

**Listing 6.12: Pembukaan peta melalui Intent implisit beserta penanganan kegagalan pada MainActivity.kt.**

**Penjelasan Listing 6.12:**

1. `Uri.parse("geo:0,0?q=Kampus")` menyusun alamat peta dengan kata kunci, sehingga aplikasi peta mencari lokasi kampus tanpa memerlukan koordinat pasti.
2. `Intent(Intent.ACTION_VIEW, lokasi)` tidak menyebut kelas tujuan, sehingga sistem memilih aplikasi peta yang terpasang.
3. Blok `try` memuat `startActivity` karena `Intent` implisit dapat gagal ketika tidak ada aplikasi yang mampu menanganinya.
4. `catch (e: ActivityNotFoundException)` menangkap kegagalan itu sebelum aplikasi berhenti.
5. `AlertDialog` memberi tahu *user* bahwa aplikasi peta tidak tersedia, dengan satu tombol **Mengerti**.

| Skenario | Tindakan | Hasil yang diharapkan |
|---|---|---|
| 1 | Isi formulir lengkap, pilih tanggal dan waktu, tekan **Simpan Kunjungan**, lalu **Simpan** | Halaman detail menampilkan nama, instansi, keperluan, dan waktu kunjungan |
| 2 | Tekan **Batal** pada `AlertDialog` | Dialog tertutup dan *user* tetap pada formulir |
| 3 | Tekan tombol *back* sistem pada halaman detail | Kembali ke formulir dengan inputan yang masih utuh |
| 4 | Tekan **Bantuan**, lalu tombol *back* | Halaman panduan terbuka, lalu kembali ke formulir |
| 5 | Tekan **Buka Peta Kampus** pada AVD tanpa aplikasi peta | `AlertDialog` **Aplikasi peta tidak tersedia** muncul tanpa aplikasi berhenti |

**Hasil yang diharapkan:** setiap perpindahan layar membawa data yang sesuai, alur kembali mempertahankan inputan formulir, dan kegagalan `Intent` implisit ditangani dengan pesan yang jelas.

> ✅ **Checkpoint:** kelima skenario berjalan sesuai tabel, dan tidak ada *error* pada panel **Logcat** saat tombol **Buka Peta Kampus** ditekan pada AVD tanpa aplikasi peta.

**Coba sendiri:** tambahkan layar peluncuran versi Activity, yaitu `SplashActivity` tanpa tampilan yang langsung membuka `MainActivity` melalui `Intent` lalu memanggil `finish()`. Daftarkan `SplashActivity` sebagai peluncur pada manifest, lalu kembalikan `MainActivity` sebagai peluncur setelah pengamatan selesai. Bandingkan hasilnya dengan layar peluncuran berbasis tema pada Aktivitas 1.

---

## C. Latihan mandiri

Kerjakan sendiri pada proyek `BukuTamu` yang sama. Ubah alur dan tampilan sesuai **hasil yang diharapkan** berikut, lalu pastikan seluruh **kriteria selesai** terpenuhi.

**Hasil yang diharapkan:** halaman detail memuat satu tombol tambahan untuk mengirim ringkasan kunjungan melalui aplikasi surel, dan formulir menolak kunjungan pada tanggal yang sudah lewat.

1. Tambahkan satu `Button` dengan id `tombolBagikan` pada `activity_detail.xml`.
2. Buat `Intent` implisit dengan `Intent.ACTION_SEND`, `type = "text/plain"`, dan `putExtra(Intent.EXTRA_TEXT, teksRingkasan)`.
3. Bungkus `startActivity` pada blok `try` dan `catch` untuk `ActivityNotFoundException`, lalu tampilkan `AlertDialog` bila aplikasi surel tidak tersedia.
4. Bandingkan tanggal pilihan dengan `Calendar.getInstance()` pada `MainActivity.kt`, lalu tampilkan pesan bila tanggal kunjungan sudah lewat.

**Kriteria selesai:**

1. Tombol **Bagikan** membuka pemilih aplikasi surel berisi ringkasan kunjungan.
2. Kegagalan `Intent` implisit ditangani tanpa menghentikan aplikasi.
3. Tanggal yang sudah lewat ditolak dengan pesan yang jelas sebelum `AlertDialog` konfirmasi muncul.
4. Ketiga Activity tetap terdaftar pada manifest dengan atribut `exported` yang sesuai.
5. Tangkapan layar lima skenario dan satu tangkapan layar kegagalan Intent implisit disimpan sebagai bukti uji.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada AVD atau perangkat yang digunakan, dan tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan. Simpan lembar ini bersama tangkapan layar sebagai bukti uji sesi.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Proyek dan *sync* (Aktivitas 6.1) | Panel **Build**: `BUILD SUCCESSFUL` | | |
| 2 | Layout kartu formulir (Aktivitas 6.2) | Tiga kolom inputan, dua tombol pemilih, tiga tombol tindakan | | |
| 3 | Pemilih tanggal dan waktu (Aktivitas 6.3) | Tanggal dan waktu tampil sesuai pilihan | | |
| 4 | Konfirmasi dan pengiriman (Aktivitas 6.4) | `AlertDialog` muncul, data terkirim setelah **Simpan** | | |
| 5 | Halaman detail (Aktivitas 6.5) | Empat baris data tampil dan tombol kembali berfungsi | | |
| 6 | Halaman bantuan (Aktivitas 6.6) | `WebView` menampilkan panduan tanpa koneksi internet | | |
| 7 | Manifest dan izin (Aktivitas 6.7) | Tiga Activity terdaftar dengan `exported` yang sesuai | | |
| 8 | Lima skenario (Aktivitas 6.8) | Perpindahan dan alur kembali sesuai tabel skenario | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 6.1 sampai 6.8 selesai dengan ✅ | |
| 2 | Data berpindah melalui `extras` dengan kunci berupa konstanta | |
| 3 | Data kosong pada `DetailActivity` ditangani dengan pesan yang jelas | |
| 4 | `exported` dan `intent-filter` pada manifest sesuai kebutuhan setiap Activity | |
| 5 | Izin lokasi hanya dipakai untuk pengamatan lalu dihapus kembali | |
| 6 | Kegagalan `Intent` implisit ditangani melalui `AlertDialog` | |
| 7 | Luaran disiapkan: ZIP proyek `BukuTamu` dan laporan PDF berisi tabel skenario, konfigurasi manifest beserta alasan, serta kendala dan solusi | |
