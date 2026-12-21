# Aktivitas 2 - Activity Lifecycle dan Tampilan Profil

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Activity Lifecycle, ImageView, dan Logcat |
| **Sub-CPMK** | Sub-CPMK 2 (kode 3.1): Mengembangkan aplikasi Kotlin dengan melacak *lifecycle* Activity melalui Logcat, menghubungkan tampilan XML ke Activity, mengatur ImageView dan LinearLayout, serta menguji aplikasi pada emulator dan perangkat Android menggunakan USB debugging. |
| **Proyek wajib** | `ProfilDiri` |

---

## 1. Tujuan & indikator

Setelah menyelesaikan aktivitas ini, **Mahasiswa mampu**:

1. Menjelaskan urutan lifecycle Activity dan mencatat pemanggilannya melalui Logcat.
2. Menghubungkan layout XML ke Activity menggunakan `setContentView` dan `findViewById` pada Kotlin.
3. Mengatur `ImageView` dengan `scaleType` dan `contentDescription` yang tepat sesuai kebutuhan.
4. Menata layout `LinearLayout` dengan `orientation` dan `gravity` agar tampilan tertata.
5. Mengaktifkan USB debugging, memasang aplikasi uji, dan menelusuri gangguan menggunakan Logcat.

## 2. Prasyarat, bahan & persiapan

- Aktivitas 1 sudah diselesaikan, sehingga struktur proyek, `LinearLayout`, `TextView`, dan `Button` sudah dikenali dan pernah dijalankan pada AVD.
- Android Studio rilis stabil beserta satu AVD yang siap digunakan, dengan ruang disk bebas minimal 15 GB dan RAM minimal 8 GB.
- Proyek `LatihanPertama` dari Aktivitas 1 tidak dibuka lagi pada sesi ini, tetapi susunan layout dan tombolnya digunakan sebagai pembanding hasil kerja.
- Perangkat Android fisik dan kabel USB bersifat opsional; bagian pengujian perangkat tetap dapat diselesaikan dengan catatan alasan teknis.
- Koneksi internet untuk *sync* Gradle pertama pada proyek baru dan untuk unduhan dependensi.
- Aplikasi tangkapan layar untuk merekam tampilan aplikasi, isi Logcat, dan hasil pengujian perangkat.

---

## A. Konsep: Activity Lifecycle dan Tampilan Profil

### Activity lifecycle dan callback-nya

Activity adalah satu layar yang menampilkan *UI* sekaligus mengendalikan komponen di dalamnya, dan setiap Activity melewati rangkaian keadaan yang diatur oleh sistem Android. Urutan perpindahan keadaan itu tidak terlihat langsung di layar, sehingga tanpa pencatatan log perilakunya mudah salah ditafsirkan. Rangkaian itu dimulai saat objek Activity dibuat, berlanjut ketika layar terlihat dan menerima interaksi, lalu berakhir ketika Activity dihancurkan. Sistem memanggil metode tertentu pada setiap perpindahan keadaan, dan metode itu dikenal sebagai *callback lifecycle*. Urutan callback menentukan kapan *layout* dimuat, kapan data disiapkan, dan kapan sumber daya dilepas, sehingga perilaku aplikasi dapat diprediksi.

Diagram berikut merangkum tujuh callback resmi dan dua jalur kembali yang paling sering muncul dalam pemakaian sehari-hari.

![Activity lifecycle](assets/diagram/lifecycle_activity.svg)

**Gambar 2.1: Urutan callback lifecycle Activity beserta jalur kembali.**

*Rujukan: [The activity lifecycle - Android Developers](https://developer.android.com/guide/components/activities/activity-lifecycle)*

1. **`onCreate()`** dijalankan satu kali saat objek Activity dibuat, dan pekerjaan awal seperti `setContentView` serta `findViewById` ditulis di metode ini.
2. **`onStart()`** menandai layar mulai terlihat oleh *user*, tetapi layar belum tentu menerima sentuhan.
3. **`onResume()`** menandai Activity berada di depan dan siap menerima interaksi; keadaan ini disebut Activity aktif.
4. **`onPause()`** dijalankan saat Activity kehilangan fokus, misalnya karena tertutup dialog atau berpindah ke layar lain.
5. **`onStop()`** dijalankan saat layar tidak lagi terlihat, misalnya ketika tombol Home ditekan atau aplikasi lain dibuka.
6. **`onDestroy()`** dijalankan saat Activity dihancurkan, misalnya lewat pemanggilan `finish()` atau pembersihan oleh sistem.
7. **`onRestart()`** dijalankan saat Activity kembali ditampilkan setelah melewati `onStop()`, lalu urutan berlanjut ke `onStart()`.

Dua jalur kembali perlu dibedakan karena keduanya menghasilkan urutan log yang berbeda. Saat Activity hanya kehilangan fokus, misalnya karena dialog menutupi sebagian layar, urutan kembali berjalan dari `onPause()` langsung ke `onResume()`. Saat Activity benar-benar tidak terlihat, misalnya karena tombol Home ditekan, urutan kembali melewati `onStop()`, `onRestart()`, `onStart()`, lalu `onResume()`. Aktivitas ini mencatat enam callback pertama, sedangkan `onRestart()` ditambahkan pada latihan mandiri agar urutan jalur kedua dapat diamati sendiri.

Perubahan konfigurasi seperti rotasi layar juga memengaruhi lifecycle, karena sistem menghancurkan Activity lama lalu membuat objek baru agar layout menyesuaikan orientasi. Urutan pada Logcat berubah menjadi `onPause`, `onStop`, dan `onDestroy` pada objek lama, lalu `onCreate`, `onStart`, dan `onResume` pada objek baru. Keadaan yang perlu dipertahankan, misalnya inputan Form, disimpan melalui `onSaveInstanceState` dan dibaca kembali dari `Bundle` pada `onCreate`. Aktivitas ini tidak mengubah orientasi, tetapi urutan tersebut perlu dikenali agar hasil pengujian pada perangkat tidak salah ditafsirkan.

### Hubungan layout XML dan Activity

File `activity_main.xml` hanya menggambarkan susunan tampilan, sedangkan kelas `MainActivity` memegang objek yang mengendalikan susunan itu saat aplikasi berjalan. Keduanya terhubung lewat empat langkah yang berulang di setiap layar: beri id di XML, muat layout di `onCreate`, cari objeknya, lalu pasang perilakunya. Tanpa keempat langkah itu, kode Kotlin tidak dapat menyentuh komponen yang sudah digambar pada XML. Kesalahan pada salah satu langkah membuat aplikasi berhenti saat dibuka, meskipun layout sudah benar.

1. **Beri id** pada XML dengan atribut `android:id="@+id/teksNama"`; tanda `@+id/` menciptakan id baru bila belum ada.
2. **Muat layout** di dalam `onCreate()` melalui `setContentView(R.layout.activity_main)`, yang mengubah XML menjadi objek tampilan.
3. **Cari objek** melalui `findViewById<TextView>(R.id.teksNama)` setelah layout dimuat.
4. **Pasang perilaku** pada objek hasil pencarian, misalnya `setOnClickListener` untuk tombol.

Kelas `R` dibuat otomatis oleh Gradle dan menghubungkan nama *resource* dengan kode Kotlin. `R.layout.activity_main` menunjuk file `res/layout/activity_main.xml`, sedangkan `R.id.teksNama` menunjuk id yang dideklarasikan pada file itu. Ketidakcocokan nama id membuat `findViewById` mengembalikan `null`, lalu aplikasi berhenti dengan pesan `NullPointerException` saat objek tersebut digunakan. Urutan pemanggilan juga mengikat, karena `findViewById` hanya menemukan objek setelah `setContentView` dijalankan.

### ImageView, drawable, dan aksesibilitas gambar

`ImageView` menampilkan gambar pada layar, dan sumber gambarnya dapat berupa file raster seperti PNG atau *drawable* vektor seperti `ic_profil.xml`. Pemilihan sumber gambar menentukan ukuran file aplikasi sekaligus cara gambar menyesuaikan diri pada layar berbeda. Drawable vektor menyimpan bentuk sebagai jalur matematis, sehingga tampilannya tetap tajam pada berbagai *screen density* tanpa perlu beberapa file ukuran berbeda. File vektor juga berukuran kecil dan dapat diwarnai ulang melalui atribut, sehingga cocok untuk ikon UI.

1. **`android:src`** menunjuk gambar utama melalui `@drawable/ic_profil`, sedangkan `android:background` mengisi latar di belakang gambar.
2. **`android:scaleType`** menentukan cara gambar menyesuaikan diri terhadap kotak `ImageView` yang tersedia.
3. **`android:contentDescription`** menyimpan deskripsi gambar yang dibacakan TalkBack bagi *user* dengan gangguan penglihatan.
4. **Ukuran tetap** seperti `160dp` mencegah gambar mendorong komponen lain ketika gambar asli berukuran besar.

Tiga nilai `scaleType` berikut paling sering digunakan, dan perbedaannya baru terlihat saat rasio gambar tidak sama dengan rasio kotak.

| Nilai | Perilaku pada `ImageView` |
|---|---|
| `fitCenter` | Memperkecil atau memperbesar gambar agar seluruhnya muat, rasio dipertahankan, dan sisa ruang dibiarkan kosong. |
| `centerCrop` | Memenuhi seluruh kotak gambar, rasio dipertahankan, dan bagian tepi dipotong bila perlu. |
| `fitXY` | Memaksa gambar memenuhi kotak tanpa menjaga rasio, sehingga gambar dapat gepeng. |

Atribut `contentDescription` wajib diisi untuk gambar yang menyampaikan informasi, misalnya ikon profil pada aktivitas ini. Deskripsi ditulis singkat dan faktual, misalnya `Ikon profil bawaan aplikasi`. Nama file atau kata *gambar* saja tidak cukup. Gambar yang murni dekoratif boleh memakai `@null`, tetapi ikon profil tidak termasuk kategori itu karena menjadi bagian identitas tampilan.

### LinearLayout: orientation, gravity, dan pembagian ruang

`LinearLayout` adalah ViewGroup yang menyusun anak secara berurutan pada satu arah, dan arah itu ditentukan oleh atribut `orientation`. Pada aktivitas ini seluruh anak disusun dari atas ke bawah, sehingga `orientation` bernilai `vertical` dan urutan elemen pada XML menentukan urutan tampil. Satu atribut saja dapat menggeser seluruh tampilan, dan susunan yang rapi pada satu orientasi dapat berantakan pada orientasi lain. Karena itu, pahami atribut penata letak sebelum menambah komponen baru.

1. **`orientation`** menentukan arah susunan, yaitu `vertical` dari atas ke bawah atau `horizontal` dari kiri ke kanan.
2. **`gravity`** diatur pada induk dan menentukan posisi anak-anaknya di dalam ruang yang tersedia.
3. **`layout_gravity`** diatur pada anak dan menentukan posisi anak itu sendiri terhadap induknya.
4. **`layout_weight`** membagi sisa ruang secara proporsional di antara anak yang memakainya.
5. **`padding`** memberi jarak di dalam batas elemen, sedangkan **`layout_margin`** memberi jarak di luar batas elemen.

`gravity` dan `layout_gravity` sering tertukar karena namanya mirip, padahal keduanya bekerja pada sisi yang berbeda. Nilai `center_horizontal` pada `gravity` induk menengahkan semua anak secara mendatar, sedangkan nilai yang sama pada `layout_gravity` hanya memindahkan satu anak. Pada aktivitas ini `gravity` digunakan pada root agar seluruh isi profil berada di tengah, dan `layout_gravity` diuji pada latihan mandiri untuk melihat bedanya.

### Logcat, USB debugging, dan penelusuran gangguan

Logcat adalah jendela *log* yang memuat pesan dari sistem dan dari aplikasi yang berjalan pada perangkat. Pesan sistem dan pesan aplikasi bercampur pada satu panel, sehingga keduanya perlu dipisahkan sebelum dibaca. Setiap pesan membawa level, tag, dan isi, sehingga pesan dari aplikasi sendiri dapat disaring dari ribuan pesan sistem lain. Metode `Log.d(tag, pesan)` menulis pesan level *debug*, dan tag yang digunakan aktivitas ini adalah `PraktikumProfil`.

1. **Verbose (`V`)** menampung seluruh pesan, termasuk pesan paling rinci yang biasanya tidak digunakan saat mencari kesalahan.
2. **Debug (`D`)** digunakan untuk pesan pengembangan, dan level inilah yang digunakan aktivitas ini.
3. **Info (`I`)** menandai peristiwa normal, misalnya layar berhasil dimuat.
4. **Warn (`W`)** menandai kondisi yang mencurigakan tetapi belum menghentikan aplikasi.
5. **Error (`E`)** menandai kegagalan yang perlu diperbaiki sebelum aplikasi digunakan.

Satu baris Logcat menampilkan level, tag, dan pesan secara berurutan, misalnya `D/PraktikumProfil: onCreate dipanggil`. Penyaringan `tag:PraktikumProfil` pada kolom filter menyisakan baris dari tag tersebut saja, sedangkan pemilihan proses aplikasi pada daftar di atas panel membatasi log pada proses yang sedang diuji. Tanpa dua penyaring itu, urutan callback tenggelam di antara pesan sistem yang terus bertambah. Level yang dipilih juga menentukan hasil, karena pesan dari `Log.d` tidak akan tampil bila level panel diatur ke **Info**, **Warn**, atau **Error** meskipun penyaring tag sudah benar.

Pengujian pada perangkat fisik memerlukan **USB debugging** yang diaktifkan melalui opsi pengembang. Opsi itu bawaannya tersembunyi dan dibuka dengan mengetuk **Build number** tujuh kali pada layar informasi perangkat. Setelah kabel USB terpasang, perangkat meminta izin *fingerprint* RSA, dan izin itu harus disetujui agar Android Studio mengenali perangkat sebagai target pemasangan.

Peringatan `Choreographer: Skipped N frames!` muncul ketika *main thread* melewati batas waktu satu frame, yaitu sekitar 16 milidetik pada layar 60 Hz. Pada emulator, peringatan ini sering muncul saat peluncuran pertama karena proses *cold start* memuat kelas dan layout sekaligus. Telusuri peringatan itu dengan memeriksa pekerjaan berat di `onCreate`, membandingkan peluncuran kedua, lalu memindahkan pekerjaan berat ke luar main thread bila peringatan tetap muncul.

---

## B. Praktikum: Membangun Tampilan Profil Diri

> Ikuti Aktivitas 2.1 sampai 2.9 secara berurutan dan jangan melompati ✅ checkpoint, karena urutan callback hanya terlihat utuh setelah keenam metode terpasang dan aplikasi dijalankan ulang.

### Aktivitas 2.1 - Buat proyek ProfilDiri

**Praktikkan:** buat proyek baru bernama `ProfilDiri` melalui template **Empty Views Activity** dengan bahasa Kotlin.

1. Dari **Welcome Screen** Android Studio, klik **New Project**; bila jendela utama sudah terbuka, pilih menu **File → New → New Project**.
2. Pilih template **Empty Views Activity**, lalu klik **Next**.
3. Isi kolom berikut persis.

   | Kolom | Nilai |
   |---|---|
   | Name | `ProfilDiri` |
   | Package name | `com.example.profildiri` |
   | Save location | folder kerja milik sendiri (hindari folder berakar `C:\`) |
   | Language | **Kotlin** |
   | Minimum SDK | **API 24 (Android 7.0)** |
   | Build configuration language | **Kotlin DSL** |

   ![Dialog New Project terisi data proyek ProfilDiri](assets/gambar/Aktivitas_02/2.2_dialog_new_project_isian_profildiri.png)

   **Gambar 2.2: Dialog New Project terisi data proyek `ProfilDiri`.**

4. Klik **Finish**, lalu tunggu *Gradle sync* selesai tanpa menutup jendela progres.

**Catatan:** nama proyek ditulis tanpa spasi dan diawali huruf kapital, sehingga nama folder menjadi `ProfilDiri`, sedangkan **Package name** memakai huruf kecil seluruhnya. Bila *sync* gagal karena folder tujuan tidak dapat ditulis, pindahkan proyek ke dalam direktori *user* lalu buat ulang proyek dari awal.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL` dan tidak ada tulisan merah.

**Hasil yang diharapkan:** panel **Build** menampilkan rangkaian Output yang diakhiri baris berikut, dan durasi proses dapat berbeda sesuai kecepatan perangkat.

```text
BUILD SUCCESSFUL in 25s
```

![Panel Build menampilkan BUILD SUCCESSFUL](assets/gambar/Aktivitas_02/2.3_panel_build_build_successful.png)

**Gambar 2.3: Panel Build menampilkan `BUILD SUCCESSFUL`.**

### Aktivitas 2.2 - Siapkan drawable ikon profil

**Praktikkan:** buat drawable vektor bernama `ic_profil` melalui **Vector Asset** agar tampilan profil memakai ikon bawaan Android Studio.

1. Pada **Project pane**, buka `app/res`, klik kanan folder `drawable`, lalu pilih **New → Vector Asset**.
2. Pada jendela **Vector Asset**, pilih **Clip Art**, lalu klik tombol bergambar ikon di sebelahnya.
3. Cari `account circle` atau `person` pada kolom pencarian, pilih salah satu ikon, lalu klik **OK**.
4. Isi kolom **Name** dengan `ic_profil` dan biarkan **Size** bernilai `24dp x 24dp`.

   ![Dialog Configure Vector Asset dengan nama ic_profil dan ukuran 24dp](assets/gambar/Aktivitas_02/2.4_dialog_configure_vector_asset.png)

   **Gambar 2.4: Dialog Configure Vector Asset dengan nama `ic_profil` dan ukuran 24dp.**

5. Klik **Next**.

   ![Dialog Confirm Icon Path menunjuk file ic_profil.xml](assets/gambar/Aktivitas_02/2.5_dialog_confirm_icon_path.png)

   **Gambar 2.5: Dialog Confirm Icon Path menunjuk `res/drawable/ic_profil.xml`.**

6. Klik **Finish**, lalu periksa file baru pada folder `drawable`.

**Catatan:** nama file drawable ditulis dengan huruf kecil dan garis bawah, sehingga nama `ic_profil` menghasilkan file `ic_profil.xml`. File hasil generator tidak perlu diubah, karena isinya berupa jalur vektor yang siap digunakan. Hindari mengambil gambar dari internet untuk aktivitas ini, sebab gambar bawaan Android Studio sudah cukup dan bebas dari persoalan lisensi.

> ✅ **Checkpoint:** file `app/res/drawable/ic_profil.xml` muncul pada **Project pane** dan dapat dibuka di editor tanpa tanda merah.

### Aktivitas 2.3 - Susun `activity_main.xml`

**Praktikkan:** ganti isi `activity_main.xml` dengan layout profil berisi satu `ImageView`, tiga `TextView`, dan satu `Button`.

1. Buka `activity_main.xml` melalui `app/res/layout`, lalu klik tab **Code** atau **Split** di pojok kanan atas editor.
2. Hapus seluruh isi file, lalu salin Listing 2.1 secara persis.
3. Ganti teks nama, program studi, dan hobi dengan data sendiri, lalu simpan file.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:gravity="center_horizontal"
    android:padding="24dp">
    <ImageView android:id="@+id/gambarProfil"
        android:layout_width="160dp" android:layout_height="160dp"
        android:src="@drawable/ic_profil" android:scaleType="fitCenter"
        android:contentDescription="Ikon profil bawaan aplikasi" />
    <TextView android:id="@+id/teksNama"
        android:layout_width="wrap_content" android:layout_height="wrap_content"
        android:layout_marginTop="16dp" android:text="Nama Lengkap"
        android:textSize="22sp" android:textStyle="bold" />
    <TextView android:id="@+id/teksProdi"
        android:layout_width="wrap_content" android:layout_height="wrap_content"
        android:layout_marginTop="4dp" android:text="D3 Manajemen Informatika"
        android:textSize="15sp" />
    <TextView android:id="@+id/teksHobi"
        android:layout_width="wrap_content" android:layout_height="wrap_content"
        android:layout_marginTop="4dp" android:text="Hobi: membaca dokumentasi"
        android:textSize="15sp" />
    <Button android:id="@+id/tombolKembali"
        android:layout_width="wrap_content" android:layout_height="wrap_content"
        android:layout_marginTop="32dp" android:text="Kembali" />
</LinearLayout>
```

**Listing 2.1: Layout activity_main.xml berisi satu ImageView, tiga TextView, dan satu Button.**

**Penjelasan Listing 2.1:**

1. Root `LinearLayout` memakai `orientation="vertical"` agar kelima anak tersusun dari atas ke bawah, sedangkan `gravity="center_horizontal"` menengahkan seluruh anak secara mendatar.
2. Nilai `match_parent` pada root membuat layout mengisi seluruh layar, sedangkan `wrap_content` pada setiap anak membuat elemen hanya seukuran isinya.
3. `ImageView` berukuran `160dp` pada kedua sisi, sehingga kotak gambar berbentuk persegi dan tidak berubah saat teks di bawahnya bertambah panjang.
4. Atribut `android:src="@drawable/ic_profil"` menunjuk file vektor dari Aktivitas 2.2, dan `scaleType="fitCenter"` menjaga seluruh gambar tetap terlihat tanpa terpotong.
5. `contentDescription` diisi `Ikon profil bawaan aplikasi` agar TalkBack membacakan keterangan gambar, bukan nama file.
6. `teksNama` memakai ukuran `22sp` dan gaya tebal sebagai judul, sedangkan `teksProdi` serta `teksHobi` memakai `15sp` agar hierarki informasi terlihat.
7. Nilai `layout_marginTop` sebesar `16dp`, `4dp`, dan `32dp` mengatur jarak vertikal antarelemen, dan angka itu boleh disesuaikan asal tetap konsisten.
8. Seluruh id memakai tanda `@+id/`, dan id `tombolKembali` akan dirujuk pada Aktivitas 2.4 sedangkan tiga id teks digunakan pada latihan mandiri.

> ✅ **Checkpoint:** editor tidak menampilkan atribut merah, tab file tidak bertanda bintang, dan tab **Design** atau **Split** memperlihatkan ikon profil di atas tiga baris teks serta satu tombol.

**Hasil yang diharapkan:** pratinjau layout menampilkan ikon profil di tengah, diikuti nama tebal, program studi, hobi, lalu tombol **Kembali** di bagian bawah.

![Tab Split menampilkan XML activity_main.xml dan pratinjau layout profil](assets/gambar/Aktivitas_02/2.6_editor_activity_main_xml_tab_split.png)

**Gambar 2.6: Tab Split menampilkan XML `activity_main.xml` dan pratinjau layout profil.**

### Aktivitas 2.4 - Pasang tombol Kembali

**Praktikkan:** ganti seluruh isi `MainActivity.kt` dengan versi ringkas pada Listing 2.2, lalu hubungkan tombol `tombolKembali` dengan pemanggilan `finish()`.

1. Buka `MainActivity.kt` melalui `app/java/com.example.profildiri`.
2. Hapus seluruh isi file, lalu salin Listing 2.2 secara persis.
3. Simpan file, lalu jalankan aplikasi untuk memastikan tombol tampil dan dapat ditekan.

```kotlin
package com.example.profildiri

import android.os.Bundle
import android.widget.Button
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val tombolKembali = findViewById<Button>(R.id.tombolKembali)
        tombolKembali.setOnClickListener {
            finish()
        }
    }
}
```

**Listing 2.2: MainActivity.kt ringkas dengan reaksi tombol tombolKembali.**

**Penjelasan Listing 2.2:**

1. Baris `package` dan impor mengikuti nama *package* proyek, sehingga `R.layout.activity_main` dan `R.id.tombolKembali` dapat dikenali.
2. `super.onCreate(savedInstanceState)` dan `setContentView(R.layout.activity_main)` tetap berada di urutan pertama, karena layout harus dimuat sebelum objek dicari.
3. `findViewById<Button>(R.id.tombolKembali)` mencari objek tombol berdasarkan id dari Listing 2.1, lalu mengembalikannya sebagai tipe `Button`.
4. `setOnClickListener { … }` memasang blok kode yang dijalankan setiap kali tombol ditekan, dan `finish()` menutup Activity yang sedang aktif.
5. File versi ringkas ini menghapus blok *edge-to-edge* bawaan template agar fokus pada lifecycle, sedangkan `padding` 24dp pada root tetap menjaga isi dari tepi layar.

**Catatan:** tombol navigasi sistem sudah menutup Activity, tetapi tombol di layar menjadikan pemanggilan `finish()` eksplisit dan mudah diuji. Jangan meletakkan `finish()` langsung di dalam `onCreate` tanpa `setOnClickListener`, karena Activity akan tertutup sebelum sempat terlihat.

> ✅ **Checkpoint:** tombol **Kembali** tampil di bawah teks hobi, dan menekannya menutup aplikasi tanpa pesan *error*.

### Aktivitas 2.5 - Catat `onCreate`, `onStart`, dan `onResume`

**Praktikkan:** ganti seluruh isi `MainActivity.kt` dengan Listing 2.3 agar tiga callback pertama mencetak log bertag `PraktikumProfil`.

```kotlin
package com.example.profildiri

import android.os.Bundle
import android.util.Log
import android.widget.Button
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        Log.d("PraktikumProfil", "onCreate dipanggil")

        val tombolKembali = findViewById<Button>(R.id.tombolKembali)
        tombolKembali.setOnClickListener {
            finish()
        }
    }

    override fun onStart() {
        super.onStart()
        Log.d("PraktikumProfil", "onStart dipanggil")
    }

    override fun onResume() {
        super.onResume()
        Log.d("PraktikumProfil", "onResume dipanggil")
    }
}
```

**Listing 2.3: MainActivity.kt dengan log pada onCreate, onStart, dan onResume.**

**Penjelasan Listing 2.3:**

1. Baris `package` harus sama dengan **Package name** pada Aktivitas 2.1, karena rujukan `R` bergantung pada nama *package* yang sama.
2. Impor `android.util.Log` menyediakan kelas `Log`, sedangkan `android.widget.Button` digunakan oleh tipe pada `findViewById`.
3. `super.onCreate(savedInstanceState)` wajib dipanggil lebih dahulu agar keadaan Activity disiapkan sistem sebelum layout dimuat.
4. `setContentView(R.layout.activity_main)` menghubungkan Activity dengan layout, dan baris ini harus berada sebelum `findViewById` dijalankan.
5. `Log.d("PraktikumProfil", "onCreate dipanggil")` menulis pesan level *debug* dengan tag `PraktikumProfil` dan isi yang menyebut nama metode.
6. `onStart()` dan `onResume()` sama-sama memanggil `super` lebih dahulu, lalu mencetak pesan masing-masing, dan urutan pemanggilan keduanya diatur sistem.

**Catatan:** tag `PraktikumProfil` bersifat peka huruf besar dan kecil, sehingga penulisan `praktikumprofil` tidak akan muncul pada penyaring Logcat. Gunakan tombol **Copy** pada pesan *error* bila build gagal, lalu cocokkan nama metode dan tanda kurungnya.

> ✅ **Checkpoint:** panel **Build** menampilkan `BUILD SUCCESSFUL`, dan file memuat tiga metode yang masing-masing memiliki satu baris `Log.d`.

### Aktivitas 2.6 - Catat `onPause`, `onStop`, dan `onDestroy`

**Praktikkan:** tambahkan tiga callback sisanya dengan menyisipkan Listing 2.4 sebelum kurung kurawal penutup kelas.

```kotlin
    override fun onPause() {
        super.onPause()
        Log.d("PraktikumProfil", "onPause dipanggil")
    }

    override fun onStop() {
        super.onStop()
        Log.d("PraktikumProfil", "onStop dipanggil")
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d("PraktikumProfil", "onDestroy dipanggil")
    }
```

**Listing 2.4: Tiga callback penutup dengan log bertag PraktikumProfil.**

**Penjelasan Listing 2.4:**

1. Ketiga metode ditulis dengan indentasi satu tingkat di dalam kelas, sehingga posisinya sejajar dengan `onCreate`, `onStart`, dan `onResume`.
2. Setiap metode memanggil `super` lebih dahulu, karena perilaku bawaan Activity tetap dibutuhkan sebelum log ditulis.
3. Nama metode pada isi `Log.d` harus sesuai dengan nama metodenya agar urutan pada Logcat mudah dibaca dan dilaporkan.

> ✅ **Checkpoint:** file memuat enam callback, panel **Build** kembali menampilkan `BUILD SUCCESSFUL`, dan tidak ada metode yang ditandai merah.

### Aktivitas 2.7 - Jalankan aplikasi dan saring Logcat

**Praktikkan:** jalankan aplikasi pada AVD, buka Logcat, lalu saring pesan dengan tag `PraktikumProfil`.

1. Klik tombol **Run ▶**, pilih AVD yang tersedia, lalu tunggu aplikasi terbuka.
2. Buka panel **Logcat** melalui **View → Tool Windows → Logcat**.
3. Pilih proses aplikasi `com.example.profildiri` pada daftar di atas panel, lalu pilih level **Debug**.
4. Tulis `tag:PraktikumProfil` pada kolom filter, lalu tekan `Enter`.
5. Amati tiga baris pertama yang muncul, lalu bandingkan urutannya dengan Gambar 2.1.
6. Ambil tangkapan layar panel Logcat dengan tiga baris tersebut tetap terlihat.

**Hasil yang diharapkan:** panel Logcat menampilkan tiga baris berurutan tanpa pesan lain dari aplikasi.

![Aplikasi ProfilDiri berjalan pada AVD](assets/gambar/Aktivitas_02/2.7_aplikasi_profil_diri.png)

**Gambar 2.7: Aplikasi ProfilDiri berjalan pada AVD.**

![Logcat tiga baris callback onCreate, onStart, dan onResume](assets/gambar/Aktivitas_02/2.8_logcat_tiga_baris_callback.png)

**Gambar 2.8: Logcat menampilkan tiga baris callback `onCreate`, `onStart`, dan `onResume`.**

```text
D/PraktikumProfil: onCreate dipanggil
D/PraktikumProfil: onStart dipanggil
D/PraktikumProfil: onResume dipanggil
```

Huruf `D` pada awal baris menandai level *debug*, `PraktikumProfil` adalah tag, dan teks setelah titik dua adalah pesan yang ditulis aplikasi. Urutan ketiga baris mengikuti diagram, yaitu `onCreate` lebih dahulu, lalu `onStart`, lalu `onResume`. Bila baris muncul dengan urutan berbeda atau salah satu metode tidak tercatat, periksa kembali penulisan nama metode pada Listing 2.3.

> ✅ **Checkpoint:** Logcat menampilkan tepat tiga baris berurutan, dan tidak ada baris tambahan dari tag lain pada panel yang sama.

**Catatan:** Logcat terus bertambah selama perangkat digunakan, sehingga panel perlu dibersihkan melalui ikon **Clear log** sebelum pengujian berikutnya. Setelah panel dibersihkan, urutan callback pada Aktivitas 2.8 mudah dibaca dan direkam sebagai bukti uji.

### Aktivitas 2.8 - Uji latar belakang dan penutupan

**Praktikkan:** pindahkan aplikasi ke latar belakang, buka kembali, lalu tutup melalui tombol **Kembali** sambil mengamati Logcat.

1. Bersihkan panel Logcat, lalu pastikan aplikasi masih terbuka di depan.
2. Tekan tombol Home, lalu kembali ke Android Studio dan amati dua baris baru pada Logcat.
3. Buka kembali aplikasi melalui tombol **Overview** atau **Recents**, lalu amati dua baris berikutnya.
4. Tekan tombol **Kembali** di dalam aplikasi, lalu amati tiga baris terakhir.
5. Lengkapi tabel lifecycle di bawah dengan urutan pengamatan yang tercatat.

**Hasil yang diharapkan:** perpindahan ke latar belakang mencatat `onPause` lalu `onStop`, pembukaan kembali mencatat `onStart` lalu `onResume`, dan penutupan mencatat `onPause`, `onStop`, lalu `onDestroy`.

![Logcat bertambah dua baris setelah aplikasi dipindah ke latar belakang](assets/gambar/Aktivitas_02/2.9_logcat_setelah_home.png)

**Gambar 2.9: Logcat bertambah dua baris setelah aplikasi dipindah ke latar belakang.**

![Logcat mencatat tujuh baris sampai onDestroy](assets/gambar/Aktivitas_02/2.10_logcat_tujuh_baris.png)

**Gambar 2.10: Logcat mencatat tujuh baris setelah latar belakang, pembukaan kembali, dan penutupan.**

Transkrip urutan yang diharapkan:

```text
D/PraktikumProfil: onPause dipanggil
D/PraktikumProfil: onStop dipanggil
D/PraktikumProfil: onStart dipanggil
D/PraktikumProfil: onResume dipanggil
D/PraktikumProfil: onPause dipanggil
D/PraktikumProfil: onStop dipanggil
D/PraktikumProfil: onDestroy dipanggil
```

`onRestart()` tidak muncul pada urutan ini karena metode tersebut belum ditambahkan ke `MainActivity.kt`. Sistem tetap memanggil `onRestart()` saat aplikasi kembali dari latar belakang, tetapi pesannya tidak tercatat sampai latihan mandiri dikerjakan. Perbedaan itu menunjukkan bahwa log hanya mencatat metode yang ditulis sendiri.

**Tabel lifecycle Activity:**

| No | Metode | Keadaan aplikasi | Urutan log |
|---|---|---|---|
| 1 | `onCreate` | | |
| 2 | `onStart` | | |
| 3 | `onResume` | | |
| 4 | `onPause` | | |
| 5 | `onStop` | | |
| 6 | `onDestroy` | | |

**Catatan:** `onDestroy` tidak selalu muncul ketika aplikasi dihapus dari daftar **Recents**, karena sistem dapat menghentikan proses tanpa memanggil callback itu. Tombol **Kembali** digunakan pada langkah 4 karena memanggil `finish()` secara langsung, sehingga urutan penutupan menjadi pasti dan dapat dijadikan bukti. Gambar 2.11 memperlihatkan satu sesi yang berakhir tanpa `onDestroy`, hanya dengan penanda `PROCESS ENDED` dari sistem.

![Logcat satu sesi penuh dari peluncuran sampai proses berakhir](assets/gambar/Aktivitas_02/2.11_logcat_satu_sesi_penuh.png)

**Gambar 2.11: Logcat satu sesi penuh dari peluncuran sampai proses berakhir, tanpa `onDestroy`.**

> ✅ **Checkpoint:** ketujuh baris log muncul berurutan, dan tabel lifecycle terisi lengkap dengan urutan pengamatan yang sama.

### Aktivitas 2.9 - Uji perangkat fisik dan telusuri gangguan

**Praktikkan:** pasang aplikasi pada perangkat Android fisik bila tersedia, lalu telusuri satu peringatan yang muncul pada Logcat.

1. Buka **Settings → About phone**, lalu ketuk **Build number** tujuh kali sampai pesan opsi pengembang muncul.
2. Buka **Settings → System → Developer options**, lalu aktifkan **USB debugging**.
3. Hubungkan perangkat ke komputer dengan kabel USB, lalu setujui dialog **Allow USB debugging** dan centang **Always allow**.
4. Periksa perangkat muncul pada daftar target **Run**, lalu jalankan aplikasi seperti pada Aktivitas 2.7.
5. Ulangi Aktivitas 2.8 pada perangkat, lalu catat perbedaan waktu pemuatan dan ukuran tampilan dibandingkan AVD.
6. Bila perangkat tidak tersedia, tulis alasan teknisnya pada laporan, misalnya tidak ada perangkat dengan kabel data atau driver ADB belum terpasang di komputer.

Setelah pengujian perangkat, telusuri satu peringatan atau *error* yang muncul pada Logcat. Peringatan yang paling sering muncul pada aktivitas ini adalah `Choreographer`, dan pesan itu digunakan sebagai contoh karena muncul sendiri dari sistem saat aplikasi dijalankan.

1. Bersihkan panel Logcat, lalu jalankan ulang aplikasi dari keadaan berhenti.
2. Cari baris berawalan `W` atau `E`, lalu pilih satu baris yang menyebut `Choreographer` atau `Skipped`.
3. Salin pesan lengkap beserta angka yang menyertainya ke laporan.

![Peringatan Choreographer di Logcat](assets/gambar/Aktivitas_02/2.12_peringatan_choreographer.png)

**Gambar 2.12: Peringatan Choreographer di Logcat.**

```text
W/Choreographer: Skipped 34 frames! The application may be doing too much work on its main thread.
```

Pesan itu menunjukkan bahwa main thread tidak menyelesaikan 34 frame tepat waktu, sehingga layar tampak tersendat selama proses peluncuran. Penyebab yang paling mungkin pada aplikasi sederhana adalah *cold start* di emulator, yaitu proses memuat kelas, layout, dan drawable sekaligus pada peluncuran pertama. Bandingkan peluncuran kedua, periksa pekerjaan berat di `onCreate`, lalu pindahkan pekerjaan berat ke luar main thread bila peringatan tetap muncul pada peluncuran berikutnya.

**Catatan:** peringatan lain juga dapat dipilih asal dijelaskan dengan pola yang sama, yaitu pesan lengkap, penyebab yang masuk akal, dan tindakan yang dilakukan. Jangan menyalin pesan dari internet tanpa mencocokkannya dengan Logcat pada perangkat yang digunakan.

> ✅ **Checkpoint:** laporan memuat hasil pengujian perangkat atau alasan teknisnya, serta satu analisis peringatan yang terdiri atas pesan, penyebab, dan tindakan.

---

## C. Latihan mandiri

> Kerjakan sendiri pada proyek `ProfilDiri` yang sama. Ubah tampilan dan pencatatan log sesuai **hasil yang diharapkan** berikut, lalu pastikan seluruh **kriteria selesai** terpenuhi.

**Hasil yang diharapkan:** proyek yang sama menampilkan ikon profil yang memenuhi kotak gambar tanpa ruang kosong, satu baris teks yang bergeser ke kiri atau ke kanan, dan satu baris log tambahan ketika aplikasi kembali dari latar belakang.

1. Tambahkan `onRestart()` pada `MainActivity.kt` dengan pola yang sama seperti Listing 2.4, lalu amati posisinya pada urutan log.
2. Ubah `scaleType` pada `ImageView` dari `fitCenter` menjadi `centerCrop`, lalu bandingkan hasilnya dengan Gambar 2.7.
3. Tambahkan `android:layout_gravity` pada salah satu `TextView`, lalu amati pergeseran yang terjadi dibandingkan pengaruh `gravity` pada root.

**Kriteria selesai:**

1. Aplikasi berjalan pada AVD tanpa *error*, dan panel **Build** menampilkan `BUILD SUCCESSFUL`.
2. Log `onRestart` muncul di antara `onStop` dan `onStart` saat aplikasi dibuka kembali dari latar belakang.
3. Gambar dengan `centerCrop` memenuhi kotak `160dp` dan memotong tepi gambar, sedangkan `fitCenter` menyisakan ruang kosong.
4. `layout_gravity` memindahkan satu teks saja tanpa mengubah posisi elemen lain.
5. Tangkapan layar hasil akhir dan Logcat disimpan sebagai bukti uji.

---

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada AVD atau perangkat yang digunakan, dan tanda ✗ berarti aktivitas terkait diulang sebelum melanjutkan. Simpan lembar ini bersama tangkapan layar sebagai bukti uji sesi.

| No | Langkah uji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Proyek dan *sync* (Aktivitas 2.1) | Panel **Build**: `BUILD SUCCESSFUL` | | |
| 2 | Drawable (Aktivitas 2.2) | `ic_profil.xml` tampil pada folder `drawable` | | |
| 3 | Layout (Aktivitas 2.3) | Pratinjau menampilkan ikon, tiga teks, dan satu tombol | | |
| 4 | Callback (Aktivitas 2.5 dan 2.6) | Enam metode tercatat, build berhasil | | |
| 5 | Logcat (Aktivitas 2.7) | Tiga baris berurutan dari tag `PraktikumProfil` | | |
| 6 | Latar belakang dan penutupan (Aktivitas 2.8) | `onPause`, `onStop`, lalu `onDestroy` tercatat | | |
| 7 | Perangkat dan analisis (Aktivitas 2.9) | Hasil uji perangkat atau alasan teknis, plus satu analisis peringatan | | |

**Daftar periksa penyelesaian aktivitas:**

| No | Butir periksa | Selesai (✓) |
|---|---|---|
| 1 | Seluruh Aktivitas 2.1 sampai 2.9 selesai dengan ✅ | |
| 2 | Tabel lifecycle terisi lengkap dengan urutan pengamatan | |
| 3 | Latihan mandiri memenuhi kelima kriteria | |
| 4 | Bukti uji diarsipkan: tangkapan layar aplikasi, Logcat minimal dua keadaan, dan hasil uji perangkat bila ada | |
| 5 | Luaran disiapkan: ZIP proyek `ProfilDiri` dan laporan PDF berisi analisis satu gangguan Logcat | |
