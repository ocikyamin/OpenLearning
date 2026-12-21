# Aktivitas 1 - Struktur Proyek dan UI Dasar

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Struktur Proyek Android dan UI Dasar |
| **Sub-CPMK** | Sub-CPMK 1 (kode 1.1) dan Sub-CPMK 2 (kode 3.1): Menganalisis karakteristik aplikasi mobile, arsitektur dasar Android, tahapan pengembangan aplikasi, dan konsep dasar Kotlin, menyiapkan lingkungan pengembangan Android Studio, SDK, dan emulator, serta membangun struktur proyek dan menjalankan aplikasi tampilan dasar pada emulator. |
| **Proyek wajib** | - |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Membangun dan menjalankan aplikasi pertama pada Android Virtual Device (AVD).
2. Membuat proyek baru **Empty Views Activity** berbahasa Kotlin.
3. Menelusuri struktur proyek: sumber, resource, manifest, dan file Gradle.
4. Menyusun layout berisi TextView dan Button pada LinearLayout melalui atribut `id`, `text`, `layout_width`, `layout_height`, `padding`, dan `textSize`.
5. Menjalankan aplikasi pada emulator serta membaca pesan build bila terjadi *error*.
6. Menambahkan layar peluncuran (*splash screen*) melalui `windowBackground` pada tema dan mengembalikan tema Activity di dalam `onCreate`.

## 2. Prasyarat, bahan & persiapan

- Pastikan instalasi Android Studio dan pembuatan AVD sudah selesai sebelum aktivitas ini dimulai (panduannya ada pada Aktivitas 0).
- Android Studio rilis stabil dan satu AVD yang sudah terpasang.
- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet untuk unduhan Gradle dan dependensi pada *sync* pertama.
- Folder kerja milik sendiri untuk menyimpan proyek.
- Aplikasi tangkapan layar untuk bukti uji.

---

## A. Konsep: Arsitektur Dasar Proyek Android

### Struktur proyek dan modul `app`

Proyek Android yang dibuat melalui Android Studio tersusun atas satu atau lebih **modul**. Template **Empty Views Activity** yang digunakan pada aktivitas ini hanya membuat satu modul bernama `app`, dan seluruh kode, resource, serta konfigurasi berada di dalamnya. Mengenali isi modul `app` sejak awal memudahkan penelusuran saat build gagal dan penambahan layar pada aktivitas berikutnya. Pesan *error* hampir selalu menunjuk salah satu file di dalam modul ini.

Empat file berikut selalu digunakan di sepanjang modul ini dan perlu dikenali sejak awal:

![Project pane menampilkan empat file inti modul app](assets/gambar/Aktivitas_01/1.1_app_project_pane.png)

**Gambar 1.1: Empat file inti modul `app` pada Project pane.**

**Catatan:** angka 1 sampai 4 pada tangkapan layar adalah penanda, bukan bagian tampilan Android Studio. Penanda itu menunjuk urutan butir di bawah.

1. **`MainActivity.kt`** memuat logika aplikasi berbahasa Kotlin, termasuk cara layout dimuat dan apa yang terjadi saat tombol ditekan.
2. **`activity_main.xml`** memuat susunan tampilan yang dibaca sistem untuk menampilkan layar aplikasi.
3. **`AndroidManifest.xml`** menjadi identitas aplikasi bagi sistem perangkat. File ini mendaftarkan layar pembuka dan izin yang dibutuhkan.
4. **`build.gradle.kts`** memegang konfigurasi build modul `app`, seperti versi SDK yang digunakan dan daftar library tambahan (*dependency*).

**Project view** Android mengganti jalur file yang panjang dengan pintasan yang mudah dibaca pada **Project pane**. Saat sebuah file sulit ditemukan, bagian berikut adalah tempat pertama yang diperiksa.

**Bagian pada Project pane:**

1. **Folder `manifests`** memuat `AndroidManifest.xml`.
2. **Folder `kotlin+java`** memuat source code Kotlin yang tersusun mengikuti tingkatan nama *package*.
3. **Folder `res`** memuat resource tampilan dan aset, yaitu `layout` (file XML layout), `drawable` (file gambar), `values` (definisi warna, teks, dan gaya), dan `mipmap` (ikon aplikasi).
4. **Kelompok Project Gradle Files** berada di bagian bawah pane, terpisah dari folder sumber aplikasi, dan memuat konfigurasi build tingkat proyek, yaitu `settings.gradle.kts`, `gradle.properties`, serta versi Gradle wrapper.

### Tema aplikasi dan layar peluncuran

Setiap Activity memakai **tema**, yaitu kumpulan gaya yang menentukan warna jendela, gaya bilah judul, dan latar layar. Tema disimpan sebagai resource gaya pada `res/values/themes.xml` dan dirujuk melalui atribut `android:theme` pada `AndroidManifest.xml`. Sistem membaca tema sebelum layout dipasang, sehingga tema dapat dipakai menampilkan **layar peluncuran** (*splash screen*), yaitu layar singkat berisi warna dan logo aplikasi saat aplikasi dibuka.

1. **`<style name="…" parent="…">`** mendefinisikan tema; tema turunan mewarisi seluruh atribut induk dan hanya menimpa atribut yang ditulis ulang.
2. **`android:windowBackground`** menentukan gambar atau warna latar jendela sebelum layout digambar. Nilainya dapat berupa `drawable` bertingkat melalui `<layer-list>`.
3. **`android:theme` pada elemen `<activity>`** menetapkan tema khusus untuk satu layar tanpa mengubah tema seluruh aplikasi.
4. **`setTheme()`** di dalam `onCreate` mengembalikan tema Activity ke tema utama sebelum layout dipasang, sehingga latar peluncuran tidak tertinggal di belakang konten.

**Catatan:** layar peluncuran dengan cara ini tidak memerlukan Activity baru dan tidak memerlukan jeda buatan. Android 12 ke atas tetap menampilkan splash bawaan sistem dari ikon aplikasi sebelum jendela Activity tampil.

### Komponen UI (Widget) dan satuan ukuran

Setiap isi layar pada aplikasi Android merupakan turunan kelas **View**. Kumpulan komponen tersebut dikenal sebagai **widget** atau *UI control*, yaitu bagian dari GUI (*Graphical User Interface*) yang masing-masing memiliki fungsi sendiri. Kelas **ViewGroup** juga turunan View, tetapi perannya khusus menyusun letak anak di dalamnya, sehingga sebuah layout boleh memuat View maupun ViewGroup lain. Aktivitas ini memakai `LinearLayout` karena susunannya paling mudah diamati saat pertama kali mempelajari layout. Semua komponen mewarisi kelas yang sama, sehingga satu atribut dapat berlaku pada beberapa widget sekaligus dan pemahaman satu widget membantu membaca widget lain.

**Komponen UI (widget) yang digunakan aktivitas ini:**

1. **`TextView`** menampilkan teks dan **`Button`** menampilkan teks yang dapat ditekan; keduanya termasuk View.
2. **`LinearLayout`** adalah ViewGroup yang menata anaknya ke satu arah saja, yaitu `vertical` bila disusun dari atas ke bawah atau `horizontal` bila berjajar mendatar.

Sepanjang modul ini, widget yang digunakan meliputi `TextView`, `Button`, Toast, `EditText`, `ImageView`, `CheckBox`, `RadioButton`, dan `Spinner`.

**Kategori widget:**

1. **Output** menampilkan teks atau gambar; `TextView`, `ImageView`, dan Toast masuk ke kategori ini.
2. **Input** menerima inputan dari *user* agar dapat diproses lebih lanjut; `Button`, `EditText`, dan `Spinner` termasuk dalam kategori ini.
3. **Layout** menata letak widget lain agar tampil rapi, misalnya `LinearLayout`.

Dua satuan ukuran digunakan berulang pada atribut layout dan perlu dibedakan sejak awal. Salah memilih satuan membuat ukuran tampilan berubah ketika aplikasi dibuka pada layar dengan *screen density* berbeda.

**Satuan ukuran dan nilai layout:**

1. `dp` (density-independent pixel) digunakan untuk jarak dan ukuran fisik tampilan agar lebar objek tetap sama pada berbagai kepadatan layar.
2. `sp` (scale-independent pixel) digunakan untuk ukuran huruf agar mengikuti preferensi ukuran teks *user* perangkat.
3. `match_parent` membuat sebuah elemen mengisi ruang yang tersedia.
4. `wrap_content` membuat elemen hanya seluas isinya sendiri.

File XML dan Kotlin memiliki tugas berbeda. File `activity_main.xml` menentukan apa yang terlihat di layar, sehingga perubahan tampilan cukup dilakukan pada file XML. Sementara itu, `MainActivity.kt` menentukan apa yang terjadi saat *user* menekan tombol atau melakukan aksi lain, sehingga penambahan perilaku dilakukan pada file Kotlin.

### Widget sebagai objek: atribut dan perilaku

Widget diperlakukan sebagai objek pada paradigma *object-oriented programming*, sehingga setiap widget memiliki **atribut** dan **perilaku** yang perlu dibedakan. Pembedaan itu menentukan tempat perubahan ditulis, yaitu XML untuk atribut dan Kotlin untuk perilaku:

1. **Atribut** adalah data yang menggambarkan ciri widget, seperti teks, id, ukuran huruf, atau warna latar. Pada file XML, atribut ditulis sebagai pasangan nama dan nilai, seperti `android:text` dan `android:textSize`.
2. **Perilaku** adalah proses yang dapat dilakukan widget dan dipicu oleh *event*, misalnya pesan Toast muncul ketika tombol ditekan. Pada bahasa Kotlin, perilaku tombol dipasang melalui `setOnClickListener`.

### Alur kerja dan panel IDE

Tombol **Run ▶** di Android Studio memicu tiga tahap berurutan sebelum aplikasi terbuka pada emulator:

1. Gradle mengompilasi kode Kotlin menjadi file yang dapat dijalankan pada perangkat.
2. Sistem kemudian mengubah file XML layout menjadi tampilan yang siap dipasang.
3. Keduanya digabungkan menjadi satu file APK (*Android Package*), lalu dipasang ke emulator dan dibuka sebagai aplikasi.

Karena tahapnya berurutan, satu *error* menghentikan seluruh rangkaian, dan pesannya terbaca pada panel **Build**.

Android Studio menyediakan tiga panel yang akan digunakan berulang pada modul ini, dan tiap panel menangani tahap yang berbeda:

1. Panel **Run** memulai proses build dan instalasi.
2. Panel **Build** menampilkan hasil build beserta pesan *error* bila terjadi.
3. Panel **Logcat** menampilkan log berjalan dari perangkat, termasuk pesan yang dicetak aplikasi. Aktivitas 2 melatih pembacaan Logcat untuk melacak *lifecycle* Activity.

Aplikasi dapat dijalankan pada tiga target pengujian, dan setiap target memiliki kelebihan serta kekurangannya sendiri:

1. **AVD (*emulator*)** bawaan Android Studio. Target ini paling praktis karena tidak memerlukan perangkat tambahan, tetapi membutuhkan komputer dengan spesifikasi memadai.
2. **Perangkat fisik** lebih ringan bagi komputer dengan spesifikasi pas-pasan, tetapi memerlukan penyediaan ponsel dan izin *developer*.
3. **Emulator pihak ketiga**, misalnya BlueStacks dan Nox, lebih ringan daripada AVD dan dapat digunakan bila ponsel bermasalah atau tidak tersedia.

---

## B. Praktikum: Membangun dan Menjalankan Aplikasi Pertama

> Ikuti Aktivitas 1.1 sampai 1.11 secara berurutan dan jangan melompati ✅ checkpoint. Bila hasil di layar tidak sesuai dengan keterangan gambar, perbaiki aktivitas terkait sebelum melanjutkan.

### Aktivitas 1.1 - Buat proyek latihan

**Praktikkan:** buat proyek baru bernama `LatihanPertama` melalui template **Empty Views Activity**.

1. Dari **Welcome Screen** Android Studio, klik tombol **New Project**. Bila dialog **New Project** sudah terbuka, pilih menu **File → New → New Project**.

   ![Pilih template Empty Views Activity](assets/gambar/Aktivitas_01/1.2_pilih_template_empty_views_activity.png)

   **Gambar 1.2: Pilihan template Empty Views Activity pada jendela New Project.**

2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut persis.

   | Kolom | Nilai |
   |---|---|
   | Name | `LatihanPertama` |
   | Package name | `com.example.latihanpertama` |
   | Save location | folder kerja milik sendiri (hindari folder berakar `C:\`) |
   | Language | **Kotlin** |
   | Minimum SDK | **API 24 (Android 7.0)** |
   | Build configuration language | **Kotlin DSL** |

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai. Setelah proses selesai, panel bawah menutup sendiri atau menampilkan tulisan *Gradle build finished*. Bila muncul dialog **Trust Project** saat proyek dibuka, pilih **Trust Project** karena proyek ini buatan sendiri.

   ![Inputan dialog New Project untuk proyek LatihanPertama](assets/gambar/Aktivitas_01/1.3_dialog_new_project_isian_latihanpertama.png)

   **Gambar 1.3: Inputan dialog New Project untuk proyek LatihanPertama.**

**Catatan:** folder proyek di luar direktori *user* atau pada jalur `C:\` berisiko ditolak sistem karena izin tulis. Bila *sync* gagal di titik ini, pindahkan proyek ke folder di dalam direktori *user*, lalu buat ulang proyek.

**Catatan:** nama proyek ditulis tanpa spasi dan diawali huruf kapital, misalnya `LatihanPertama`. Nama yang sama juga harus muncul kembali sebagai bagian akhir **Package name** dalam huruf kecil dan sebagai nama folder **Save location**. Setelah **Finish**, tunggu sampai seluruh notifikasi pembaruan pada proyek baru selesai sebelum mengubah kode.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL` dan tidak ada tulisan merah.

**Hasil yang diharapkan:** setelah *sync* selesai, panel **Build** menampilkan rangkaian Output yang diakhiri baris berikut, dan durasi proses dapat berbeda sesuai kecepatan perangkat.

```text
BUILD SUCCESSFUL in 12s
```

Durasi proses berbeda-beda sesuai kecepatan perangkat, tetapi selama baris terakhir berbunyi `BUILD SUCCESSFUL` proses pembuatan proyek dinyatakan selesai.

![Panel Build menampilkan hasil build sukses](assets/gambar/Aktivitas_01/1.4_panel_build_build_successful.png)

**Gambar 1.4: Panel Build yang menampilkan hasil build sukses.**

### Aktivitas 1.2 - Telusuri struktur proyek

**Praktikkan:** telusuri isi modul `app` melalui **Project pane**, lalu periksa isi manifest dan konfigurasi Gradle.

1. Di sudut kiri atas **Project pane**, pastikan **project view** bernilai **Android**. Nilai ini memendekkan jalur file menjadi pintasan yang mudah dibaca. Bila nilainya berbeda, pilih ulang lewat ikon segitiga di bagian atas pane.

   ![Project pane dengan project view Android](assets/gambar/Aktivitas_01/1.5_project_pane_sudut_project_android.png)

   **Gambar 1.5: Project pane dengan project view Android.**

2. Klik dua kali tiap file berikut dan amati isinya di area editor.

   - `app/src/main/java/com/example/latihanpertama/MainActivity.kt` (**project view** Android: `app/java → com.example.latihanpertama → MainActivity.kt`)
   - `app/src/main/res/layout/activity_main.xml` (**project view** Android: `app/res → layout → activity_main.xml`)
   - `app/src/main/AndroidManifest.xml` (**project view** Android: `app/manifests → AndroidManifest.xml`)
   - `app/build.gradle.kts` (Module :app)

3. Periksa isi `AndroidManifest.xml`. Pada aktivitas ini file ini **jangan diubah**, cukup kenali isinya melalui Listing 1.1.

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:label="LatihanPertama"
        android:supportsRtl="true"
        android:theme="@style/Theme.LatihanPertama">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

**Listing 1.1: AndroidManifest.xml bawaan proyek LatihanPertama.**

**Penjelasan Listing 1.1:**

1. Atribut `android:label` menentukan nama aplikasi pada *Home screen* emulator, sedangkan `android:theme` menunjuk gaya bawaan yang dibuat template.
2. Deklarasi `<activity android:name=".MainActivity">` beserta `intent-filter` `MAIN` dan `LAUNCHER` menetapkan `MainActivity` sebagai layar pertama yang dibuka aplikasi. Tanpa pasangan kedua atribut ini, ikon aplikasi tidak muncul di daftar aplikasi perangkat. Penggunaan Intent dibahas lebih lanjut pada Aktivitas 7.

4. Periksa isi kunci `build.gradle.kts` (Module :app) melalui Listing 1.2. File ini juga dibuat otomatis oleh template dan belum diubah pada aktivitas ini.

```kotlin
plugins {
    alias(libs.plugins.android.application)
}

android {
    namespace = "com.example.latihanpertama"
    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = "com.example.latihanpertama"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            optimization {
                enable = true
                packageScope = setOf("androidx.**", "kotlin.**", "kotlinx.**")
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.androidx.activity.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.core.ktx)
    implementation(libs.material)
    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(libs.androidx.junit)
}
```

**Listing 1.2: build.gradle.kts (Module :app) bawaan proyek LatihanPertama.**

**Penjelasan Listing 1.2:**

1. Nilai `namespace` dan `applicationId` harus sama dengan nama *package* hasil Aktivitas 1.1, karena `applicationId` menjadi identitas unik aplikasi di Google Play dan perangkat.
2. Nilai `minSdk = 24` harus sama dengan pilihan **Minimum SDK** pada Aktivitas 1.1. Angka `versionCode` dan `versionName` digunakan saat membangun *package* aplikasi untuk distribusi.
3. Blok `dependencies` memuat library yang digunakan modul ini, di antaranya `androidx.appcompat` dan `com.google.android.material`. Library ditulis memakai singkatan dari version catalog, yaitu `libs.*`, sehingga nomor versinya dikelola terpusat pada file `libs.versions.toml` tingkat proyek.

> ✅ **Checkpoint:** keempat file terbuka pada tab editor. **Project pane** menampilkan jalur file sesuai butir 2, sedangkan isi manifest dan Gradle sesuai Listing 1.1 dan Listing 1.2.

### Aktivitas 1.3 - Susun layout pada `activity_main.xml`

**Praktikkan:** ganti isi `activity_main.xml` dengan layout berisi dua `TextView` dan satu `Button`.

1. Buka `activity_main.xml`, lalu klik tab **Code** atau **Split** di pojok kanan atas editor. Tab **Split** menampilkan XML dan hasil desainnya berdampingan, sedangkan tab **Code** menampilkan XML saja.

   ![Editor activity_main.xml pada tab Split](assets/gambar/Aktivitas_01/1.6_editor_activity_main_xml_tab_split.png)

   **Gambar 1.6: Editor activity_main.xml pada tab Split.**

2. **Hapus seluruh isi file**, lalu salin Listing 1.3 secara persis.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/main"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">
    <TextView android:id="@+id/teksJudul"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Belajar Android"
        android:textSize="20sp" android:textStyle="bold" />

    <TextView android:id="@+id/teksSapaan"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Selamat mencoba, Mahasiswa"
        android:textSize="14sp" android:paddingTop="8dp" />

    <Button android:id="@+id/tombolMulai"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp" android:text="Mulai" />
</LinearLayout>
```

**Listing 1.3: Layout activity_main.xml berisi dua TextView dan satu Button.**

**Penjelasan Listing 1.3:**

1. Baris `xmlns:android` mendeklarasikan ruang nama atribut XML, dan tanpa baris ini seluruh atribut `android:` ditandai merah oleh editor.
2. Atribut `android:id="@+id/main"` memberi nama `main` pada root layout. Id ini dirujuk `MainActivity.kt` pada bagian *edge-to-edge* di Aktivitas 1.4, sehingga bila id ini dihapus build akan gagal.
3. Atribut `android:orientation="vertical"` menyusun anak LinearLayout dari atas ke bawah. Ubah nilainya ke `horizontal` untuk melihat efek berjajar mendatar pada Aktivitas 1.7.
4. Nilai `match_parent` pada `layout_width` root membuat layout mengisi lebar layar, sedangkan `wrap_content` pada setiap anak membuat elemen hanya seukuran isinya.
5. Atribut `android:id="@+id/teksJudul"` membuat id **baru** bernama `teksJudul`. Kata yang ditulis setelah `@+id/` inilah yang akan dipanggil dari Kotlin ketika elemen perlu diubah isinya.
6. Atribut `android:textSize="20sp"` menetapkan ukuran huruf dalam satuan `sp`. Atribut `android:padding="16dp"` memberi jarak di dalam elemen, sedangkan `android:layout_marginTop="16dp"` memberi jarak di luar elemen, keduanya dalam satuan `dp`.
7. Atribut `android:textStyle="bold"` membuat teks tercetak tebal. Setiap atribut dalam satu elemen ditutup tanda `/>` karena tidak memiliki anak XML.
8. Urutan atribut dalam satu elemen bebas, dan yang wajib sama persis adalah nama atribut serta nilainya.

3. Simpan perubahan melalui menu **File → Save All**, atau tekan `Ctrl+S` pada Windows dan Linux, `Cmd+S` pada macOS.

> ✅ **Checkpoint:** editor `activity_main.xml` tidak menampilkan atribut merah, dan tab file tidak lagi bertanda bintang yang menandakan file belum tersimpan.

### Aktivitas 1.4 - Periksa `MainActivity.kt`

**Praktikkan:** buka `MainActivity.kt` dan periksa apakah isinya masih berupa pola standar template melalui Listing 1.4.

```kotlin
package com.example.latihanpertama          // <1>

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)           // <2>
        enableEdgeToEdge()                          // <3>
        setContentView(R.layout.activity_main)      // <4>

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->  // <5>
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
    }
}
```

**Listing 1.4: MainActivity.kt bawaan template Empty Views Activity.**

**Catatan:** tanda `// <angka>` pada Listing 1.4 hanya penanda penjelasan dan **bukan bagian dari kode**. Saat mengetik sendiri atau saat kode ini digunakan ulang, baris dan tulisan anotasi tersebut tidak ikut disalin.

**Penjelasan Listing 1.4:**

1. Baris `package` harus **persis** sama dengan nilai **Package name** pada Aktivitas 1.1. Bila berbeda, editor menandai seluruh rujukan `R` sebagai *error*.
2. `super.onCreate(…)` memanggil perilaku dasar lifecycle Activity yang dibahas pada Aktivitas 2. Baris ini jangan dihapus.
3. `enableEdgeToEdge()` merupakan bawaan template Android Studio terbaru yang mengizinkan konten mengisi layar hingga tepi baris sistem.
4. `setContentView(R.layout.activity_main)` menghubungkan Activity dengan file layout. `R.layout.activity_main` menunjuk `res/layout/activity_main.xml`; bila nama file layout diubah, bagian ini ikut diubah.
5. `ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { … }` mengatur padding konten agar tidak tertutup baris sistem. `R.id.main` menunjuk atribut `@+id/main` pada Listing 1.3.

> ✅ **Checkpoint:** nama `package` di baris pertama sama dengan `com.example.latihanpertama`, dan `R.layout.activity_main` cocok dengan nama file layout yang dibuat.

### Aktivitas 1.5 - Jalankan aplikasi ke emulator

**Praktikkan:** pasang dan jalankan aplikasi pada AVD yang sudah dibuat.

1. Klik tombol **Run ▶** (panah hijau pada *toolbar*), atau pilih menu **Run → Run 'app'**.
2. Bila muncul pilihan perangkat, pilih AVD yang sudah dibuat, atau perangkat fisik bila tersedia, lalu klik **OK**.
3. Tunggu proses instalasi pada emulator. Proses ini terlihat sebagai baris *Install* pada panel **Build**.

Build pertama memakan waktu paling lama karena Gradle menyiapkan seluruh file proyek, sedangkan build berikutnya memakai hasil yang sudah siap sehingga berjalan jauh lebih singkat.

> ✅ **Checkpoint:** layar emulator atau perangkat menampilkan aplikasi berisi judul **Belajar Android**, baris *Selamat mencoba, Mahasiswa*, dan tombol **Mulai**. Seluruh teks terbaca dan tidak terpotong.

**Hasil yang diharapkan:** layar aplikasi menampilkan tiga elemen berurutan dari atas ke bawah sesuai susunan Listing 1.3, yaitu judul tebal, baris sapaan, dan tombol di bawahnya.

![Aplikasi LatihanPertama berjalan dengan satu tombol](assets/gambar/Aktivitas_01/1.7_aplikasi_satu_tombol_mulai.png)

**Gambar 1.7: Aplikasi LatihanPertama berjalan dengan satu tombol.**

### Aktivitas 1.6 - Membaca pesan build bila gagal

**Perhatikan:** ketika build gagal, seluruh rangkaian berhenti dan panel **Build** menampilkan penyebabnya. Pesan serupa akan muncul berulang sepanjang modul.

1. Klik panel **Build** di bagian bawah, lalu baca baris berwarna merah dari atas. Pesan *error* memuat nama file dan nomor baris. Klik baris tersebut untuk melompat langsung ke lokasi kesalahannya di editor.
2. Penyebab yang paling sering terjadi pada aktivitas ini adalah:
   - ejaan atribut salah, misalnya `android:paddding` seharusnya `android:padding`;
   - tanda kutip `"` tidak tertutup;
   - id ganda, yaitu dua elemen memakai `@+id/` yang sama;
   - file XML belum tersimpan sehingga id baru belum dikenali sistem, ditandai tanda bintang pada tab file;
   - nama id di XML dan pemanggilannya di Kotlin tidak sama persis, termasuk huruf besar dan kecil;
   - *Gradle sync* belum selesai atau unduhan dependensi terhenti.
3. Perbaiki sesuai pesan *error*, lalu pilih menu **Build → Rebuild Project**.

> ✅ **Checkpoint:** panel **Build** kembali menampilkan `BUILD SUCCESSFUL`, dan aplikasi berjalan normal seperti pada Aktivitas 1.5.

> Aktivitas berikut hanya menjelaskan bagian yang berubah. Pola kerjanya sama, yaitu mengubah file, menyimpan, lalu menjalankan ulang aplikasi. Jalankan aplikasi setelah tiap perubahan agar efeknya terlihat satu per satu.

### Aktivitas 1.7 - Ubah orientasi layout

**Praktikkan:** ubah nilai `android:orientation` pada `activity_main.xml` dari `vertical` menjadi `horizontal`. Simpan file, jalankan aplikasi, lalu catat perbedaan letak ketiga elemen. Setelah diamati, kembalikan nilainya ke `vertical` agar tampilan siap untuk aktivitas berikutnya.

Perubahan ini hanya menata ulang letak anak LinearLayout, sedangkan isi teks, ukuran huruf, dan id setiap elemen tetap sama.

### Aktivitas 1.8 - Tambahkan Button kedua

**Praktikkan:** dengan pola yang sama seperti Aktivitas 1.3, tambahkan Listing 1.5 di dalam LinearLayout, **tepat di bawah** elemen `tombolMulai`.

```xml
<Button
    android:id="@+id/tombolUlang"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:layout_marginStart="8dp"
    android:text="Ulang" />
```

**Listing 1.5: Elemen Button tombolUlang yang ditambahkan di bawah tombolMulai.**

**Penjelasan Listing 1.5:**

1. Atribut `android:layout_marginStart="8dp"` memberi jarak di kiri elemen. Nilainya sengaja dibuat lebih kecil daripada `padding` root agar terlihat perbedaan margin dan padding.
2. Atribut `android:text="Ulang"` menentukan tulisan pada tombol kedua.

Jalankan aplikasi dan pastikan tombol **Ulang** tampil tepat di bawah tombol **Mulai**, karena orientasi layout sudah dikembalikan ke `vertical`. Bila kedua tombol ingin berjajar mendatar, sisipkan kedua elemen tombol ke dalam satu LinearLayout ber-`orientation="horizontal"`.

### Aktivitas 1.9 - Pasang reaksi pada tombol

**Praktikkan:** tambahkan Listing 1.6 pada `MainActivity.kt` **di dalam** `onCreate`, tepat setelah blok `ViewCompat.setOnApplyWindowInsetsListener` dan sebelum kurung penutup `onCreate`.

```kotlin
val tombolMulai = findViewById<Button>(R.id.tombolMulai)
tombolMulai.setOnClickListener {
    Toast.makeText(
        this,
        "Tombol Mulai ditekan",
        Toast.LENGTH_SHORT
    ).show()
}
```

**Listing 1.6: Reaksi Toast pada tombol tombolMulai.**

**Penjelasan Listing 1.6:**

1. `findViewById<Button>(R.id.tombolMulai)` mencari elemen layout berdasarkan id lalu mengubahnya menjadi objek `Button`. `R.id.tombolMulai` merujuk `@+id/tombolMulai` dari Listing 1.3 dan Listing 1.5.
2. `setOnClickListener { … }` memasang pendengar aksi. Blok di dalam kurung kurawal dijalankan setiap kali *user* menekan tombol tersebut.
3. `Toast.makeText(this, "Tombol Mulai ditekan", Toast.LENGTH_SHORT).show()` menampilkan pesan singkat di bagian bawah layar. Metode `.show()` wajib dipanggil, tanpa itu pesan tidak pernah tampil.

Tambahkan dua impor berikut bila editor menandainya merah: `import android.widget.Button` dan `import android.widget.Toast`.

**Coba sendiri:** buat reaksi serupa untuk `tombolUlang` dengan pola yang sama, hanya `R.id.tombolUlang` dan isi pesan Toast yang berubah. Jalankan aplikasi, tekan kedua tombol, dan pastikan Toast masing-masing tampil.

### Aktivitas 1.10 - Rapikan jarak

**Praktikkan:** sesuaikan nilai `padding`, `paddingTop`, dan `layout_marginTop` pada `activity_main.xml` agar jarak antarelemen seragam, misalnya seluruhnya memakai kelipatan 8dp dan 16dp. Jalankan ulang aplikasi dan cocokkan hasilnya di emulator.

> ✅ **Checkpoint:** dua tombol berfungsi, Toast tampil saat tombol ditekan, dan jarak antarelemen rapi.

![Aplikasi LatihanPertama dengan dua tombol](assets/gambar/Aktivitas_01/1.8_aplikasi_dua_tombol_mulai_ulang.png)

**Gambar 1.8: Aplikasi LatihanPertama dengan dua tombol.**

### Aktivitas 1.11 - Layar peluncuran melalui tema

**Praktikkan:** tambahkan layar peluncuran (*splash screen*) pada `LatihanPertama` tanpa membuat Activity baru. Warna dan ikon peluncuran dipasang melalui tema khusus, lalu tema Activity dikembalikan ke tema utama di dalam `onCreate`.

1. Buka `app/src/main/res/values/themes.xml` dan catat nama tema yang dirujuk atribut `android:theme` pada Listing 1.1, yaitu `Theme.LatihanPertama`.
2. Klik kanan folder `res/drawable`, pilih **New → Drawable Resource File**, isi nama file `latar_peluncuran`, lalu salin Listing 1.7.
3. Kembali ke `themes.xml`, lalu letakkan Listing 1.8 tepat sebelum baris `</resources>`.
4. Buka `AndroidManifest.xml`, lalu ubah atribut `android:theme` **pada elemen `<activity>`** menjadi `@style/Theme.LatihanPertama.Peluncuran`. Atribut `android:theme` pada elemen `<application>` tidak diubah.
5. Buka `MainActivity.kt`, lalu tambahkan `setTheme(R.style.Theme_LatihanPertama)` sebagai baris pertama di dalam `onCreate`, sebelum `super.onCreate(savedInstanceState)`, sesuai Listing 1.9.
6. Hentikan aplikasi yang sedang berjalan, lalu buka kembali dari ikon `LatihanPertama` pada *Home screen* agar layar peluncuran terlihat.

```xml
<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/purple_700" />
    <item
        android:width="120dp"
        android:height="120dp"
        android:drawable="@drawable/ic_launcher_foreground"
        android:gravity="center" />
</layer-list>
```

**Listing 1.7: Drawable latar peluncuran pada `res/drawable/latar_peluncuran.xml`.**

**Penjelasan Listing 1.7:**

1. `<layer-list>` menumpuk beberapa gambar, dan item yang ditulis lebih dulu berada pada lapisan paling bawah.
2. Item pertama memakai warna `@color/purple_700` bawaan template sehingga latar memenuhi seluruh jendela.
3. Item kedua menaruh `@drawable/ic_launcher_foreground`, yaitu lapisan depan ikon aplikasi bawaan template, tepat di tengah layar.
4. Atribut `android:width` dan `android:height` menjaga ukuran ikon tetap 120dp pada semua kepadatan layar, sedangkan `android:gravity="center"` memusatkannya.

```xml
<style name="Theme.LatihanPertama.Peluncuran" parent="Theme.LatihanPertama">
    <item name="android:windowBackground">@drawable/latar_peluncuran</item>
</style>
```

**Listing 1.8: Tema peluncuran pada `res/values/themes.xml`.**

**Penjelasan Listing 1.8:**

1. Nama gaya memakai akhiran `.Peluncuran` agar tema peluncuran dan tema utama tetap terpisah.
2. `parent="Theme.LatihanPertama"` mewarisi seluruh atribut tema utama, sehingga warna dan gaya lain tidak perlu ditulis ulang.
3. `android:windowBackground` menunjuk drawable dari Listing 1.7 sebagai latar jendela selama aplikasi dibuka.

```kotlin
// Baris baru, diletakkan sebelum super.onCreate(savedInstanceState)
setTheme(R.style.Theme_LatihanPertama)
```

**Listing 1.9: Pengembalian tema utama pada `MainActivity.kt`.**

**Penjelasan Listing 1.9:**

1. `setTheme(R.style.Theme_LatihanPertama)` mengembalikan tema Activity ke tema utama sebelum jendela dibuat. Tanpa baris ini, latar peluncuran tetap terpasang dan ikon peluncuran dapat terlihat di belakang konten.
2. Baris tersebut harus berada sebelum `super.onCreate(...)` dan sebelum `setContentView(...)` agar berlaku saat jendela Activity dibuat.
3. Nama gaya `Theme.LatihanPertama` menjadi `R.style.Theme_LatihanPertama` pada kode Kotlin, yaitu setiap titik diganti garis bawah.

**Catatan:** `setTheme()` hanya mengubah tema Activity yang sedang dibuka. Tema peluncuran tetap terpasang pada manifest, sehingga layar peluncuran muncul kembali setiap aplikasi dibuka dari awal dan tidak muncul lagi saat *user* kembali dari layar lain.

> ✅ **Checkpoint:** hentikan aplikasi dari emulator, buka kembali dari ikon aplikasi, dan layar berwarna ungu dengan ikon Android tampil sejenak sebelum judul **Belajar Android** muncul. Ikon peluncuran tidak terlihat lagi setelah konten tampil.

**Hasil yang diharapkan:** jendela aplikasi menampilkan latar `purple_700` dengan ikon di tengah selama Activity disiapkan, lalu berganti ke layout `activity_main.xml` tanpa sisa gambar peluncuran.

![Layar peluncuran tampil sebelum konten aplikasi](assets/gambar/Aktivitas_01/1.9_layar_peluncuran.png)

**Gambar 1.9: Layar peluncuran sebelum konten aplikasi tampil.**

---

## C. Latihan mandiri

> Sekarang kerjakan sendiri pada proyek `LatihanPertama` yang sama. Ubah layar akhir sesuai **hasil yang diharapkan** berikut, lalu pastikan seluruh **kriteria selesai** terpenuhi.

**Hasil yang diharapkan:** pada proyek yang sama, layar akhir berubah menjadi kartu absensi kuliah berisi judul **Kehadiran Kuliah** berukuran 20sp tebal, dua baris keterangan berukuran 14sp yang bertuliskan *Mata kuliah: Pemrograman Mobile 1* dan *Kelas: D3-4A*, serta tiga tombol `Hadir`, `Izin`, dan `Alfa`. Seluruh jarak antarelemen memakai 16dp. Tombol `Hadir` menampilkan Toast saat ditekan, sedangkan layar peluncuran tetap tampil setiap aplikasi dibuka.

![Mockup kartu absensi kuliah](assets/gambar/Aktivitas_01/1.10_mockup_kartu_absensi.png)

**Gambar 1.10: Mockup kartu absensi kuliah sebagai hasil latihan mandiri.**

**Kriteria selesai:**

1. Aplikasi berjalan pada AVD tanpa *error*, panel **Build** menampilkan `BUILD SUCCESSFUL`.
2. Tidak ada atribut merah pada editor `activity_main.xml`.
3. Seluruh teks terbaca dan tidak terpotong pada AVD yang digunakan.
4. Ketiga tombol dapat ditekan, dan tombol `Hadir` menampilkan Toast.
5. Layar peluncuran tampil setiap aplikasi dibuka, dan konten tidak tertutup sisa latar peluncuran.
6. Tangkapan layar hasil akhir disimpan sebagai bukti uji.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada emulator, dan tanda ✗ berarti aktivitas terkait perlu diulang sebelum melanjutkan. Simpan lembar ini bersama tangkapan layar sebagai bukti uji sesi.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | *Gradle sync* (Aktivitas 1.1) | Panel **Build**: `BUILD SUCCESSFUL` | | |
| 2 | Struktur (Aktivitas 1.2) | Empat file terbuka pada tab editor | | |
| 3 | UI aplikasi (Aktivitas 1.5) | Judul + baris keterangan + tombol tampil utuh | | |
| 4 | Reaksi tombol (Aktivitas 1.9) | Toast tampil saat tombol ditekan | | |
| 5 | Orientasi layout (Aktivitas 1.7) | Teks berjajar mendatar, lalu dikembalikan | | |
| 6 | Layar peluncuran (Aktivitas 1.11) | Latar ungu dan ikon tampil sejenak, lalu konten muncul bersih | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 1.1 sampai 1.6 selesai dengan ✅ | |
| 2 | Aktivitas 1.7 sampai 1.11 selesai: orientasi diuji, tombol kedua dan Toast dibuat sendiri, jarak dirapikan, layar peluncuran tampil | |
| 3 | Latihan mandiri memenuhi keenam kriteria | |
| 4 | Bukti uji diarsipkan: (a) tangkapan layar aplikasi akhir, (b) tangkapan layar jalur struktur proyek pada **Project pane** | |
