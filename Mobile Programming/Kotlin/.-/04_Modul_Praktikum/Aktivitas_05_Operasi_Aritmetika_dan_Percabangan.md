# Aktivitas 5 - Operasi Aritmetika dan Percabangan If When

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Operasi Aritmetika dan Percabangan If When |
| **Sub-CPMK** | Sub-CPMK 4 (kode 3.3): Menggunakan variabel `val` dan `var`, konstanta, tipe primitif dan String, konversi tipe, serta operator aritmetika, penugasan, perbandingan, dan logika untuk memproses Inputan Form; menangani Inputan kosong, nilai negatif, pembagian dengan nol, dan kegagalan konversi. Sub-CPMK 5 (kode 3.4): Menerapkan struktur kontrol `if`, `else if`, `else`, dan `when` beserta ekspresi Boolean untuk validasi dan penentuan kategori; menuliskan perulangan `for` dan `while` sederhana; memisahkan logika keputusan ke fungsi yang mudah dibaca; serta menerapkan resource style dan theme agar tampilan konsisten dan terbaca pada mode terang dan gelap. |
| **Proyek wajib** | `JajanBareng` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Mengonversi inputan `EditText` menjadi angka dengan `toDoubleOrNull` dan `toIntOrNull`, lalu menangani kegagalan konversi tanpa menghentikan aplikasi.
2. Membangun perhitungan promo, pajak, total bayar, dan bagian tiap orang dengan prioritas operasi, pembulatan, dan format rupiah yang benar.
3. Mengonfigurasi validasi numerik melalui `errorText` untuk inputan kosong, bukan angka, negatif, dan di luar batas jumlah orang.
4. Menerapkan `when` dan ekspresi Boolean untuk menetapkan kategori pengeluaran beserta uji batasnya.
5. Mengimplementasikan fungsi keputusan terpisah dan `data class` yang dibaca dengan perulangan `while` dan `for`.
6. Mengonfigurasi style, warna, dan `values-night` agar kartu hasil tetap terbaca pada mode terang dan gelap.
7. Mengevaluasi hasil pengujian aritmetika dan kategori dengan tabel kasus yang memuat hasil aktual dan hasil yang diharapkan.

## 2. Prasyarat, bahan & persiapan

- Selesaikan Aktivitas 4 (`PilihMenu`) terlebih dahulu karena aktivitas ini memakai `Spinner`, resource string, event `OnClick`, dan `MaterialCardView`.
- Aktivitas 3 telah memperkenalkan validasi `setError`, sehingga aktivitas ini tidak mengulangnya. Fokus aktivitas ini adalah konversi numerik aman dan penanganan nilai tidak sah.
- Android Studio rilis stabil dan satu AVD yang siap digunakan.
- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet untuk unduhan Gradle dan dependensi pada *sync* pertama.
- Proyek baru bernama `JajanBareng` (template **Empty Views Activity**, bahasa Kotlin).
- Alat tangkapan layar untuk bukti uji lima kasus aritmetika, delapan kasus kategori, dan tampilan mode gelap.

---

## A. Konsep: Aritmetika, Percabangan, dan Tema

### Variabel `val`, `var`, dan konversi teks menjadi angka

Kotlin membedakan nilai yang tidak berubah setelah ditetapkan dari nilai yang dapat diperbarui. `val` bersifat hanya baca, sedangkan `var` dapat diisi ulang selama program berjalan. Pemilihan yang tepat mencegah perubahan tidak sengaja pada data yang seharusnya tetap, misalnya tarif pajak yang sudah ditetapkan di dalam kode.

1. **`val`** dipakai untuk nilai yang tidak berubah setelah inisialisasi, misalnya total tagihan yang baru dibaca dari `EditText`.
2. **`var`** dipakai untuk nilai yang diperbarui, misalnya penghitung jumlah syarat yang terpenuhi di dalam perulangan.
3. **`const val`** dipakai untuk konstanta tingkat atas yang nilainya diketahui saat kompilasi.
4. **`toDoubleOrNull()`** mengubah teks menjadi `Double?` dan menghasilkan `null` untuk teks kosong, berisi huruf, atau memakai tanda baca yang salah.
5. **`toIntOrNull()`** melakukan hal yang sama untuk bilangan bulat, dipakai pada kolom jumlah orang.

`EditText` menyimpan inputan *user* sebagai `String`, bukan angka. Konversi yang gagal harus ditangani agar aplikasi tidak berhenti karena `NumberFormatException`. Fungsi `trim()` membuang spasi di awal dan akhir teks sebelum konversi, sedangkan `replace(",", ".")` membuat inputan desimal seperti `200000,5` tetap terbaca.

### Operator aritmetika, prioritas, dan pembagian dengan nol

Operator aritmetika mengikuti urutan pengerjaan yang sama dengan matematika: perkalian dan pembagian dikerjakan sebelum penjumlahan dan pengurangan, sedangkan tanda kurung mengubah urutan itu. Pembagian dua bilangan `Double` dengan pembagi nol menghasilkan `Infinity` atau `NaN`, bukan *error*, sehingga hasilnya tampil sebagai teks yang tidak bermakna pada layar. Pembagian dengan nol pada `Int` melempar `ArithmeticException` dan menghentikan aplikasi bila tidak diperiksa.

1. **`*` dan `/`** memiliki prioritas lebih tinggi daripada `+` dan `-`.
2. **`total * persen / 100`** dihitung dari kiri ke kanan dan menghasilkan `Double`.
3. **`persenPromo`** dibaca dari pilihan promo, lalu dipakai pada `potongan = total * persenPromo / 100`.
4. **`pajak`** hanya dihitung ketika switch pajak aktif, sehingga nilai nol pun tetap masuk ke penjumlahan.
5. **pemeriksaan jumlah orang** mencegah pembagian dengan nol dan pembagian yang tidak berguna.

### Pembulatan dan format rupiah

Nominal patungan jarang berupa bilangan bulat penuh, sedangkan pembayaran jajan memakai satuan uang yang mudah diserahkan. Pembulatan ke atas pada kelipatan lima ratus rupiah membuat setiap orang membayar nominal yang praktis, dan selisihnya tercatat sebagai kelebihan bersama.

1. **`ceil(nilai / 500.0) * 500`** membulatkan ke atas pada kelipatan lima ratus terdekat.
2. **`String.format` dengan `Locale.forLanguageTag("id-ID")`** menulis nominal memakai pemisah ribuan Indonesia.
3. **`"Rp " + hasil`** menambahkan satuan di depan angka setelah format diterapkan.
4. **`dibulatkan`** menjadi dasar penentuan kategori, sehingga uji batas dilakukan pada nilai yang benar-benar tampil di layar.

### Percabangan `if`, `when`, dan ekspresi Boolean

Percabangan memilih jalur kode berdasarkan nilai kebenaran suatu kondisi. `if` dipakai untuk satu kondisi tunggal, sedangkan `when` dipakai saat satu nilai dibandingkan dengan beberapa kemungkinan sekaligus. Aplikasi ini memakai keduanya: `if` untuk menolak inputan tidak sah, dan `when` untuk menetapkan kategori pengeluaran.

1. **`if (kondisi) { ... }`** menjalankan blok kode hanya ketika kondisi bernilai `true`.
2. **`else if`** menambahkan kondisi lain yang diperiksa berurutan dari atas ke bawah.
3. **`when { kondisi -> hasil }`** memeriksa beberapa kondisi Boolean tanpa menulis `else if` berulang, dan cabang pertama bernilai `true` yang dipakai.
4. **`&&`** menuntut dua syarat terpenuhi bersamaan, sedangkan `||` cukup salah satu benar.
5. **urutan cabang** menentukan hasil, sehingga batas yang lebih kecil ditulis lebih dahulu daripada batas yang lebih besar.

Urutan cabang menentukan hasil pengujian. Bila `perOrang <= 50000.0` ditulis sebelum `perOrang < 20000.0`, seluruh nilai di bawah lima puluh ribu masuk kategori yang salah, sehingga kategori Hemat tidak pernah tercapai.

### Fungsi terpisah dan `data class`

Fungsi memisahkan perhitungan dari tampilan. Activity membaca inputan dan menampilkan hasil, sedangkan `tentukanKategori` memutuskan kategori dan `tampilkanHasil` menyusun teks kartu. Pemisahan itu memudahkan pembacaan ulang aturan tanpa terganggu kode tampilan. Pengujian batas menjadi lebih mudah karena fungsi hanya bergantung pada nilai masukannya.

1. **parameter** membawa nilai yang dibutuhkan fungsi, misalnya `perOrang` atau `kategori`.
2. **tipe kembalian** ditulis eksplisit, misalnya `: String` untuk kode kategori.
3. **`private`** membatasi fungsi agar hanya dipakai di dalam Activity yang memuatnya.
4. **`data class Syarat`** memberi nama pada pasangan label dan status, sehingga `first` dan `second` tidak lagi menentukan makna.
5. **`listOf`** mengumpulkan beberapa objek `Syarat` menjadi koleksi yang dibaca berulang.

Kelas data tidak menggantikan fungsi keputusan. Kelas ini hanya membungkus nilai yang dibaca oleh `for` dan `while`, sedangkan aturan kategori tetap berada pada `tentukanKategori`.

### Perulangan `for` dan `while`

Perulangan menjalankan blok kode berkali-kali. `for` dipakai saat jumlah pengulangan mengikuti isi koleksi, sedangkan `while` dipakai saat pengulangan bergantung pada kondisi yang berubah di dalam blok. Pada aplikasi ini, daftar syarat menjadi koleksi yang diperiksa satu per satu, dan penghitungan syarat terpenuhi memakai `while`.

1. **`for ((label, lulus) in syarat)`** membongkar setiap elemen `List<Syarat>` melalui fungsi komponen yang dibuat otomatis oleh `data class`.
2. **`syarat[indeks]`** mengambil elemen berdasarkan posisi, dan `syarat.size` memberi jumlah elemen.
3. **`while (indeks < syarat.size)`** berhenti tepat setelah elemen terakhir diperiksa.
4. **`indeks++`** menambah penghitung pada setiap putaran, dan penghitung yang tidak bertambah membuat perulangan berjalan tanpa henti.
5. **akumulator** seperti `terpenuhi` menyimpan hasil pemeriksaan dan diperbarui di dalam perulangan.

### Resource style, theme, dan mode gelap

Style mengumpulkan atribut tampilan yang dipakai berulang, sedangkan theme menentukan tampilan seluruh aplikasi. Android memilih berkas resource sesuai kualifikasi folder, sehingga `values/colors.xml` dipakai pada mode terang dan `values-night/colors.xml` dipakai pada mode gelap tanpa perubahan kode Kotlin.

1. **`<style name="KartuHasil">`** menyimpan sudut, bayangan, dan warna latar kartu agar tidak ditulis ulang.
2. **`values-night/`** memuat salinan resource dengan nama sama dan nilai berbeda untuk mode gelap.
3. **`@color/warna_kartu`** merujuk warna yang otomatis berganti sesuai mode aktif.
4. **`getColor()`** mengubah id resource warna menjadi nilai yang dipakai `setTextColor`.
5. **kontras** diperiksa dengan membaca teks pada kedua mode, karena warna gelap yang terlalu mirip latar membuat teks tidak terbaca.

Mode gelap diuji melalui pengaturan AVD, bukan dengan mengubah warna secara manual di dalam kode. Bila warna kartu tetap terang pada mode gelap, berarti folder `values-night` belum memuat nama resource yang sama.

---

## B. Praktikum: Membangun Aplikasi JajanBareng

> Ikuti Aktivitas 5.1 sampai 5.10 secara berurutan dan jangan melompati ✅ checkpoint. Urutan ini menyiapkan resource dan fungsi sebelum dipakai, sehingga setiap langkah dapat disalin dan dijalankan tanpa *error* akibat berkas yang belum dibuat.

### Aktivitas 5.1 - Buat proyek JajanBareng

**Praktikkan:** buat proyek baru bernama `JajanBareng` melalui template **Empty Views Activity** dengan bahasa Kotlin.

1. Dari *Welcome Screen* Android Studio, klik **New Project**; bila jendela utama sudah terbuka, pilih menu **File → New → New Project**.
![Dialog Empty Views Activiti](assets/gambar/Aktivitas_05/5.0_dialog_empty_views_activity.png)

2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut persis.
   | Kolom | Nilai |
   |---|---|
   | Name | `JajanBareng` |
   | Package name | `com.example.jajanbareng` |
   | Save location | folder kerja milik sendiri (hindari folder berakar `C:\`) |
   | Language | **Kotlin** |
   | Minimum SDK | **API 24 (Android 7.0)** |
   | Build configuration language | *Kotlin DSL* |

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai tanpa menutup jendela progres.

**Catatan:** nama proyek ditulis tanpa spasi dan diawali huruf kapital, sedangkan **Package name** memakai huruf kecil seluruhnya. Bila *sync* gagal karena folder tujuan tidak dapat ditulis, pindahkan proyek ke dalam direktori pribadi lalu buat ulang proyek dari awal.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL` dan tidak ada tulisan merah.

![Dialog New Project untuk proyek JajanBareng](assets/gambar/Aktivitas_05/5.1_dialog_new_project_jajanbareng.png)

**Gambar 5.1: Dialog New Project untuk proyek JajanBareng.**


### Aktivitas 5.2 - Siapkan warna untuk mode terang dan gelap

**Praktikkan:** isi `colors.xml` pada folder `values`, lalu buat salinannya pada folder `values-night` dengan nilai yang lebih terang agar tetap terbaca di atas latar gelap.

1. Buka `app/res/values/colors.xml`, hapus seluruh isinya, lalu salin Listing 5.1.
2. Klik kanan folder `app/res`, pilih **New → Android Resource Directory**.
3. Isi **Directory name** dengan `values-night`, pilih **Resource type** `values`, lalu klik **OK**.
4. Buat berkas `colors.xml` di dalam `values-night`, lalu salin Listing 5.2.


```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="warna_latar">#FFF8F3</color>
    <color name="warna_kartu">#FFFFFF</color>
    <color name="warna_utama">#1B5E20</color>
    <color name="kategori_hemat">#1565C0</color>
    <color name="kategori_wajar">#2E7D32</color>
    <color name="kategori_sultan">#B71C1C</color>
</resources>
```


**Listing 5.1: `colors.xml` pada folder `values` untuk mode terang.**

**Penjelasan Listing 5.1:**

1. `warna_latar` dipakai sebagai latar layar dan `warna_kartu` menjadi latar kartu hasil.
2. `warna_utama` menjadi warna judul.
3. Tiga warna kategori membedakan tingkat pengeluaran tanpa mengubah tata letak.
4. Seluruh warna ditulis dalam format heksadesimal enam digit, sehingga nilainya dapat disalin ke folder `values-night` dengan penggantian terbatas.


```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="warna_latar">#121212</color>
    <color name="warna_kartu">#1E1E1E</color>
    <color name="warna_utama">#A5D6A7</color>
    <color name="kategori_hemat">#90CAF9</color>
    <color name="kategori_wajar">#A5D6A7</color>
    <color name="kategori_sultan">#EF9A9A</color>
</resources>
```


**Listing 5.2: `colors.xml` pada folder `values-night` untuk mode gelap.**

**Penjelasan Listing 5.2:**

1. Nama resource sama persis dengan Listing 5.1, sehingga tidak ada perubahan kode saat mode berganti.
2. `warna_latar` dan `warna_kartu` menjadi gelap agar layar tidak menyilaukan pada ruang minim cahaya.
3. Warna kategori diganti versi terang agar tetap kontras di atas latar gelap.
4. Android memilih berkas ini secara otomatis ketika mode gelap aktif pada perangkat atau AVD.

**Catatan:** nama berkas dan nama resource pada `values-night` harus sama dengan versi terang. Berkas yang hanya ada di satu folder membuat warna tidak berganti, sedangkan nama resource yang berbeda memicu *error* saat kompilasi.

> ✅ **Checkpoint:** panel **Project** menampilkan dua berkas `colors.xml`, satu di `values` dan satu di `values-night`, tanpa tanda merah pada keduanya.

### Aktivitas 5.3 - Terapkan style pada kartu hasil

**Praktikkan:** tambahkan satu style bernama `KartuHasil` pada `themes.xml` agar layout dapat memakainya pada langkah berikutnya.

1. Buka `app/res/values/themes.xml`.
2. Letakkan kursor sebelum `</resources>`, lalu salin Listing 5.3.
3. Simpan file.


```xml
<style name="KartuHasil" parent="Widget.Material3.CardView.Elevated">
    <item name="cardCornerRadius">12dp</item>
    <item name="cardElevation">2dp</item>
    <item name="cardBackgroundColor">@color/warna_kartu</item>
</style>
```


**Listing 5.3: Style `KartuHasil` pada `themes.xml`.**

**Penjelasan Listing 5.3:**

1. Nama `KartuHasil` menjadi rujukan `@style/KartuHasil` pada layout.
2. `parent="Widget.Material3.CardView.Elevated"` mewarisi seluruh atribut kartu bawaan Material3.
3. `cardBackgroundColor` merujuk `@color/warna_kartu`, sehingga latar kartu ikut berganti pada mode gelap.

> ✅ **Checkpoint:** berkas `themes.xml` tidak menampilkan atribut merah, dan style `KartuHasil` siap dipakai di layout.

### Aktivitas 5.4 - Susun Form patungan jajan

**Praktikkan:** ganti isi `activity_main.xml` dengan Form berisi dua `TextInputLayout`, pilihan promo, switch pajak, tombol hitung, dan kartu hasil. Salin Listing 5.4 dan Listing 5.5 secara berurutan menjadi satu berkas.

1. Buka `activity_main.xml` melalui `app/res/layout`, lalu klik tab **Code** atau **Split** di pojok kanan atas editor.
2. Hapus seluruh isi file, lalu salin Listing 5.4.
3. Letakkan kursor sebelum tag `</LinearLayout>` terakhir, lalu salin Listing 5.5.
4. Simpan file, lalu periksa tab **Split** agar tidak ada atribut merah.


```xml
<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:background="@color/warna_latar" android:fillViewport="true">
    <LinearLayout android:layout_width="match_parent"
        android:layout_height="wrap_content" android:orientation="vertical"
        android:padding="16dp">
        <TextView android:layout_width="match_parent" android:layout_height="wrap_content"
            android:text="JajanBareng" android:textColor="@color/warna_utama"
            android:textSize="20sp" android:textStyle="bold" />
        <com.google.android.material.textfield.TextInputLayout
            android:id="@+id/inputTotal" style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
            android:layout_width="match_parent" android:layout_height="wrap_content"
            android:layout_marginTop="16dp" app:prefixText="Rp " android:hint="Total tagihan">
            <com.google.android.material.textfield.TextInputEditText
                android:id="@+id/editTotal" android:layout_width="match_parent"
                android:layout_height="wrap_content" android:inputType="numberDecimal" />
        </com.google.android.material.textfield.TextInputLayout>
        <com.google.android.material.textfield.TextInputLayout
            android:id="@+id/inputOrang" style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
            android:layout_width="match_parent" android:layout_height="wrap_content"
            android:layout_marginTop="12dp" android:hint="Jumlah orang">
            <com.google.android.material.textfield.TextInputEditText
                android:id="@+id/editOrang" android:layout_width="match_parent"
                android:layout_height="wrap_content" android:inputType="number" />
        </com.google.android.material.textfield.TextInputLayout>
```


**Listing 5.4: Bagian awal `activity_main.xml` berisi judul dan dua kolom inputan.**

**Penjelasan Listing 5.4:**

1. Root `ScrollView` memakai `@color/warna_latar` yang sudah dibuat pada Aktivitas 5.2.
2. `inputTotal` memakai `app:prefixText="Rp "` agar satuan rupiah tampil di dalam kotak tanpa ikut terbaca sebagai nilai.
3. `editTotal` memakai `android:hint="Total tagihan"` dan `inputType="numberDecimal"`, sedangkan `editOrang` memakai `android:hint="Jumlah orang"` dan `inputType="number"` karena jumlah orang selalu bilangan bulat.
4. Kedua `TextInputEditText` berada di dalam `TextInputLayout` agar pesan kesalahan dapat menempel pada kolom yang salah.


```xml
        <TextView android:layout_width="match_parent" android:layout_height="wrap_content"
            android:layout_marginTop="16dp" android:text="Promo" />
        <RadioGroup android:id="@+id/grupPromo" android:layout_width="match_parent"
            android:layout_height="wrap_content" android:orientation="horizontal">
            <RadioButton android:id="@+id/radio0" android:layout_width="wrap_content"
                android:layout_height="wrap_content" android:checked="true" android:text="Tanpa promo" />
            <RadioButton android:id="@+id/radio10" android:layout_width="wrap_content"
                android:layout_height="wrap_content" android:text="Promo 10%" />
            <RadioButton android:id="@+id/radio20" android:layout_width="wrap_content"
                android:layout_height="wrap_content" android:text="Promo 20%" />
        </RadioGroup>
        <com.google.android.material.switchmaterial.SwitchMaterial
            android:id="@+id/switchPajak" android:layout_width="match_parent"
            android:layout_height="wrap_content" android:layout_marginTop="12dp"
            android:checked="true" android:text="Tambah pajak layanan 5%" />
        <Button android:id="@+id/tombolHitung" android:layout_width="wrap_content"
            android:layout_height="wrap_content" android:layout_marginTop="16dp"
            android:layout_gravity="center_horizontal" android:text="Hitung Patungan" />
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/kartuHasil" style="@style/KartuHasil"
            android:layout_width="match_parent" android:layout_height="wrap_content"
            android:layout_marginTop="16dp" android:visibility="gone">
            <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"
                android:orientation="vertical" android:padding="16dp">
                <TextView android:id="@+id/teksRincian" android:layout_width="match_parent"
                    android:layout_height="wrap_content" android:lineSpacingExtra="4dp" />
                <TextView android:id="@+id/teksKategori" android:layout_width="match_parent"
                    android:layout_height="wrap_content" android:layout_marginTop="8dp"
                    android:textSize="16sp" android:textStyle="bold" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>
    </LinearLayout>
</ScrollView>
```


**Listing 5.5: Bagian akhir `activity_main.xml` berisi promo, switch pajak, tombol, dan kartu hasil.**

**Penjelasan Listing 5.5:**

1. `grupPromo` berisi tiga `RadioButton`, dan `radio0` berstatus `android:checked="true"` sehingga persen promo selalu punya nilai awal.
2. `switchPajak` berstatus aktif secara awal, sehingga kondisi Boolean langsung dapat diamati saat uji pertama.
3. `kartuHasil` memakai `style="@style/KartuHasil"` yang sudah dibuat pada Aktivitas 5.3, dan `android:visibility="gone"` agar kartu baru tampil setelah perhitungan berhasil.
4. `teksRincian` menampung rincian biaya, sedangkan `teksKategori` menampilkan kategori beserta warnanya.

> ✅ **Checkpoint:** tab **Split** menampilkan dua kolom inputan berawalan `Rp`, tiga pilihan promo, satu switch pajak aktif, satu tombol **Hitung Patungan**, dan satu kartu hasil yang tersembunyi.

![Pratinjau layout JajanBareng pada tab Split](assets/gambar/Aktivitas_05/5.2_layout_jajanbareng_split.png)


**Gambar 5.2: Pratinjau layout JajanBareng pada tab Split.**


### Aktivitas 5.5 - Baca inputan dan konversi dengan aman

**Praktikkan:** ganti seluruh isi `MainActivity.kt` dengan Listing 5.6, lalu jalankan aplikasi untuk memastikan konversi berjalan.

1. Buka `MainActivity.kt` melalui `app/java/com.example.jajanbareng`.
2. Hapus seluruh isi file, lalu salin Listing 5.6 secara persis.
3. Simpan file, lalu jalankan aplikasi pada AVD melalui tombol **Run ▶**.
4. Isi total tagihan `200000` dan jumlah orang `4`, tekan **Hitung Patungan**, lalu amati `Toast` yang muncul.


```kotlin
package com.example.jajanbareng

import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.RadioGroup
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.card.MaterialCardView
import com.google.android.material.switchmaterial.SwitchMaterial
import com.google.android.material.textfield.TextInputEditText
import com.google.android.material.textfield.TextInputLayout

class MainActivity : AppCompatActivity() {
    private lateinit var inputTotal: TextInputLayout
    private lateinit var inputOrang: TextInputLayout
    private lateinit var editTotal: TextInputEditText
    private lateinit var editOrang: TextInputEditText
    private lateinit var grupPromo: RadioGroup
    private lateinit var switchPajak: SwitchMaterial
    private lateinit var kartuHasil: MaterialCardView
    private lateinit var teksRincian: TextView
    private lateinit var teksKategori: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        inputTotal = findViewById(R.id.inputTotal)
        inputOrang = findViewById(R.id.inputOrang)
        editTotal = findViewById(R.id.editTotal)
        editOrang = findViewById(R.id.editOrang)
        grupPromo = findViewById(R.id.grupPromo)
        switchPajak = findViewById(R.id.switchPajak)
        kartuHasil = findViewById(R.id.kartuHasil)
        teksRincian = findViewById(R.id.teksRincian)
        teksKategori = findViewById(R.id.teksKategori)
        findViewById<Button>(R.id.tombolHitung).setOnClickListener { bacaIsian() }
    }

    private fun bacaIsian() {
        val total = editTotal.text.toString().trim().replace(",", ".").toDoubleOrNull()
        val jumlahOrang = editOrang.text.toString().trim().toIntOrNull()
        if (total == null || jumlahOrang == null) {
            Toast.makeText(this, "Inputan belum berupa angka", Toast.LENGTH_SHORT).show()
            return
        }
        Toast.makeText(this, "Total $total untuk $jumlahOrang orang", Toast.LENGTH_SHORT).show()
    }
}
```


**Listing 5.6: `MainActivity.kt` dengan pembacaan inputan dan konversi angka yang aman dari *error*.**

**Penjelasan Listing 5.6:**

1. Seluruh komponen yang dipakai pada aktivitas ini dideklarasikan dengan `lateinit` lalu dihubungkan melalui `findViewById` pada `onCreate`.
2. `replace(",", ".")` mengubah koma desimal menjadi titik sebelum `toDoubleOrNull`, sehingga inputan `200000,5` tetap terbaca.
3. `toDoubleOrNull()` dan `toIntOrNull()` menghasilkan `null` saat inputan kosong atau bukan angka, sehingga aplikasi tidak berhenti karena `NumberFormatException`.
4. Pemeriksaan `total == null || jumlahOrang == null` menghentikan proses lebih awal dengan `return`.
5. `Toast` kedua hanya berjalan pada data yang sah, sebagai bukti bahwa nilai `Double` dan `Int` benar-benar terbaca.

> ✅ **Checkpoint:** inputan `200000` dan `4` menghasilkan `Toast` berisi `Total 200000.0 untuk 4 orang`, sedangkan inputan berisi huruf menghasilkan `Toast` peringatan tanpa aplikasi berhenti.

![Form JajanBareng berjalan pada AVD](assets/gambar/Aktivitas_05/5.3_form_jajanbareng_di_avd.png)


**Gambar 5.3: Form JajanBareng terisi total tagihan dan jumlah orang pada AVD.**

### Aktivitas 5.6 - Siapkan fungsi perhitungan dan tampilan hasil

**Praktikkan:** tambahkan fungsi `rupiah`, `tentukanKategori`, `tampilkanHasil`, dan `warnaKategori` sebelum kurung kurawal penutup `MainActivity`. Fungsi ini disiapkan lebih dulu agar perhitungan dan validasi pada langkah berikutnya dapat langsung memanggilnya.

1. Buka `MainActivity.kt`, lalu tambahkan `import java.util.Locale` pada bagian atas file setelah blok import yang ada.
2. Letakkan kursor sebelum baris `}` terakhir, lalu salin Listing 5.7.
3. Salin Listing 5.8 tepat di bawah Listing 5.7.
4. Salin Listing 5.9 tepat di bawah Listing 5.8.
5. Simpan file.


```kotlin
private fun rupiah(nilai: Double): String =
    "Rp " + String.format(Locale.forLanguageTag("id-ID"), "%,.0f", nilai)

private fun tentukanKategori(perOrang: Double): String = when {
    perOrang < 20000.0 -> "Hemat"
    perOrang <= 50000.0 -> "Wajar"
    else -> "Sultan"
}
```


**Listing 5.7: Fungsi format rupiah dan penentu kategori.**

**Penjelasan Listing 5.7:**

1. `rupiah` memakai lokal `id-ID`, sehingga nominal tampil sebagai `Rp 47.500`.
2. `tentukanKategori` memakai `when` tanpa subjek, dan cabang pertama bernilai `true` yang dipakai.
3. Batas `20000.0` ditulis lebih dulu daripada `50000.0`, sehingga kategori Hemat tidak tertutup oleh kategori Wajar.
4. Cabang `else` menampung seluruh nilai di atas lima puluh ribu rupiah.


```kotlin
private data class Syarat(val label: String, val terpenuhi: Boolean)

private fun tampilkanHasil(
    total: Double, potongan: Double, pajak: Double, totalBayar: Double,
    dibulatkan: Double, jumlahOrang: Int, kategori: String
) {
    val syarat = listOf(
        Syarat("Total di atas Rp 0", total > 0.0),
        Syarat("Jumlah orang minimal 2", jumlahOrang >= 2),
        Syarat("Bagian per orang di bawah Rp 50.000", dibulatkan < 50000.0)
    )
    var terpenuhi = 0
    var indeks = 0
    while (indeks < syarat.size) {
        if (syarat[indeks].terpenuhi) terpenuhi++
        indeks++
    }
    val daftar = StringBuilder()
    for ((label, lulus) in syarat) {
        daftar.append("${if (lulus) "✓" else "✗"} $label\n")
    }
    teksRincian.text = "Total: ${rupiah(total)}\nPromo: ${rupiah(potongan)}\n" +
        "Pajak: ${rupiah(pajak)}\nTotal bayar: ${rupiah(totalBayar)}\n" +
        "Tiap orang: ${rupiah(dibulatkan)}\nSyarat: $terpenuhi dari ${syarat.size}\n" + daftar
    teksKategori.text = "Kategori $kategori"
    teksKategori.setTextColor(getColor(warnaKategori(kategori)))
    kartuHasil.visibility = View.VISIBLE
}
```


**Listing 5.8: Kelas data syarat, fungsi `tampilkanHasil`, perulangan `while` dan `for`.**

**Penjelasan Listing 5.8:**

1. `private data class Syarat` membungkus label dan status terpenuhi dalam satu objek, sehingga `first` dan `second` tidak lagi menentukan makna.
2. `while (indeks < syarat.size)` menghitung `terpenuhi` melalui properti `terpenuhi` pada setiap `Syarat`.
3. `for ((label, lulus) in syarat)` membongkar objek menjadi dua nilai untuk menyusun daftar bertanda ✓ atau ✗.
4. `StringBuilder` menyusun daftar baris sebelum teks ditetapkan pada `teksRincian`.
5. `getColor(warnaKategori(kategori))` mengubah id resource warna menjadi nilai yang dipakai `setTextColor`.


```kotlin
private fun warnaKategori(kategori: String): Int = when (kategori) {
    "Hemat" -> R.color.kategori_hemat
    "Wajar" -> R.color.kategori_wajar
    else -> R.color.kategori_sultan
}
```


**Listing 5.9: Fungsi pemetaan kategori ke id warna resource.**

**Penjelasan Listing 5.9:**

1. Fungsi memakai `when` dengan subjek `kategori`, sehingga tiap nilai kategori memetakan satu resource warna.
2. Cabang `else` menampung kategori Sultan sekaligus menjadi jalur pengaman bila ada nilai kategori lain.
3. Nilai kembalian berupa id resource, lalu dikonversi dengan `getColor()` di Listing 5.8.

**Coba sendiri:** ubah urutan cabang pada `tentukanKategori` sehingga `perOrang <= 50000.0` diperiksa sebelum `perOrang < 20000.0`. Simpan perubahan, lalu setelah Aktivitas 5.7 selesai uji nilai per orang `15000` dan amati kategori yang muncul. Kembalikan urutan cabang seperti Listing 5.7.

> ✅ **Checkpoint:** `MainActivity.kt` tidak menampilkan *error* merah, dan fungsi `rupiah`, `tentukanKategori`, `tampilkanHasil`, serta `warnaKategori` sudah tersedia sebelum dipakai.


### Aktivitas 5.7 - Hitung promo, pajak, dan bagian tiap orang

**Praktikkan:** ganti `Toast` kedua pada `bacaIsian()` dengan blok perhitungan pada Listing 5.10, lalu tambahkan dua import yang dibutuhkan.

1. Buka `MainActivity.kt`, lalu ganti baris `Toast.makeText(this, "Total $total untuk $jumlahOrang orang", Toast.LENGTH_SHORT).show()` dengan Listing 5.10.
2. Tambahkan `import kotlin.math.ceil` pada bagian atas file, setelah blok import yang ada.
3. Simpan file, lalu jalankan aplikasi.
4. Isi total tagihan `200000`, jumlah orang `4`, pilih **Promo 10%**, lalu biarkan switch pajak aktif dan tekan **Hitung Patungan**.


```kotlin
val persenPromo = when (grupPromo.checkedRadioButtonId) {
    R.id.radio10 -> 10.0
    R.id.radio20 -> 20.0
    else -> 0.0
}
val potongan = total * persenPromo / 100
val setelahPromo = total - potongan
val pajak = if (switchPajak.isChecked) setelahPromo * 0.05 else 0.0
val totalBayar = setelahPromo + pajak
val perOrang = totalBayar / jumlahOrang
val dibulatkan = ceil(perOrang / 500.0) * 500
val kategori = tentukanKategori(dibulatkan)
tampilkanHasil(total, potongan, pajak, totalBayar, dibulatkan, jumlahOrang, kategori)
```


**Listing 5.10: Blok perhitungan yang menggantikan `Toast` kedua pada `bacaIsian()`.**

**Penjelasan Listing 5.10:**

1. `persenPromo` dibaca dari `grupPromo.checkedRadioButtonId` dengan `when`, dan cabang `else` menetapkan 0 persen saat tidak ada promo dipilih.
2. `potongan = total * persenPromo / 100` dihitung dari kiri ke kanan dan menghasilkan `Double`.
3. `pajak` memakai `if` sebagai ekspresi, sehingga bernilai `0.0` ketika switch pajak tidak aktif.
4. `dibulatkan = ceil(perOrang / 500.0) * 500` membulatkan ke atas pada kelipatan lima ratus rupiah.
5. `tentukanKategori` dan `tampilkanHasil` sudah didefinisikan pada Aktivitas 5.6, sehingga blok ini dapat dijalankan langsung.

> ✅ **Checkpoint:** tagihan `200000` dengan promo 10 persen, pajak aktif, dan 4 orang menghasilkan bagian tiap orang `Rp 47.500` dan kategori **Wajar**.

![Kartu hasil perhitungan patungan jajan](assets/gambar/Aktivitas_05/5.4_hasil_perhitungan.png)

**Gambar 5.4: Kartu hasil perhitungan setelah tombol Hitung Patungan ditekan.**

### Aktivitas 5.8 - Deteksi inputan tidak sah

**Praktikkan:** ganti blok `if (total == null || jumlahOrang == null)` pada Listing 5.6 dengan Listing 5.11, lalu uji setiap kondisi gagal satu per satu.

1. Buka `MainActivity.kt`, lalu ganti blok `if (total == null || jumlahOrang == null)` beserta isinya dengan Listing 5.11.
2. Simpan file, lalu jalankan aplikasi untuk menguji inputan kosong, negatif, dan jumlah orang di luar rentang.
3. Hapus import `android.widget.Toast` bila Android Studio menandainya abu-abu karena `Toast` tidak lagi dipakai.


```kotlin
if (total == null) {
    inputTotal.error = "Total tagihan wajib diisi dengan angka"
    return
} else {
    inputTotal.error = null
}
if (total <= 0.0) {
    inputTotal.error = "Total tagihan harus lebih dari 0"
    return
}
if (jumlahOrang == null) {
    inputOrang.error = "Jumlah orang wajib diisi dengan angka"
    return
} else {
    inputOrang.error = null
}
if (jumlahOrang < 2) {
    inputOrang.error = "Jumlah orang minimal 2"
    return
}
if (jumlahOrang > 20) {
    inputOrang.error = "Jumlah orang maksimal 20"
    return
}
```


**Listing 5.11: Pemeriksaan inputan kosong, negatif, dan batas jumlah orang pada `bacaIsian()`.**

**Penjelasan Listing 5.11:**

1. Pemeriksaan `total == null` mendeteksi inputan kosong atau teks yang bukan angka, lalu mengisi `inputTotal.error` dengan pesan yang menyebut kolomnya.
2. Cabang `else` memanggil `inputTotal.error = null` agar pesan lama hilang setelah inputan diperbaiki.
3. Pemeriksaan `total <= 0.0` menolak tagihan nol dan negatif karena keduanya tidak mungkin terjadi pada struk jajan.
4. Pemeriksaan `jumlahOrang < 2` mencegah pembagian yang tidak berguna, dan `jumlahOrang > 20` membatasi patungan pada satu meja yang wajar.
5. Setiap kondisi gagal diakhiri `return`, sehingga baris perhitungan tidak dijalankan pada data yang belum sah.

**Catatan:** kode pada Listing 5.11 menggantikan blok pemeriksaan `null` pada Listing 5.6. Setelah penggantian, pesan kesalahan muncul menempel pada kotak inputan, bukan lagi sebagai `Toast`.

> ✅ **Checkpoint:** kolom total yang dikosongkan menampilkan **Total tagihan wajib diisi dengan angka** pada kotak inputan, dan inputan `1` pada jumlah orang menampilkan **Jumlah orang minimal 2** tanpa mengubah kartu hasil.

![Pesan errorText pada kolom total tagihan](assets/gambar/Aktivitas_05/5.5_validasi_total.png)

**Gambar 5.5: Pesan errorText pada kolom total tagihan akibat inputan kosong.**


### Aktivitas 5.9 - Uji lima kasus perhitungan

**Praktikkan:** jalankan lima kasus uji berikut, catat hasil aktual, lalu bandingkan dengan hasil yang diharapkan.

1. Jalankan aplikasi pada AVD melalui tombol **Run ▶**.
2. Kerjakan setiap kasus pada tabel, lalu tekan **Hitung Patungan**.
3. Catat hasil aktual pada tabel laporan dan tandai kasus yang tidak sesuai.
4. Perbaiki aktivitas terkait bila ada kasus yang gagal sebelum melanjutkan.

| Kasus | Total | Orang | Promo | Pajak | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|---|---|---|
| 1 | `200000` | `4` | 10% | aktif | Total bayar Rp 189.000, tiap orang Rp 47.500, Wajar | |
| 2 | `120000` | `3` | 0% | nonaktif | Tiap orang Rp 40.000, Wajar | |
| 3 | `50000` | `2` | 20% | nonaktif | Tiap orang Rp 20.000, Wajar | |
| 4 | kosong | `4` | 10% | aktif | Pesan **Total tagihan wajib diisi dengan angka** | |
| 5 | `-5000` | `4` | 10% | aktif | Pesan **Total tagihan harus lebih dari 0** | |

**Hasil yang diharapkan:** tiga kasus pertama menampilkan kartu rincian dengan nominal yang sesuai, dua kasus terakhir menampilkan pesan kesalahan pada kolom yang salah, dan aplikasi tetap berjalan pada seluruh kasus.

> ✅ **Checkpoint:** kelima kasus menghasilkan keluaran sesuai kolom harapan, dan aplikasi tidak berhenti pada kasus berisi inputan kosong maupun negatif.

### Aktivitas 5.10 - Uji batas kategori dan mode gelap

**Praktikkan:** jalankan delapan kasus uji berikut, lalu ulangi satu kasus pada mode gelap AVD. Seluruh kasus memakai promo 0 persen dan switch pajak nonaktif agar nilai per orang sama dengan total dibagi jumlah orang.

1. Jalankan aplikasi pada AVD, lalu kerjakan setiap baris pada tabel kasus.
2. Catat hasil aktual dan cocokkan dengan kolom harapan.
3. Buka **Settings → Display → Dark theme** pada AVD, lalu ulangi kasus kelima.
4. Amati warna latar, warna kartu, dan warna teks kategori; simpan tangkapan layar kedua mode.

| Kasus | Total | Orang | Hasil yang diharapkan |
|---|---|---|---|
| 1 | `39000` | `2` | Tiap orang Rp 19.500, kategori Hemat |
| 2 | `40000` | `2` | Tiap orang Rp 20.000, kategori Wajar, batas bawah Wajar |
| 3 | `100000` | `2` | Tiap orang Rp 50.000, kategori Wajar, batas atas Wajar |
| 4 | `101000` | `2` | Tiap orang Rp 50.500, kategori Sultan |
| 5 | `200000` | `4` | Tiap orang Rp 50.000, kategori Wajar, diuji ulang pada mode gelap |
| 6 | kosong | `4` | Pesan **Total tagihan wajib diisi dengan angka** |
| 7 | `200000` | `1` | Pesan **Jumlah orang minimal 2** |
| 8 | `200000` | `25` | Pesan **Jumlah orang maksimal 20** |

**Hasil yang diharapkan:** delapan kasus menampilkan kategori atau pesan sesuai kolom harapan, baris syarat menandai syarat yang gagal, dan tampilan mode gelap memakai latar gelap dengan teks kategori yang tetap terbaca.

> ✅ **Checkpoint:** batas 19.500, 20.000, 50.000, dan 50.500 menghasilkan kategori yang berbeda tepat pada nilai batas, dan mode gelap menampilkan latar gelap tanpa teks yang hilang.

![Tampilan JajanBareng pada mode gelap](assets/gambar/Aktivitas_05/5.6_mode_gelap.png)

**Gambar 5.6: Tampilan JajanBareng pada mode gelap dengan warna dari folder values-night.**

---

## C. Latihan mandiri

Kerjakan sendiri pada proyek `JajanBareng` yang sama. Ubah aturan dan tampilan sesuai hasil yang diharapkan berikut, lalu pastikan seluruh kriteria selesai terpenuhi.

**Hasil yang diharapkan:** daftar syarat bertambah menjadi empat butir, kategori Sultan menyebut alasan yang berlaku, dan tombol **Atur Ulang** mengembalikan Form ke keadaan awal.

1. Tambahkan syarat keempat pada `listOf` di Listing 5.8, yaitu `Syarat("Promo minimal 10 persen", persenPromo >= 10.0)`. Teruskan `persenPromo` sebagai parameter `tampilkanHasil`.
2. Ubah cabang Sultan pada Listing 5.7 sehingga hasilnya menyebut kategori Sultan tanpa mengubah ambang batasnya.
3. Tambahkan satu `Button` dengan id `tombolReset` pada Listing 5.5, lalu pasang `setOnClickListener` yang mengosongkan kedua kolom, memilih `radio0`, mengaktifkan `switchPajak`, menyembunyikan `kartuHasil`, dan menghapus seluruh pesan kesalahan.
4. Pastikan penghitungan `terpenuhi` dan daftar bertanda ✓ atau ✗ tetap benar setelah syarat bertambah.

**Kriteria selesai:**

1. Form menampilkan dua kolom inputan, tiga pilihan promo, satu switch pajak, dan dua tombol.
2. Daftar syarat pada kartu hasil memuat empat butir dengan tanda ✓ atau ✗ yang sesuai.
3. Kategori Sultan tetap muncul untuk nilai di atas Rp 50.000 setelah keterangannya diubah.
4. Tombol **Atur Ulang** mengembalikan Form ke keadaan awal tanpa menutup aplikasi.
5. Warna kategori tetap kontras pada mode terang dan mode gelap.
6. Tangkapan layar hasil kategori Hemat, Wajar, dan Sultan pada kedua mode disimpan sebagai bukti uji.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada AVD atau perangkat yang digunakan, dan tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan. Simpan lembar ini bersama tangkapan layar sebagai bukti uji sesi.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Proyek dan *sync* (Aktivitas 5.1) | Panel **Build**: `BUILD SUCCESSFUL` | | |
| 2 | Warna terang dan gelap (Aktivitas 5.2) | Dua `colors.xml` pada `values` dan `values-night` | | |
| 3 | Style kartu (Aktivitas 5.3) | `KartuHasil` terdefinisi di `themes.xml` dan siap dipakai | | |
| 4 | Layout Form (Aktivitas 5.4) | Dua kolom berawalan `Rp`, tiga promo, switch pajak, tombol, kartu tersembunyi | | |
| 5 | Konversi angka yang aman dari *error* (Aktivitas 5.5) | `Toast` menampilkan nilai hasil konversi tanpa aplikasi berhenti | | |
| 6 | Fungsi keputusan (Aktivitas 5.6) | `rupiah`, `tentukanKategori`, `tampilkanHasil`, dan `warnaKategori` tersedia | | |
| 7 | Perhitungan dan pembulatan (Aktivitas 5.7) | Kartu menampilkan promo, pajak, total bayar, dan tiap orang | | |
| 8 | Validasi inputan (Aktivitas 5.8) | `errorText` muncul pada kolom kosong, negatif, dan jumlah orang tidak sah | | |
| 9 | Lima kasus perhitungan (Aktivitas 5.9) | Seluruh kasus sesuai kolom harapan tanpa aplikasi berhenti | | |
| 10 | Perulangan (Aktivitas 5.6 dan 5.7) | `while` menghitung syarat, `for` menampilkan daftar bertanda ✓ atau ✗ | | |
| 11 | Batas kategori (Aktivitas 5.10) | Kasus 1 sampai 4 menghasilkan kategori sesuai tabel | | |
| 12 | Mode gelap (Aktivitas 5.10) | Latar gelap, kartu gelap, dan teks kategori tetap terbaca | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 5.1 sampai 5.10 selesai dengan ✅ | |
| 2 | Konversi memakai `toDoubleOrNull` dan `toIntOrNull` tanpa `NumberFormatException` | |
| 3 | Prioritas operasi dan pembulatan menghasilkan nominal yang sesuai tabel kasus uji | |
| 4 | Empat kondisi gagal (kosong, negatif, bukan angka, jumlah orang tidak sah) tertangani | |
| 5 | Logika kategori berada pada fungsi `tentukanKategori`, bukan di dalam listener tombol | |
| 6 | Perulangan `while` dan `for` dipakai untuk menghitung dan menampilkan daftar syarat | |
| 7 | Batas 19.500, 20.000, 50.000, dan 50.500 diuji tepat pada nilainya | |
| 8 | Style dan warna pada mode terang maupun gelap terbaca tanpa teks yang hilang | |
| 9 | Luaran disiapkan: ZIP proyek `JajanBareng` dan laporan PDF berisi tabel lima kasus perhitungan, delapan kasus kategori, tangkapan layar kedua mode, serta kendala dan solusi | |
