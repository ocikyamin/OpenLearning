# Modul Praktikum Pemrograman Mobile I

**Mata kuliah:** Pemrograman Mobile I, 3 SKS, Semester 5, D3 Manajemen Informatika
**TA:** 2026/2027 Ganjil · **Dosen:** Abdul Yamin, S.Pd., M.Kom
**Acuan:** `RPS_OBE_Pemrograman_Mobile_I.md` dan `05_Dokumen_Rujukan/RANCANGAN_AKTIVITAS_7_12.md` · **Jumlah aktivitas:** 12 + Aktivitas 0 (prasyarat)

Modul memuat Aktivitas 0-12. Aktivitas 1-6 membangun dasar Android/Kotlin. Aktivitas 7-12 membangun aplikasi `SiLapor` secara bertahap: Web Service PHP native, UI Android, autentikasi token, kirim laporan, tampil daftar/detail, lalu ubah/hapus laporan.

## Cara pakai ringkas

1. Baca `00_Pendahuluan.md` sekali sebelum aktivitas pertama: memuat cara pakai modul, Alur Pembelajaran, konfigurasi environment, prosedur kerja, daftar istilah, spesifikasi endpoint API, dan peta jalan 10 aktivitas.
2. Selesaikan Aktivitas 0 (instalasi Android Studio dan AVD) sebagai prasyarat mandiri sebelum minggu ke-2, lalu kerjakan aktivitas **berurutan**, satu aktivitas per sesi praktikum.
3. Tiap aktivitas memakai pola yang sama pada bagian pembuka: **identitas → tujuan & indikator → prasyarat, bahan & persiapan → A. konsep → B. praktikum**. Aktivitas 1-6 dilanjutkan dengan **C. latihan mandiri** dan **D. lembar hasil & daftar periksa**; Aktivitas 7-12 dipandu penuh sampai selesai dan diakhiri pada bagian B (tanpa seksi C dan D).
4. Blok kode berada tepat pada aktivitas yang memakainya, jadi kode itu disalin persis lalu dijalankan. Bila muncul *error*, hentikan proses, perbaiki aktivitas terkait, lalu lanjutkan.

## Daftar isi

| Aktivitas | File | Minggu | Topik utama | Proyek wajib | Penilaian | Status |
|---|---|---|---|---|---|---|
| 0 | `Aktivitas_00_Instalasi_IDE_dan_Emulator.md` | - | Instalasi Android Studio + AVD (prasyarat sebelum Aktivitas 1) | - | - | ✅ tersedia |
| 1 | `Aktivitas_01_Struktur_Proyek_dan_UI_Dasar.md` | 2 | Struktur proyek; TextView & Button pada LinearLayout; layar peluncuran melalui tema; proyek latihan `LatihanPertama` | - | latihan mandiri → T-04 | ✅ tersedia |
| 2 | `Aktivitas_02_Activity_Lifecycle_dan_Tampilan_Profil.md` | 3 | Activity lifecycle + Logcat; XML ↔ Activity; ImageView; LinearLayout | `ProfilDiri` | T-04 + T-05 | ✅ tersedia |
| 3 | `Aktivitas_03_Form_Validasi_Inputan.md` | 4 | EditText + inputType/hint; RadioButton & CheckBox; ScrollView & CardView; ConstraintLayout, RelativeLayout, TableLayout; validasi Inputan | `DonorDarah` | T-06 | ✅ tersedia |
| 4 | `Aktivitas_04_Mengenal_Spinner_dan_Menampilkan_Pilihan.md` | 5 | Spinner + `ArrayAdapter` dari `string-array`; resource string; event OnClick; `MaterialCardView` hasil | `PilihMenu` | T-07 | ✅ tersedia |
| 5 | `Aktivitas_05_Operasi_Aritmetika_dan_Percabangan.md` | 6-7 | val/var; konversi EditText → angka; operator & aritmetika; validasi numerik; `when`/`if`; kategori; fungsi terpisah; `data class`; perulangan; `SwitchMaterial`; `values-night` | `JajanBareng` | - | ✅ tersedia |
| 6 | `Aktivitas_06_Navigasi_Intent_dan_Manifest.md` | 9 | Intent eksplisit/implisit; extras; AndroidManifest; izin; CardView & ScrollView; AlertDialog; DatePicker & TimePicker; WebView halaman bantuan; splash versi Activity pada Coba sendiri | `BukuTamu` | T-11 | ✅ tersedia |
| 7 | `Aktivitas_07_Backend_REST_API_Autentikasi_PHP_MySQL_SiLapor.md` | 10 | Backend REST API autentikasi (PHP/MySQL): tabel `users`, register/login/profile/logout, token, uji endpoint | `api-android` | T-12 | ✅ tersedia |
| 8 | `Aktivitas_08_Android_Setup_Koneksi_API_Autentikasi_SiLapor.md` | 11 | Setup proyek Android SiLapor, konfigurasi Gradle/theme/manifest, resource splash, layer Retrofit autentikasi | `SiLapor` | T-13 | ✅ tersedia |
| 9 | `Aktivitas_09_Android_UI_Sesi_Autentikasi_SiLapor.md` | 12 | UI & sesi autentikasi Android: splash, register, login, profil, logout, simpan token | `SiLapor` (lanjutan) | T-14 | ✅ tersedia |
| 10 | `Aktivitas_10_Backend_REST_API_CRUD_Laporan_PHP_MySQL_SiLapor.md` | 13 | Backend REST API CRUD laporan (PHP/MySQL): tabel `laporan`, endpoint create/list/detail/update/delete ber-token | `api-android` | T-15 (backend CRUD) | ✅ tersedia |
| 11 | `Aktivitas_11_Android_Setup_Daftar_Laporan_SiLapor.md` | 14 | Setup fitur laporan Android: model/endpoint Retrofit laporan, navigasi, RecyclerView daftar laporan | `SiLapor` (lanjutan) | T-15 (tampil daftar) | ✅ tersedia |
| 12 | `Aktivitas_12_Android_Form_Detail_Laporan_SiLapor.md` | 15 | Form tambah/ubah, detail/hapus laporan, manifest, uji CRUD end-to-end Android-API-MySQL | `SiLapor` (lanjutan) | T-15 (CRUD end-to-end) | ✅ tersedia |

> Penomoran 2 digit dan nama snake_case; daftar ini diperbarui setiap kali aktivitas selesai ditulis.

## Aset

- **`assets/diagram/`**: 5 diagram buatan sendiri (4 SVG + 1 PNG), disisipkan pada aktivitas terkait dengan tautan rujukan resmi di bawah gambar:

  | File | Aktivitas |
  |---|---|
  | `lifecycle_activity.svg` | 2 |
  | `adapter_spinner.png` | 4 |
  | `alur_intent.svg` | 6 |
  | `arsitektur_retrofit.svg` | 8-9 |
  | `alur_crud_endpoint.svg` | 10 |

- **`assets/gambar/`**: gambar contoh tampilan yang disimpan per aktivitas pada subfolder `Aktivitas_00/`, `Aktivitas_01/`, s.d. `Aktivitas_10/`, sehingga modul tetap terbaca utuh tanpa gambar.

## Struktur folder

```
04_Modul_Praktikum/
├── README.md                  ← file ini
├── 00_Pendahuluan.md          ← baca sekali sebelum Aktivitas 1
├── Aktivitas_00_…md … Aktivitas_10_…md
├── lembar-aktivitas/          ← lembar hasil aktivitas siap cetak (docx)
└── assets/
    ├── diagram/               (5 diagram)
    └── gambar/                (tangkapan layar per aktivitas)
```

Lembar hasil aktivitas juga tersedia terpisah sebagai docx A4 untuk diisi mahasiswa di `lembar-aktivitas/` (Aktivitas 0-12). Untuk Aktivitas 1-6 lembar mengikuti seksi **D** pada modul; untuk Aktivitas 7-12 lembar disusun sebagai daftar uji praktikum sesuai langkah aktivitas.

## Konvensi penulisan

- **Gaya modul** mengikuti pola modul praktikum OBE: bagian konsep memakai subjudul topik dengan lead naratif dan sub-butir bernomor, bagian praktik memakai perintah **Praktikkan:**, dan peringatan memakai blok **Catatan:**.
- **Kode** selalu berada di dalam aktivitas yang memakainya: blok monospace Kotlin/XML, siap salin, tanpa lampiran kode terpisah. Kode berlabel **Listing N.M:**; listing yang hanya dibaca diberi anotasi `// <n>` plus Catatan bahwa anotasi bukan bagian kode.
- **Gambar** berlabel **Gambar N.M:** diikuti deskripsi singkat.
- **✅ Checkpoint** berarti berhenti sebentar lalu mencocokkan layar dengan caption; bila hasilnya tidak cocok, jangan lanjut.
- **Aktivitas N.M** bernomor urut dan berurutan; pada Aktivitas 1 sampai 6 ditutup latihan mandiri tanpa langkah rinci (hanya hasil yang diharapkan dan kriteria selesai), sedangkan pada Aktivitas 7 sampai 12 rangkaian dipandu penuh sampai autentikasi/CRUD selesai tanpa latihan mandiri dan tanpa seksi C/D.
- **Cakupan widget:** widget dijelaskan pada aktivitas pertama yang memakainya, yaitu pilihan tunggal dan ganda serta `ScrollView` dan `CardView` pada Aktivitas 3, `ImageView` dan kartu menu pada Aktivitas 4, `TextInputLayout` dengan prefix `Rp`, `RadioGroup`, `SwitchMaterial`, dan `values-night` pada Aktivitas 5, dialog, pemilih, dan `WebView` pada Aktivitas 6, animasi, `FrameLayout` bertumpuk, `SeekBar`, `ViewPager2`, dan `FloatingActionButton` pada Aktivitas 7, indikator proses pada Aktivitas 8, daftar pada Aktivitas 9, serta konfirmasi hapus pada Aktivitas 10. `AbsoluteLayout` hanya dibaca sebagai perbandingan karena deprecated, `ImageSlider` ditulis sebagai `ViewPager2`, dan `ListView` serta `Custom ListView` dibahas sebagai paragraf pembanding terhadap RecyclerView.
- **Layar peluncuran:** Aktivitas 1 memakai pendekatan tema (`windowBackground` lalu `setTheme()` di `onCreate`), sedangkan versi Activity dengan Intent dan `finish()` ditempatkan pada blok Coba sendiri Aktivitas 6.
- Istilah teknis memakai bentuk asli tanpa diterjemahkan: miring pada kemunculan pertama di bagian konsep (mis. *layout*, *emulator*, *lifecycle*), lalu tegak pada kemunculan berikutnya, dan code span untuk identitas kode. Label tombol, menu, tab, dan panel ditulis tebal (mis. **Build**, **Finish**).
- **Standar format markdown** (diterapkan agar ekspor ke docx rapi dan tanpa kesalahan penomoran):
  - Hierarki judul H1 (aktivitas), H2 (seksi A-D dan seksi OBE), H3 (Aktivitas N.M dan judul topik konsep) tanpa melompati tingkat.
  - Gambar di dalam butir daftar bernomor diindent 3 spasi; gambar di atas blok tingkat atas tanpa indent; caption `**Gambar N.M: Deskripsi.**` menjadi paragraf terpisah dengan satu baris kosong di kedua sisinya.
  - Code fence selalu berbahasa (`xml`, `kotlin`, atau `text`).
  - Setiap tabel memakai baris pemisah kolom dengan jumlah kolom sama dengan baris judul.
  - ✅ checkpoint dan caption gambar menjadi paragraf sendiri, bukan sambungan daftar; setiap baris checkpoint wajib dibungkus blockquote `> ✅ **Checkpoint:** …` agar menonjol saat ekspor docx.
  - Tanpa spasi ekor, tab, atau CRLF; file diakhiri tepat satu newline.
  - Baris **Sub-CPMK** pada identitas aktivitas menulis kode **dan** narasi lengkap sesuai RPS (bukan kode saja).
