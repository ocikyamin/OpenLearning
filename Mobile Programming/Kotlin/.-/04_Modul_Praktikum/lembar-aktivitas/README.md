# Lembar Hasil Aktivitas

File docx siap cetak untuk mahasiswa. Tiap lembar memuat identitas mata kuliah, identitas mahasiswa yang diisi tangan, tabel lembar hasil aktivitas, dan daftar periksa penyelesaian. Isinya disalin dari seksi **D** pada tiap aktivitas di folder induk, sehingga tabel di dalam modul tetap utuh dan tidak diubah.

## Daftar file

| File | Aktivitas | Jumlah baris uji | Jumlah butir periksa |
|---|---|---|---|
| `Lembar_Hasil_Praktikum_Aktivitas_00.docx` | 0. Instalasi Android Studio dan Emulator | 4 | 3 |
| `Lembar_Hasil_Praktikum_Aktivitas_01.docx` | 1. Struktur Proyek dan UI Dasar | 6 | 4 |
| `Lembar_Hasil_Praktikum_Aktivitas_02.docx` | 2. Activity Lifecycle dan Tampilan Profil | 7 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_03.docx` | 3. Form Pendaftaran Donor Darah dan Validasi Inputan | 7 | 7 |
| `Lembar_Hasil_Praktikum_Aktivitas_04.docx` | 4. Mengenal Spinner dan Menampilkan Pilihan | 5 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_05.docx` | 5. Operasi Aritmetika dan Percabangan If When | 12 | 9 |
| `Lembar_Hasil_Praktikum_Aktivitas_06.docx` | 6. Navigasi Intent, Antarlayar, dan Manifest | 8 | 7 |
| `Lembar_Hasil_Praktikum_Aktivitas_07.docx` | 7. Backend REST API Autentikasi dengan PHP & MySQL | 6 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_08.docx` | 8. Setup Proyek Android SiLapor & Koneksi API Autentikasi | 6 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_09.docx` | 9. Implementasi UI & Sesi Autentikasi Android SiLapor | 6 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_10.docx` | 10. Backend REST API CRUD Laporan dengan PHP & MySQL | 5 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_11.docx` | 11. Setup Fitur Laporan Android SiLapor (Model, Endpoint, & Daftar Laporan) | 6 | 5 |
| `Lembar_Hasil_Praktikum_Aktivitas_12.docx` | 12. Form, Detail, Ubah & Hapus Laporan Android SiLapor | 6 | 6 |

Lembar Aktivitas 7 sampai 12 tidak memuat baris latihan mandiri karena seksi C telah dihapus dari modul dan lembar hasil disiapkan pada file terpisah ini.

## Susunan lembar

1. Pita judul hijau berisi nama lembar dan judul aktivitas.
2. **A. Identitas Mata Kuliah**: program studi, mata kuliah, kode mata kuliah, SKS, semester, tahun akademik, dosen pengampu, dan nama praktikum.
3. **B. Identitas Mahasiswa**: garis inputan untuk nama, NIM, kelas, tanggal praktikum, dan AVD atau perangkat yang digunakan.
4. **C. Lembar Hasil Aktivitas**: kalimat pengantar aturan pengisian, tabel No, Langkah uji, Hasil yang diamati, Cocok (✓/✗), lalu tabel tempat *screenshot* berisi satu baris `Gambar N.M` untuk setiap langkah uji dan satu baris cadangan.
5. **D. Daftar Periksa Penyelesaian**: tabel No, Butir periksa, dan Selesai (✓).
6. **E. Lampiran Source Code**: kotak kosong berjudul nama berkas untuk menyalin kode yang diujikan, disertai keterangan aktivitas pemakainya.

Spesifikasi cetak: A4, margin kiri dan kanan 2 cm, atas 1,5 cm, bawah 1,35 cm, huruf Calibri 9,5 pt pada isi tabel dan 13,5 pt pada judul. Tabel uji, tabel *screenshot*, dan daftar periksa dicetak berurutan, sehingga jumlah halaman mengikuti banyaknya baris uji pada tiap aktivitas.

## Cara mencetak

1. Buka file docx pada Word atau LibreOffice Writer.
2. Pilih ukuran kertas A4 dan skala 100 persen, tanpa opsi *fit to page*.
3. Cetak hitam putih tetap terbaca karena teks putih hanya berada pada pita judul dan kepala tabel.

## Membuat ulang file

## Sinkronisasi

Docx tidak membaca file Markdown secara langsung. Bila lembar hasil pada modul berubah, perbarui data/sumber generator lalu buat ulang docx.
