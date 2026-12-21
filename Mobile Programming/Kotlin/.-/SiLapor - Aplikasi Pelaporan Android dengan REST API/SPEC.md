# SPEC — Modul Digital SiLapor

| Field | Nilai |
|---|---|
| Versi | 1.0 |
| Status | Disetujui untuk implementasi |
| Pemilik | Abdul Yamin, S.Pd., M.Kom |
| Target | Modul digital statis untuk Aktivitas 8–13 |
| Hosting | cPanel / static hosting, tanpa Node.js saat runtime |

## 1. Ringkasan

Modul Digital SiLapor adalah antarmuka web statis untuk membaca seluruh materi praktikum (Aktivitas 8–13), API Spec, panduan screenshot, dan README proyek secara dinamis. UI dibangun dengan HTML + Tailwind CSS, navigasi jelas, pencarian, progress belajar, dan tampilan modern yang konsisten dengan identitas visual SiLapor (maroon, emas, putih).

## 2. Tujuan & Non-Tujuan

### Tujuan
1. Menyediakan satu pintu navigasi untuk semua file `.md` di project.
2. Merender Markdown menjadi halaman baca yang nyaman, responsif, dan interaktif.
3. Memungkinkan pencarian isi materi dan pelacakan progress per modul.
4. Berjalan tanpa build tool/Node.js di server; dapat di-host di subfolder cPanel.
5. Tetap bisa dibuka langsung (`file://`) atau lewat server lokal/GitHub Pages.

### Non-Tujuan
- Bukan LMS dengan akun, database, atau backend.
- Tidak mengubah isi materi; file `.md` tetap sumber kebenaran.
- Tidak memerlukan PHP/MySQL untuk menjalankan modul digital.
- Tidak menargetkan browser lama (IE) atau fitur kolaborasi real-time.

## 3. Pengguna & Skenario

| Aktor | Skenario |
|---|---|
| Mahasiswa | Membuka modul berurutan, mencari langkah tertentu, menandai modul selesai |
| Dosen/instruktur | Menampilkan materi di kelas, mencetak modul, membagikan deep link |
| Pengelola konten | Mengedit `.md`, mengunggah ulang ke cPanel; konten langsung terlihat |

## 4. Keputusan Arsitektur

| Aspek | Keputusan |
|---|---|
| Jenis aplikasi | Single Page Application statis, tanpa framework |
| UI | HTML5 + Tailwind CSS v4 (dikompilasi, bukan CDN) |
| Bahasa | JavaScript ES2020, dibundel menjadi IIFE |
| Markdown | `marked` + GFM, `highlight.js`, `DOMPurify` |
| Pencarian | `Fuse.js`, indeks dibuat di browser |
| Routing | Hash router (`#/...`), tanpa rewrite server |
| Data | Fetch `.md` saat HTTP; fallback snapshot `data.js` untuk `file://` |
| Build | Node.js hanya untuk build di lokal; artefak hasil build di-commit |
| Font | Inter + JetBrains Mono, self-host `.woff2` |
| Ikon | Inline SVG (tanpa dependensi eksternal) |

## 5. Peta Informasi

```
Beranda
Modul Praktikum
  01 Aktivitas 8  — Backend REST API Autentikasi
  02 Aktivitas 9  — Setup Proyek Android & Koneksi API
  03 Aktivitas 10 — UI & Sesi Autentikasi
  04 Aktivitas 11 — Backend CRUD Laporan
  05 Aktivitas 12 — Model, Endpoint & Daftar Laporan
  06 Aktivitas 13 — Form Tambah/Ubah, Detail & Hapus
Referensi
  API Spec
  Panduan Bukti Screenshot
Lainnya
  Tentang Proyek (README)
```

## 6. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-01 | Menampilkan daftar modul dan referensi dari manifest | Wajib |
| FR-02 | Merender 9 file MD: README, 6 aktivitas, API Spec, panduan screenshot | Wajib |
| FR-03 | Navigasi sidebar, breadcrumb, TOC per halaman, prev/next modul | Wajib |
| FR-04 | Deep link ke modul dan heading; mendukung back/forward browser | Wajib |
| FR-05 | Resolusi URL relatif gambar/link berdasarkan lokasi file MD | Wajib |
| FR-06 | Highlight kode Kotlin/XML/PHP/JSON/SQL/HTTP/Apache/text | Wajib |
| FR-07 | Tombol copy kode, collapse blok >30 baris, label bahasa | Wajib |
| FR-08 | Callout otomatis dari blockquote (screenshot/peringatan/tips/info/sukses) | Wajib |
| FR-09 | Tabel responsif dan gambar dengan lightbox | Wajib |
| FR-10 | Pencarian judul, heading, dan isi dokumen | Wajib |
| FR-11 | Progress selesai per modul, tersimpan di localStorage | Wajib |
| FR-12 | Tema terang/gelap mengikuti preferensi sistem, bisa diubah | Wajib |
| FR-13 | Dashboard beranda: hero, statistik, kartu modul, lanjutkan belajar | Wajib |
| FR-14 | Tombol print/PDF untuk modul aktif | Wajib |
| FR-15 | Fallback snapshot saat `file://` atau fetch gagal | Wajib |
| FR-16 | Tombol reset progress dan copy link halaman | Disarankan |
| FR-17 | PWA installable + offline penuh | Opsional (fase 2) |
| FR-18 | Checklist pengujian interaktif dari tabel modul | Opsional (fase 2) |

## 7. Kebutuhan Non-Fungsional

| ID | Kebutuhan |
|---|---|
| NFR-01 | Muat awal < 1 MB (tanpa gambar), bundle < 500 KB gzip |
| NFR-02 | Responsif 360px–1440px+, mobile-first |
| NFR-03 | WCAG 2.1 AA: kontras, fokus, ARIA, skip link, keyboard |
| NFR-04 | Tanpa CDN; seluruh aset lokal dan dapat berjalan offline |
| NFR-05 | Hash routing tidak menghasilkan 404 saat refresh |
| NFR-06 | Aman: sanitasi HTML, tanpa `eval`, link eksternal `noopener` |
| NFR-07 | Mendukung `prefers-reduced-motion` dan `prefers-color-scheme` |
| NFR-08 | Kompatibel Chromium, Firefox, Edge, Safari modern |

## 8. Desain UI/UX

### 8.1 Layout
- **Desktop:** sidebar 300px, topbar 68px, konten maks. 860px, TOC kanan 240px.
- **Tablet:** sidebar drawer, TOC disembunyikan atau bottom sheet.
- **Mobile:** drawer + tombol "Daftar Isi", konten full-width, prev/next di bawah.
- Topbar: breadcrumb, pencarian (`Ctrl/Cmd+K`), tema, print, menu.
- Konten: lebar baca ±72ch, heading ber-anchor, progress baca di atas.

### 8.2 Palet
| Token | Light | Dark |
|---|---|---|
| Background | `#FFFBF4` | `#160607` |
| Surface | `#FFFFFF` | `#241012` |
| Primary | `#7B1E1E` | `#B23A3A` |
| Primary dark | `#4E1013` | `#26090B` |
| Accent | `#FFD700` | `#FFD86B` |
| Accent text | `#8A6200` | `#FFD86B` |
| Text | `#2A1A17` | `#F8EDE6` |
| Muted | `#6B5A54` | `#C9B8B0` |

### 8.3 Tipografi
- Judul/body: Inter (400/500/600/700/800), self-host.
- Kode: JetBrains Mono (400/600), self-host.
- Skala heading responsif, line-height body 1.75.

### 8.4 Komponen
Hero cover, kartu modul, progress ring/bar, chip meta, callout, code card, tabel, figure/lightbox, modal pencarian, toast, drawer, skeleton loading, empty/error state, footer memakai `Footer_SiLapor.svg`.

### 8.5 State
Loading, sukses, kosong (pencarian/progress), error fetch, gambar rusak, offline, 404 route.

### 8.6 Aksesibilitas & Interaksi
Skip link, fokus terlihat, navigasi keyboard penuh, focus trap modal, `aria-current`, `aria-live` untuk perubahan halaman, tombol minimal 44px, animasi halus.

## 9. Spesifikasi Renderer Markdown

1. Parse GFM: tabel, task list, line break.
2. Ekstrak H1/H2 awal sebagai judul header; H1/H2 tersebut tidak dirender ulang di body.
3. Heading H2/H3 diberi ID slug; TOC dibangun dari DOM.
4. URL relatif di-resolve terhadap lokasi file MD:
   - `../assets/...` → aset project;
   - `*.md` → route internal;
   - eksternal → tab baru + ikon.
5. Blockquote dipetakan berdasarkan emoji awal:
   - kamera → Bukti Screenshot
   - tanda seru → Peringatan
   - lampu → Tips
   - info → Informasi
   - centang → Sukses
6. Gambar: `loading="lazy"`, figure + caption alt, fallback nama file, lightbox.
7. Kode: highlight, label bahasa, copy, collapse >30 baris, scroll horizontal.
8. Tabel: wrapper scroll, header sticky, zebra.
9. Sanitasi DOMPurify: izinkan elemen konten, blokir `script`, `iframe`, `style`, event handler.
10. Hitung reading time dan jumlah bagian di runtime.
11. Error fetch: tampilkan pesan + tombol retry + petunjuk server lokal; fallback snapshot.

## 10. Model Data

`assets/module/data.js` (di-generate) mengekspos:

```js
window.SILAPOR_DATA = {
  version: 1,
  generatedAt: "ISO-8601",
  groups: [{ id, label, order }],
  docs: [{
    id, route, group, order, number,
    title, subtitle, file,
    icon, prerequisites, focus, tags,
    stripIntroHeadings
  }],
  contents: { "content/....md": "isi mentah markdown" }
};
```

Metadata kurasi disimpan di `assets/module/src/module-meta.json`; konten mentah dan validasi link dihasilkan oleh `scripts/build-module-data.mjs`.

## 11. Routing

| Route | Halaman |
|---|---|
| `#/` | Beranda |
| `#/modul/{id}` | Modul |
| `#/modul/{id}/{slug}` | Modul + scroll ke heading |
| `#/ref/{id}` | Referensi |
| `#/tentang` | Tentang proyek |
| lainnya | 404 |

Aturan: hash-only, `history.pushState`/`replaceState` untuk update tanpa reload, `document.title` per route, scroll restoration, anchor memakai `scroll-margin-top`.

## 12. Pencarian & Progress

- Pencarian: Fuse.js atas title, heading, isi; hasil dikelompokkan per dokumen, snippet konteks, navigasi keyboard, debounce 150ms.
- Progress: kunci `silapor.progress.v1` berisi `{ [docId]: { done, updatedAt } }`; progress keseluruhan = jumlah selesai / 6.
- Preferensi: `silapor.theme.v1`.
- Reset progress dengan konfirmasi.

## 13. Build & Dependensi

DevDependencies: `tailwindcss`, `@tailwindcss/cli`, `esbuild`, `marked`, `marked-highlight`, `highlight.js`, `dompurify`, `fuse.js`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`. QA: Playwright.

Script:
- `npm run build:data` — manifest + snapshot + validasi link.
- `npm run build:css` — Tailwind minify.
- `npm run build:js` — esbuild IIFE, target ES2020.
- `npm run build` — semua.
- `npm run verify` — validasi XML/SVG, link aset, data.
- `npm run serve` — server lokal untuk pengujian.

## 14. Struktur File

```
index.html
assets/module/
  app.css
  app.js
  data.js
  fonts/*.woff2
  src/ (main, router, renderer, search, ui, loader, progress, icons, styles, module-meta)
scripts/build-module-data.mjs
scripts/copy-fonts.mjs
scripts/verify.mjs
package.json
.gitignore
SPEC.md
.htaccess
```

## 15. Deployment cPanel

1. Build di lokal, commit artefak.
2. Upload isi project ke `public_html/silapor/` (tanpa `node_modules`, `.git`, sumber dev opsional).
3. Pastikan MIME `.md` = `text/plain`, `.woff2`, `.svg` benar.
4. Aktifkan HTTPS, `Options -Indexes`, cache aset, no-cache untuk `.md`.
5. Buka `https://domain.com/silapor/`.

Contoh `.htaccess`:

```apache
Options -Indexes
AddType text/plain .md
AddType font/woff2 .woff2
AddType image/svg+xml .svg

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType image/png "access plus 1 month"
  ExpiresByType image/svg+xml "access plus 1 month"
  ExpiresByType text/plain "access plus 0 seconds"
</IfModule>
```

Tidak ada Node.js, PHP, database, atau rewrite URL yang diperlukan saat runtime.

## 16. Pengujian & Kriteria Terima

**Pengujian**
- Playwright: semua route, desktop 1440×900, mobile 390×844, light/dark.
- Cek console error, gambar rusak, heading anchor, TOC, search, progress, back/forward.
- Uji `file://` (snapshot) dan HTTP subfolder `/silapor/`.
- axe-core untuk aksesibilitas; cek keyboard dan reduced motion.
- Validasi manifest, link relatif, dan aset.
- Print preview satu modul.

**Status verifikasi (2026-12-15):** `npm run verify` lulus; Playwright subfolder `/silapor/` lulus untuk 10 route (landing, 6 aktivitas, API spec, panduan screenshot, tentang) tanpa console error dan gambar lokal rusak; deep link, pencarian, progress, tema, lightbox, copy/expand kode, print, dan fallback `file://` lulus; `axe-core` 0 violation pada rute utama desktop/mobile.

**Kriteria terima**
- [x] Spesifikasi disetujui.
- [x] 9 dokumen dapat dibuka dan dinavigasi.
- [x] Tidak ada gambar/link rusak dan tidak ada console error.
- [x] Kode, tabel, callout, lightbox tampil benar.
- [x] Pencarian dan deep link berfungsi.
- [x] Progress dan tema tersimpan.
- [x] Responsif dan aksesibel (AA, axe-core bersih pada rute utama).
- [x] Berjalan di cPanel/static hosting tanpa Node.js.
- [x] Dapat dibuka via `file://` (fallback snapshot).
- [x] Build dapat diulang dan terdokumentasi.

## 17. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| `file://` tidak bisa fetch | Snapshot `data.js` + bundle IIFE |
| `.md` dianggap unduhan | `AddType text/plain .md` + no-cache |
| Path mengandung spasi saat deploy | Upload ke folder `silapor`, semua path relatif |
| Konten berubah, snapshot basi | Fetch live saat HTTP; rebuild snapshot untuk mode offline |
| Blok kode sangat panjang | Collapse + scroll + copy |
| Font gagal dimuat | `font-display: swap` + fallback sistem |
| Performa gambar besar | Lazy load + width/height + lightbox |

## 18. Tahapan Implementasi

1. Fondasi: dependency, Tailwind theme, font, build data, validasi.
2. Shell: `index.html`, sidebar/topbar/TOC, router, tema, progress.
3. Renderer: markdown, highlight, sanitasi, rebase URL, callout, kode, gambar, tabel.
4. Beranda & interaksi: hero, kartu, statistik, pencarian, toast, prev/next.
5. Polish: print, aksesibilitas, animasi, state error, favicon/meta.
6. QA & deploy: Playwright, axe, uji cPanel, `.htaccess`, dokumentasi.

## 19. Keputusan Terbuka

| Topik | Default yang diusulkan |
|---|---|
| Lokasi aplikasi | `index.html` di root project |
| Dukungan `file://` | Ya, via snapshot |
| PWA & checklist interaktif | Fase 2 (opsional) |
| Nama folder deploy | `silapor` |
| Bahasa UI | Indonesia |
