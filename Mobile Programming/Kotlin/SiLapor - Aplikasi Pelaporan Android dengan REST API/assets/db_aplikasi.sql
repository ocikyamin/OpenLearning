-- =========================================================
-- SiLapor - Schema Database (Aktivitas 8 & 11)
-- DB  : db_aplikasi
-- Tabel: users, laporan
-- =========================================================
-- Cara pakai (XAMPP/phpMyAdmin):
-- 1) Jalankan Apache & MySQL
-- 2) Buka phpMyAdmin > tab SQL > paste & jalankan script ini
--    ATAU gunakan menu Import dan pilih file ini.
-- Catatan: password user harus disimpan sebagai hash (password_hash PHP),
--          jadi jangan isi password plain-text lewat INSERT manual.
-- =========================================================

CREATE DATABASE IF NOT EXISTS db_aplikasi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE db_aplikasi;

-- Hapus tabel anak dulu karena ada foreign key
DROP TABLE IF EXISTS laporan;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------
-- Aktivitas 8: tabel users (autentikasi)
-- ---------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    token VARCHAR(255) NULL
);

-- ---------------------------------------------------------
-- Aktivitas 11: tabel laporan (CRUD, milik user)
-- ---------------------------------------------------------
CREATE TABLE laporan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    isi TEXT NOT NULL,
    tanggal DATE NOT NULL,
    CONSTRAINT fk_laporan_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- =========================================================
-- (Opsional) Contoh cek cepat:
-- SHOW TABLES;
-- DESCRIBE users;
-- DESCRIBE laporan;
-- =========================================================
