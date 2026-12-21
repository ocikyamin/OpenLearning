# AY.edu

AY.edu — portal statis multi mata kuliah. Engine/platform dipisah dari konten mata kuliah agar mudah dirawat.

## Struktur

```text
index.html                 # shell portal
platform/                  # engine UI/JS/CSS/font/build
  src/                     # source
  data/                    # hasil build (courses-index.js, courses/<id>.js)
  brand/                   # aset brand portal
courses/                   # konten per mata kuliah (1 folder = 1 matkul)
  index.json
  silapor/
    course.json
    README.md
    content/
    api-spec/
    assets/
scripts/                   # build/verify/copy-fonts
```

## Mata kuliah tersedia
- `courses/silapor/` — **SiLapor** (Mobile Programming: Kotlin + Retrofit + PHP + MySQL)

## Menambah mata kuliah baru
1. Buat folder `courses/<slug>/`.
2. Tambah `course.json` (metadata, groups, docs, hero/stats/cover) dan file Markdown/aset di folder tersebut.
3. Daftarkan course di `courses/index.json`.
4. Jalankan `npm run build`.

## Perintah

```bash
npm install
npm run build
npm run verify
npm run serve
```

`npm run serve` membuka `http://localhost:8080/`.

## Deploy cPanel (statis)

1. Jalankan `npm run build && npm run verify`.
2. Upload `index.html`, `.htaccess`, `platform/`, `courses/`, `SPEC.md`, dan `README.md` ke subfolder hosting (mis. `public_html/modul/`).
3. Tidak perlu Node.js/PHP/database di server.

Catatan: progress belajar disimpan di `localStorage` browser per mata kuliah.
