# OpenLearning Web

Pembaca lokal untuk materi di repositori ini. Tidak memerlukan akun, API, atau basis data. Gunakan Node.js 24 dan npm. Dari akar repositori:

```sh
cd web
npm ci --ignore-scripts
npm test
npm start
```

Buka http://127.0.0.1:4173/ . Hentikan server dengan Ctrl+C. Instalasi pertama memerlukan internet. Setelah itu, materi lokal dan dependensi tersedia tanpa CDN. Tautan sumber atau referensi eksternal tetap memerlukan koneksi.

## Menambah materi

- Simpan materi di folder mata kuliah, bukan di `web/`. Jalankan `npm run build` ulang setelah mengubah materi atau antarmuka. Build mengganti isi `web/dist/`; jangan menyimpan sumber di sana.
- Markdown dibaca sebagai artikel. Letakkan judul utama pada heading tingkat satu dan gunakan tautan gambar lokal relatif terhadap dokumen. HTML mentah tidak dijalankan. PDF menggunakan pembaca bawaan peramban; berkas lain seperti DOCX dan XLSX diunduh. Berkas kosong dan README utama tidak masuk katalog.
- Pencarian memakai nama berkas, kategori, judul, heading dan cuplikan awal Markdown, bukan isi PDF. Urutan mengikuti jalur berkas secara numerik. Tambahkan deskripsi kategori di `app.js` dan latihan opsional di `exercises.js`. Latihan merupakan konten pendamping, bukan penilaian resmi.
- Penanda, ukuran teks, posisi baca artikel, tema, dan status selesai tersimpan di peramban per alamat lokal. Posisi halaman di dalam PDF ditangani oleh pembaca PDF masing-masing peramban.

`npm test` membangun ulang situs, memeriksa cakupan dokumen, tautan internal yang dihasilkan, lampiran, gambar, serta struktur soal. Uji manual: buka Python, gulir, simpan, buka Tersimpan lalu pilih materi tadi. Posisi baca harus kembali. Pilih bagian yang sama dua kali melalui daftar isi; fokus harus berpindah ke judul. Ulangi dengan pengaturan pengurangan gerak sistem aktif.

Sajikan hanya `dist/` jika meninjau versi statis. Jangan mengunggah hasil build atau `node_modules/` ke Git. Periksa izin materi, isi lampiran, dan tautan sebelum menerbitkan situs.
