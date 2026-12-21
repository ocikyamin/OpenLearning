# Aktivitas 0 - Instalasi Android Studio dan Emulator

**Identitas aktivitas**

| | |
|---|---|
| **Praktikum** | Instalasi Android Studio dan Emulator |
| **Sub-CPMK** | - |
| **Proyek wajib** | - |
| **Jadwal kerja** | prasyarat mandiri sebelum Aktivitas 1 |

---

## 1. Tujuan & indikator

Setelah aktivitas ini, **Mahasiswa mampu**:

1. Mengunduh *installer* Android Studio versi stabil sesuai sistem operasi perangkat.
2. Memasang Android Studio dengan wizard **Standard** beserta komponen SDK bawaan.
3. Membuat satu Android Virtual Device (AVD) melalui **Device Manager**.
4. Menjalankan emulator sampai menampilkan *Home screen* pada perangkat virtual yang sudah dibuat.

## 2. Prasyarat, bahan & persiapan

- Perangkat dengan RAM minimal 8 GB dan ruang disk bebas minimal 15 GB.
- Koneksi internet yang stabil untuk unduhan *installer*, SDK, dan *system image*.
- Waktu instalasi pertama ±30-60 menit tergantung kecepatan internet, jadi pastikan baterai terisi atau perangkat tersambung listrik.

## A. Konsep: Lingkungan Pengembangan Android

1. **Android Studio:** IDE resmi Android untuk membangun aplikasi Android.
2. **SDK:** kumpulan alat pengembangan Android yang berisi platform dan *build tool*; dipasang otomatis oleh wizard **Standard**.
3. **AVD (*emulator*):** perangkat virtual untuk menguji aplikasi tanpa ponsel fisik. Satu AVD yang sama dapat digunakan ulang untuk seluruh aktivitas modul.
4. **JBR (*JetBrains Runtime*):** runtime Java yang sudah tertanam di Android Studio, sehingga user tidak perlu memasang JDK secara terpisah. Gradle memakai runtime ini tanpa konfigurasi tambahan.

## B. Praktikum: Instalasi dan Pembuatan Emulator

Bagian ini memuat Aktivitas 0.1 sampai 0.4, mulai dari mengunduh *installer* sampai emulator menampilkan *Home screen*, dan setiap aktivitas diakhiri checkpoint yang harus dicocokkan sebelum lanjut.

> Ikuti Aktivitas 0.1 sampai 0.4 secara berurutan dan jangan melompati ✅ checkpoint, karena bila hasil di layar tidak cocok dengan caption Anda harus memperbaiki aktivitas terkait terlebih dahulu sebelum melanjutkan.

### Aktivitas 0.1 - Unduh *installer* Android Studio

1. Buka alamat `https://developer.android.com/studio` melalui peramban di perangkat yang akan digunakan untuk praktikum.
2. Klik tombol **Download Android Studio** (versi stabil) dan simpan file *installer* pada folder *Downloads*. Pada macOS, pastikan varian unduhan sesuai chip komputer (Apple Silicon atau Intel) lewat tautan *Download options*.

Cuplikan bantu untuk Aktivitas 0.1 dan Aktivitas 0.2: [Cuplikan Cara Download dan Install IDE Android Studio](<assets/video/Cuplikan Cara Download dan Install IDE Android Studio .mp4>).

> ✅ **Checkpoint:** file *installer* tersimpan pada folder *Downloads* (berukuran ±1 GB).

### Aktivitas 0.2 - Pasang Android Studio

1. **Windows:** jalankan file *installer*, klik **Next** sampai proses selesai. **macOS:** seret ikon *Android Studio* ke folder *Applications*. **Linux:** ekstrak arsip lewat klik kanan atau `tar -xzf android-studio-*.tar.gz`, lalu jalankan `./bin/studio.sh` dari folder hasil ekstrak.
2. Pada **Import Settings**, pilih **Do not import settings** (karena instalasi pertama).
3. Pada **Setup Type**, pilih **Standard** → **Next** → biarkan pilihan komponen SDK bawaan → setujui perjanjian lisensi → **Finish**.
4. Tunggu sampai unduhan komponen selesai dan jangan menutup jendelanya selama proses berlangsung.

Wizard **Standard** sudah memasang Kotlin, SDK Platform, dan *build tool* yang dibutuhkan oleh seluruh aktivitas modul ini, sehingga pilihan komponen tidak perlu disusun sendiri.

> ✅ **Checkpoint:** jendela **Welcome to Android Studio** tampil berisi daftar opsi awal.

### Aktivitas 0.3 - Buat AVD (emulator)

1. Dari **Welcome Screen**, klik **More Actions → Device Manager** (atau ikon perangkat pada *toolbar*).
2. Klik **Create device** → pada tab **Phone** pilih **Pixel 6** → **Next**.
3. Pada tab **System Image**, pilih gambar sistem berlabel **Recommended** (mis. API 35); bila belum terunduh, klik **Download**, ikuti sampai selesai, lalu **Next**.
4. Klik **Finish**.

Gambar sistem cukup diunduh satu kali, karena AVD berikutnya yang dibuat akan memakai file yang sama.

> ✅ **Checkpoint:** daftar **Device Manager** menampilkan satu baris perangkat dengan tombol **Run ▶**.

### Aktivitas 0.4 - Jalankan emulator

1. Klik tombol **Run ▶** pada baris perangkat di **Device Manager**.
2. Tunggu 1-3 menit pada instalasi pertama sampai *Home screen* muncul, dan selama menunggu tutup program lain yang memberatkan karena proses ini memakai CPU serta memori dalam jumlah besar.

> ✅ **Checkpoint:** emulator menampilkan *Home screen*. AVD ini digunakan ulang pada Aktivitas 1 dan aktivitas berikutnya.

## C. Latihan mandiri

> Sekarang kerjakan sendiri: buat satu AVD tambahan dengan profil layar berbeda (misalnya **Pixel 4**) pada **Device Manager** yang sama.

**Kriteria selesai:**

1. **Device Manager** menampilkan dua baris AVD.
2. AVD kedua dapat dijalankan sampai menampilkan *Home screen*.
3. Seluruh ✅ checkpoint pada Aktivitas 0.1 sampai 0.4 terpenuhi.

## D. Lembar hasil aktivitas & daftar periksa

Setiap baris pada tabel ini diuji pada perangkat sendiri. Tanda ✗ berarti Anda harus mengulang aktivitas terkait sebelum melanjutkan.

| No | Aktivitas yang diuji | Hasil yang diamati | Cocok (✓/✗) | Tangkapan layar |
|---|---|---|---|---|
| 1 | Instalasi (Aktivitas 0.2) | Jendela **Welcome to Android Studio** tampil | | |
| 2 | AVD (Aktivitas 0.3) | Baris perangkat tampil pada **Device Manager** | | |
| 3 | Emulator (Aktivitas 0.4) | *Home screen* tampil di emulator | | |
| 4 | Latihan mandiri | Dua baris AVD, keduanya dapat dijalankan | | |

**Daftar periksa penyelesaian aktivitas:**

- [ ] Seluruh Aktivitas 0.1 sampai 0.4 selesai dengan ✅.
- [ ] Latihan mandiri memenuhi ketiga kriteria.
- [ ] Android Studio dan AVD siap digunakan pada Aktivitas 1.
