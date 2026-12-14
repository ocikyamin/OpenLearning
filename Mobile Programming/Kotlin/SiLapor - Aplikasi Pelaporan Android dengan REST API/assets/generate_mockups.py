#!/usr/bin/env python3
"""Generate SiLapor UI mockups (PNG) using only Pillow.

Output:
  assets/mockups/M01..M10_*.png
  assets/screenshots/A10_*, A12_*, A13_* (UI placeholders ditimpa mockup)

Usage:
  python3 assets/generate_mockups.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_MOCKUPS = ROOT / "assets" / "mockups"
OUT_SHOTS = ROOT / "assets" / "screenshots"

# ---------------------------------------------------------------- canvas
SS = 3                      # supersampling factor
SCREEN_W, SCREEN_H = 790, 1790
BEZEL, PAD = 15, 40
CANVAS_W = SCREEN_W + 2 * BEZEL + 2 * PAD
CANVAS_H = SCREEN_H + 2 * BEZEL + 2 * PAD
S = SCREEN_W / 360.0        # dp -> final px
W_DP, H_DP = 360.0, SCREEN_H / S

# ---------------------------------------------------------------- palette
MAROON = "#7B1E1E"
RED = "#D32F2F"
BLUE = "#1976D2"
T1 = "#212121"
T2 = "#424242"
T3 = "#757575"
BG = "#FFFFFF"
LIST_BG = "#F3F3F5"
BORDER = "#CFCFCF"
HAIRLINE = "#ECECEC"
WHITE = "#FFFFFF"
GOLD = "#FFD700"
BEZEL_COLOR = "#232323"

# ---------------------------------------------------------------- fonts
FONT_DIR = Path("/usr/share/fonts/truetype/ubuntu")
FONT_PATHS = {
    "regular": FONT_DIR / "Ubuntu-R.ttf",
    "medium": FONT_DIR / "Ubuntu-M.ttf",
    "bold": FONT_DIR / "Ubuntu-B.ttf",
}
for _w, _p in FONT_PATHS.items():
    if not _p.exists():
        FONT_PATHS[_w] = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")

_FONTS = {}


def F(weight, size_dp):
    key = (weight, round(size_dp * S * SS))
    if key not in _FONTS:
        _FONTS[key] = ImageFont.truetype(str(FONT_PATHS[weight]), key[1])
    return _FONTS[key]


def mix(c1, c2, t):
    a = tuple(int(c1[i:i + 2], 16) for i in (1, 3, 5))
    b = tuple(int(c2[i:i + 2], 16) for i in (1, 3, 5))
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def ramp(stops, t):
    stops = sorted(stops, key=lambda s: s[0])
    if t <= stops[0][0]:
        return stops[0][1]
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        if t <= p1:
            k = 0 if p1 == p0 else (t - p0) / (p1 - p0)
            return mix(c0, c1, k)
    return stops[-1][1]


# ---------------------------------------------------------------- canvas helper
class C:
    def __init__(self, bg=BG):
        self.img = Image.new("RGBA", (SCREEN_W * SS, SCREEN_H * SS), bg)
        self.d = ImageDraw.Draw(self.img)

    def _p(self, v):
        return v * S * SS

    def box(self, b):
        return [self._p(v) for v in b]

    def rr(self, box, r=0, fill=None, outline=None, width=1.2):
        self.d.rounded_rectangle(
            self.box(box), radius=self._p(r), fill=fill, outline=outline,
            width=max(1, round(self._p(width))),
        )

    def text(self, xy, s, size, fill, anchor="la", weight="regular"):
        self.d.text((self._p(xy[0]), self._p(xy[1])), s,
                    font=F(weight, size), fill=fill, anchor=anchor)

    def text_len(self, s, size, weight="regular"):
        return self.d.textlength(s, font=F(weight, size)) / self._p(1)

    def arc(self, box, a0, a1, fill, width):
        self.d.arc(self.box(box), a0, a1, fill=fill,
                   width=max(1, round(self._p(width))))

    def dim(self, alpha=120):
        overlay = Image.new("RGBA", self.img.size, (0, 0, 0, alpha))
        self.img = Image.alpha_composite(self.img, overlay)
        self.d = ImageDraw.Draw(self.img)

    def finish(self):
        return self.img


def wrap(c, text, size, max_w, weight="regular"):
    f = F(weight, size)
    limit = c._p(max_w)
    lines, cur = [], ""
    for word in text.split():
        cand = word if not cur else cur + " " + word
        if not cur or c.d.textlength(cand, font=f) <= limit:
            cur = cand
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def para(c, x, y, text, size, fill, max_w, max_lines=None,
         weight="regular", lh=1.38, center=False):
    lines = wrap(c, text, size, max_w, weight)
    if max_lines and len(lines) > max_lines:
        lines = lines[:max_lines]
        last = lines[-1]
        while c.text_len(last + "\u2026", size, weight) > max_w and len(last) > 1:
            last = last[:-1]
        lines[-1] = last.rstrip() + "\u2026"
    for ln in lines:
        if center:
            c.text((x + max_w / 2, y), ln, size, fill, anchor="ma", weight=weight)
        else:
            c.text((x, y), ln, size, fill, weight=weight)
        y += size * lh
    return y


def button(c, x, y, w, h, label, bg, fg=WHITE, size=14.5, radius=8):
    c.rr((x, y, x + w, y + h), radius, fill=bg)
    c.text((x + w / 2, y + h / 2), label, size, fg, anchor="mm", weight="medium")


def field(c, x, y, w, h, label, value="", size=16, multiline=False):
    c.rr((x, y, x + w, y + h), 6, fill=WHITE, outline=BORDER, width=1.2)
    lw = c.text_len(label, 11) + 12
    c.rr((x + 14, y - 8, x + 14 + lw, y + 8), 0, fill=WHITE)
    c.text((x + 20, y), label, 11, MAROON, anchor="lm", weight="medium")
    if not value:
        return
    if multiline:
        para(c, x + 16, y + 20, value, size, T1, w - 32, max_lines=4)
    else:
        c.text((x + 16, y + h / 2), value, size, T1, anchor="lm")


def card(c, x, y, w, h, r=10):
    layer = Image.new("RGBA", c.img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([c._p(x), c._p(y + 2.5), c._p(x + w), c._p(y + h + 2.5)],
                        radius=c._p(r), fill=(0, 0, 0, 30))
    layer = layer.filter(ImageFilter.GaussianBlur(c._p(5)))
    c.img.alpha_composite(layer)
    c.rr((x, y, x + w, y + h), r, fill=WHITE, outline=HAIRLINE, width=1)


def logo(c, cx, cy, size):
    half = size / 2
    c.rr((cx - half, cy - half, cx + half, cy + half), 28, fill=WHITE)
    left, top = cx - half, cy - half
    inner = left + 24
    for dy, length in ((42, 84), (62, 84), (82, 56)):
        c.rr((inner, top + dy - 3.5, inner + length, top + dy + 3.5), 3.5, fill=MAROON)
    gx, gy, gr = cx + half - 30, cy + half - 30, 20
    c.rr((gx - gr - 4, gy - gr - 4, gx + gr + 4, gy + gr + 4), gr + 4, fill=WHITE)
    c.rr((gx - gr, gy - gr, gx + gr, gy + gr), gr, fill=GOLD)
    c.d.line([c._p(gx - 9), c._p(gy), c._p(gx - 2), c._p(gy + 8),
              c._p(gx + 11), c._p(gy - 8)],
             fill=MAROON, width=round(c._p(3.6)), joint="curve")


def ring(c, cx, cy, r, thick, a0, a1, stops, steps=180):
    for i in range(steps):
        t0 = a0 + (a1 - a0) * i / steps
        t1 = a0 + (a1 - a0) * (i + 1) / steps + 0.4
        col = ramp(stops, i / (steps - 1))
        c.arc((cx - r, cy - r, cx + r, cy + r), t0, t1, col, thick)


# ---------------------------------------------------------------- screens
def screen_splash(c):
    c.rr((0, 0, W_DP, H_DP), 0, fill=MAROON)
    cx, cy = W_DP / 2, H_DP * 0.40
    c.arc((cx - 104, cy - 104, cx + 104, cy + 104), 0, 360,
          mix(MAROON, WHITE, 0.12), 9)
    ring(c, cx, cy, 104, 9, -100, 220,
         [(0.00, MAROON), (0.22, GOLD), (0.70, "#FFF2C2"), (1.00, WHITE)])
    logo(c, cx, cy, 132)
    c.text((cx, cy + 118), "SiLapor", 27, WHITE, anchor="ma", weight="bold")
    c.text((cx, cy + 154), "Aplikasi Pelaporan", 13.5, "#E9C4C4",
           anchor="ma", weight="regular")
    c.text((cx, H_DP - 48), "v1.0", 11.5, "#C89A9A", anchor="mm")


def title_block(c, text, sub=None):
    x, w = 24, W_DP - 48
    y = 34
    c.text((x, y), text, 22, T1, anchor="ma" if False else "la", weight="bold")
    if sub:
        c.text((x, y + 30), sub, 13.5, T3)
        return y + 58
    return y + 36


def screen_register(c):
    x, w = 24, W_DP - 48
    total = 34 + 24 + (56 * 3 + 12 * 2) + 20 + 48 + 18 + 22
    y = (H_DP - total) / 2
    c.text((W_DP / 2, y), "Daftar Akun Baru", 24, T1, anchor="ma", weight="bold")
    y += 34 + 24
    field(c, x, y, w, 56, "Nama Lengkap")
    y += 68
    field(c, x, y, w, 56, "Email")
    y += 68
    field(c, x, y, w, 56, "Password")
    y += 56 + 20
    button(c, x, y, w, 48, "Daftar Sekarang", MAROON)
    y += 48 + 18
    c.text((W_DP / 2, y), "Sudah punya akun? Login di sini", 13.5, BLUE,
           anchor="ma", weight="medium")


def screen_login(c):
    x, w = 24, W_DP - 48
    total = 34 + 24 + (56 * 2 + 12) + 20 + 48 + 18 + 22
    y = (H_DP - total) / 2
    c.text((W_DP / 2, y), "Silakan Login", 24, T1, anchor="ma", weight="bold")
    y += 34 + 24
    field(c, x, y, w, 56, "Email", "budi@mail.com")
    y += 68
    field(c, x, y, w, 56, "Password", "\u2022" * 8)
    y += 56 + 20
    button(c, x, y, w, 48, "Masuk", MAROON)
    y += 48 + 18
    c.text((W_DP / 2, y), "Belum punya akun? Daftar sekarang", 13.5, BLUE,
           anchor="ma", weight="medium")


def screen_home(c):
    x, w = 24, W_DP - 48
    card_h = 196
    total = 32 + 22 + 176 + 26 + 48 + 10 + 48
    y = (H_DP - total) / 2
    c.text((W_DP / 2, y), "Halaman Profil Pengguna", 21, T1, anchor="ma",
           weight="bold")
    y += 32 + 22
    card(c, x, y, w, card_h, 14)
    c.rr((x + w / 2 - 38, y + 22, x + w / 2 + 38, y + 98), 38, fill=MAROON)
    c.text((x + w / 2, y + 60), "B", 30, WHITE, anchor="mm", weight="bold")
    c.text((x + w / 2, y + 116), "Budi Santoso", 17, T1, anchor="ma",
           weight="bold")
    c.text((x + w / 2, y + 144), "budi@mail.com", 13.5, T3, anchor="ma")
    y += card_h + 26
    button(c, x, y, w, 48, "Lihat Laporan", MAROON)
    y += 48 + 10
    button(c, x, y, w, 48, "Logout", RED)


LAPORAN = [
    ("Laporan Praktikum 1", "2026-04-01",
     "Hari ini berhasil membuat API laporan menggunakan PHP dan MySQL."),
    ("Laporan Praktikum 2 - Uji CRUD", "2026-04-08",
     "Menambahkan fitur detail dan hapus laporan pada aplikasi Android."),
    ("Rapat Koordinasi Tim", "2026-04-12",
     "Membahas pembagian tugas dan jadwal pengumpulan laporan akhir."),
]


def list_header(c):
    x, w = 24, W_DP - 48
    c.text((x, 34), "Daftar Laporan Saya", 22, T1, weight="bold")
    button(c, x, 84, w, 48, "+ Tambah Laporan", MAROON)
    return 84 + 48 + 18


def screen_list(c):
    c.rr((0, 0, W_DP, H_DP), 0, fill=LIST_BG)
    y = list_header(c)
    for judul, tanggal, isi in LAPORAN:
        card(c, 24, y, W_DP - 48, 122, 10)
        c.text((40, y + 18), judul, 15.5, T1, weight="bold")
        c.text((40, y + 42), tanggal, 12.5, T3)
        para(c, 40, y + 64, isi, 13.5, T2, W_DP - 80, max_lines=2)
        y += 122 + 10


def screen_list_empty(c):
    c.rr((0, 0, W_DP, H_DP), 0, fill=LIST_BG)
    list_header(c)
    cx = W_DP / 2
    iy = 320
    c.rr((cx - 38, iy, cx + 38, iy + 92), 10, fill=None, outline="#BDBDBD",
         width=2.5)
    for dy in (20, 42, 64):
        c.rr((cx - 24, iy + dy, cx + 24 if dy != 64 else cx + 4, iy + dy + 5), 2.5,
             fill="#BDBDBD")
    c.text((cx, iy + 128), "Belum ada laporan", 16, T3, anchor="ma", weight="bold")
    para(c, 54, iy + 156, "Tekan tombol + Tambah Laporan untuk membuat laporan baru.",
         13.5, "#9E9E9E", W_DP - 108, center=True)


def screen_form(c, ubah=False):
    x, w = 24, W_DP - 48
    c.text((x, 34), "Ubah Laporan" if ubah else "Tambah Laporan", 22, T1,
           weight="bold")
    y = 100
    judul = "Laporan Praktikum 1 (Revisi)" if ubah else ""
    isi = ("Isi laporan diperbarui setelah revisi dari pembimbing."
           if ubah else "")
    tanggal = "2026-04-02" if ubah else ""
    field(c, x, y, w, 56, "Judul laporan", judul)
    y += 68
    c.rr((x, y, x + w, y + 128), 6, fill=WHITE, outline=BORDER, width=1.2)
    lw = c.text_len("Isi laporan", 11) + 12
    c.rr((x + 14, y - 8, x + 14 + lw, y + 8), 0, fill=WHITE)
    c.text((x + 20, y), "Isi laporan", 11, MAROON, anchor="lm", weight="medium")
    if isi:
        para(c, x + 16, y + 20, isi, 16, T1, w - 32, max_lines=4)
    else:
        c.text((x + 16, y + 20), "Tulis isi laporan di sini...", 15, "#9E9E9E")
    y += 140
    field(c, x, y, w, 56, "Tanggal (YYYY-MM-DD)", tanggal)
    y += 56 + 22
    button(c, x, y, w, 48, "Simpan Perubahan" if ubah else "Simpan", MAROON)
    if not ubah:
        c.text((W_DP / 2, y + 62), "Kosongkan tanggal untuk memakai hari ini",
               12, "#9E9E9E", anchor="ma")


def screen_detail(c):
    x, w = 24, W_DP - 48
    c.text((x, 34), "Detail Laporan", 22, T1, weight="bold")
    y = 96
    y = para(c, x, y, "Laporan Praktikum 1", 19.5, T1, w, max_lines=2, weight="bold")
    c.text((x, y + 4), "2026-04-01", 13.5, T3)
    y += 34
    y = para(c, x, y, "Hari ini berhasil membuat API laporan menggunakan PHP dan "
                      "MySQL. Endpoint create, list, detail, update, dan delete "
                      "sudah diuji lewat Postman dan berjalan dengan baik.",
             15.5, T2, w, max_lines=8)
    by = max(y + 26, H_DP - 200)
    button(c, x, by, w, 48, "Edit Laporan", MAROON)
    button(c, x, by + 58, w, 48, "Hapus Laporan", RED)


def screen_confirm(c):
    screen_list(c)
    c.dim(120)
    w, h = 296, 196
    x, y = (W_DP - w) / 2, (H_DP - h) / 2
    layer = Image.new("RGBA", c.img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([c._p(x), c._p(y + 6), c._p(x + w), c._p(y + h + 6)],
                        radius=c._p(16), fill=(0, 0, 0, 70))
    layer = layer.filter(ImageFilter.GaussianBlur(c._p(12)))
    c.img.alpha_composite(layer)
    c.rr((x, y, x + w, y + h), 16, fill=WHITE)
    c.text((x + 24, y + 26), "Hapus Laporan?", 17.5, T1, weight="bold")
    para(c, x + 24, y + 60, "Laporan yang dihapus tidak dapat dikembalikan.",
         14, "#616161", w - 48)
    c.rr((x + 1, y + h - 62, x + w - 1, y + h - 61), 0, fill=HAIRLINE)
    c.text((x + w - 24, y + h - 31), "Hapus", 14, RED, anchor="rm",
           weight="bold")
    c.text((x + w - 100, y + h - 31), "Batal", 14, MAROON, anchor="rm",
           weight="medium")


# ---------------------------------------------------------------- compose
def compose(screen_img):
    base = Image.new("RGBA", (CANVAS_W * SS, CANVAS_H * SS), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([PAD, PAD, PAD + SCREEN_W + 2 * BEZEL,
                          PAD + SCREEN_H + 2 * BEZEL],
                         radius=48, fill=(0, 0, 0, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(11))
    base.alpha_composite(shadow.resize((CANVAS_W * SS, CANVAS_H * SS), Image.LANCZOS))

    d = ImageDraw.Draw(base)
    d.rounded_rectangle([PAD * SS, PAD * SS,
                         (PAD + SCREEN_W + 2 * BEZEL) * SS,
                         (PAD + SCREEN_H + 2 * BEZEL) * SS],
                        radius=48 * SS, fill=BEZEL_COLOR)
    mask = Image.new("L", (SCREEN_W * SS, SCREEN_H * SS), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, SCREEN_W * SS - 1, SCREEN_H * SS - 1], radius=36 * SS, fill=255)
    base.paste(screen_img, ((PAD + BEZEL) * SS, (PAD + BEZEL) * SS), mask)
    return base.resize((CANVAS_W, CANVAS_H), Image.LANCZOS)


def render(fn):
    c = C()
    fn(c)
    return compose(c.finish())


SCREENS = {
    "M01_splash.png": screen_splash,
    "M02_register.png": screen_register,
    "M03_login.png": screen_login,
    "M04_home_profil.png": screen_home,
    "M05_daftar_laporan.png": screen_list,
    "M06_daftar_kosong.png": screen_list_empty,
    "M07_form_tambah.png": screen_form,
    "M08_form_ubah.png": lambda c: screen_form(c, ubah=True),
    "M09_detail_laporan.png": screen_detail,
    "M10_konfirmasi_hapus.png": screen_confirm,
}

SHOT_MAP = {
    "A10_01_splash_screen_silapor.png": "M01_splash.png",
    "A10_02_register_akun.png": "M02_register.png",
    "A10_03_login_berhasil.png": "M03_login.png",
    "A10_04_home_profil.png": "M04_home_profil.png",
    "A10_05_logout_kembali_login.png": "M03_login.png",
    "A12_01_home_tombol_lihat_laporan.png": "M04_home_profil.png",
    "A12_02_list_laporan.png": "M05_daftar_laporan.png",
    "A12_03_list_laporan_kosong.png": "M06_daftar_kosong.png",
    "A13_01_form_tambah_laporan.png": "M07_form_tambah.png",
    "A13_02_detail_laporan.png": "M09_detail_laporan.png",
    "A13_03_form_ubah_laporan.png": "M08_form_ubah.png",
    "A13_04_konfirmasi_hapus_laporan.png": "M10_konfirmasi_hapus.png",
    "A13_05_hasil_akhir_crud.png": "M05_daftar_laporan.png",
}


def main():
    OUT_MOCKUPS.mkdir(parents=True, exist_ok=True)
    OUT_SHOTS.mkdir(parents=True, exist_ok=True)
    for name, fn in SCREENS.items():
        img = render(fn)
        img.save(OUT_MOCKUPS / name)
        print(f"mockup   {name:32s} {img.size[0]}x{img.size[1]}")
    for shot, mock in SHOT_MAP.items():
        img = Image.open(OUT_MOCKUPS / mock)
        img.save(OUT_SHOTS / shot)
        print(f"screenshot {shot:40s} <- {mock}")


if __name__ == "__main__":
    main()
