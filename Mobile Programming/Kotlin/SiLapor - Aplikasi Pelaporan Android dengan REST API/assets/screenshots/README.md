# Screenshots Hasil Akhir: SiLapor (Aktivitas 8–13)

Folder ini berisi screenshot bukti hasil akhir tiap aktivitas.
Status file `.png` saat ini:

- **A10, A12, A13 (UI Android):** berisi **mockup** dari [`assets/mockups/`](../mockups/) — hanya ilustrasi, belum bukti pengerjaan.
- **A08, A09, A11 (Postman/phpMyAdmin/IDE):** masih **placeholder** (penanda nama file), kecuali `A08_01_phpmyadmin_tabel_users.png` yang sudah berisi screenshot asli.

Ganti **semua** file dengan screenshot asli saat aktivitas sudah lolos uji.

## Cara pakai
1. Jalankan langkah pada aktivitas sampai checklist lolos.
2. Ambil screenshot sesuai tabel di bawah.
3. Simpan dengan **nama file persis** seperti di tabel (timpa placeholder).
4. Sertakan screenshot ini sebagai lampiran/bukti pengerjaan.

## Daftar Screenshot

### Aktivitas 8: Backend REST API Autentikasi (PHP & MySQL)
| File | Yang ditampilkan |
|---|---|
| `A08_01_phpmyadmin_tabel_users.png` | phpMyAdmin: database `db_aplikasi` dan struktur tabel `users` |
| `A08_02_postman_register.png` | Postman: POST `user/register.php` sukses (status true) |
| `A08_03_postman_login_token.png` | Postman: POST `user/login.php` sukses + token tampil |
| `A08_04_postman_profile.png` | Postman: GET `user/profile.php` dengan Bearer token sukses |
| `A08_05_postman_logout.png` | Postman: POST `user/logout.php` sukses |

### Aktivitas 9: Setup Proyek Android SiLapor & Koneksi API Autentikasi
| File | Yang ditampilkan |
|---|---|
| `A09_01_android_project_structure.png` | Android Studio: struktur project SiLapor (manifest/network/res) |
| `A09_02_gradle_sync_sukses.png` | Gradle Sync berhasil (tanpa error) |
| `A09_03_folder_network_retrofit.png` | Package `network` berisi `ApiModels.kt`, `ApiService.kt`, `RetrofitClient.kt` |

### Aktivitas 10: Implementasi UI & Sesi Autentikasi Android SiLapor
| File | Yang ditampilkan |
|---|---|
| `A10_01_splash_screen_silapor.png` | Splash screen maroon + logo + ring loading emas-putih |
| `A10_02_register_akun.png` | Halaman Register / proses daftar akun |
| `A10_03_login_berhasil.png` | Halaman Login / hasil login berhasil |
| `A10_04_home_profil.png` | Halaman profil menampilkan data user dari API |
| `A10_05_logout_kembali_login.png` | Setelah logout kembali ke halaman Login |

### Aktivitas 11: Backend REST API CRUD Laporan (PHP & MySQL)
| File | Yang ditampilkan |
|---|---|
| `A11_01_phpmyadmin_tabel_laporan.png` | phpMyAdmin: tabel `laporan` (struktur/relasi `user_id`) |
| `A11_02_postman_create_laporan.png` | Postman: POST `laporan/create.php` sukses |
| `A11_03_postman_list_laporan.png` | Postman: GET `laporan/list.php` sukses |
| `A11_04_postman_detail_laporan.png` | Postman: GET `laporan/detail.php?id=...` sukses |
| `A11_05_postman_update_laporan.png` | Postman: POST `laporan/update.php` sukses |
| `A11_06_postman_delete_laporan.png` | Postman: POST `laporan/delete.php` sukses |

### Aktivitas 12: Setup Fitur Laporan Android SiLapor (Daftar Laporan)
| File | Yang ditampilkan |
|---|---|
| `A12_01_home_tombol_lihat_laporan.png` | Home/profil dengan tombol "Lihat Laporan" |
| `A12_02_list_laporan.png` | Daftar laporan tampil di RecyclerView |
| `A12_03_list_laporan_kosong.png` | Kondisi kosong "Belum ada laporan" (opsional bukti) |

### Aktivitas 13: Form Tambah/Ubah & Detail/Hapus Laporan Android SiLapor
| File | Yang ditampilkan |
|---|---|
| `A13_01_form_tambah_laporan.png` | Form tambah laporan |
| `A13_02_detail_laporan.png` | Halaman detail laporan |
| `A13_03_form_ubah_laporan.png` | Form ubah laporan |
| `A13_04_konfirmasi_hapus_laporan.png` | Dialog konfirmasi hapus |
| `A13_05_hasil_akhir_crud.png` | Hasil akhir daftar setelah CRUD berhasil |