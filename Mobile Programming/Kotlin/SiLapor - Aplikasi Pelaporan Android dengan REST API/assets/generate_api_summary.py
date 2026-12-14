#!/usr/bin/env python3
"""Generate infographic "Ringkasan API" for SiLapor README (Pillow only).

Output:
  assets/images/Ringkasan_API_SiLapor.png  (1600x900)

Usage:
  python3 assets/generate_api_summary.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images" / "Ringkasan_API_SiLapor.png"

SS = 3
W, H = 1600, 900

# ---------------------------------------------------------------- palette
MAROON = "#7B1E1E"
MAROON_D = "#5E1414"
MAROON_L = "#A63B3B"
GOLD = "#FFD700"
GOLD_D = "#B8860B"
GOLD_BG = "#FFF8E1"
GOLD_BORDER = "#E8C766"
GOLD_TEXT = "#6B4E00"
BLUE = "#1976D2"
RED = "#B3261E"
INK = "#1F1F24"
MUTED = "#66666F"
FAINT = "#9A9AA5"
BG = "#FFFFFF"
WHITE = "#FFFFFF"
LINE = "#E9E9EF"
SOFT = "#F7F7FA"

FONT_DIR = Path("/usr/share/fonts/truetype")
FONTS = {
    "regular": FONT_DIR / "ubuntu" / "Ubuntu-R.ttf",
    "medium": FONT_DIR / "ubuntu" / "Ubuntu-M.ttf",
    "bold": FONT_DIR / "ubuntu" / "Ubuntu-B.ttf",
    "mono": FONT_DIR / "dejavu" / "DejaVuSansMono.ttf",
    "mono-bold": FONT_DIR / "dejavu" / "DejaVuSansMono-Bold.ttf",
}
for _k, _p in FONTS.items():
    if not _p.exists():
        FONTS[_k] = FONT_DIR / "dejavu" / "DejaVuSans.ttf"

_CACHE = {}


def F(weight, size):
    key = (weight, round(size * SS))
    if key not in _CACHE:
        _CACHE[key] = ImageFont.truetype(str(FONTS[weight]), key[1])
    return _CACHE[key]


class C:
    def __init__(self):
        self.img = Image.new("RGBA", (W * SS, H * SS), BG)
        self.d = ImageDraw.Draw(self.img)

    def p(self, v):
        return v * SS

    def box(self, b):
        return [self.p(v) for v in b]

    def rr(self, box, r=0, fill=None, outline=None, width=1.4):
        self.d.rounded_rectangle(self.box(box), radius=self.p(r), fill=fill,
                                 outline=outline, width=max(1, round(self.p(width))))

    def text(self, xy, s, size, fill, anchor="la", weight="regular"):
        self.d.text((self.p(xy[0]), self.p(xy[1])), s, font=F(weight, size),
                    fill=fill, anchor=anchor)

    def length(self, s, size, weight="regular"):
        return self.d.textlength(s, font=F(weight, size)) / self.p(1)

    def line(self, pts, fill, width=2.0):
        self.d.line([(self.p(x), self.p(y)) for x, y in pts], fill=fill,
                    width=max(1, round(self.p(width))), joint="curve")

    def ellipse(self, box, fill=None, outline=None, width=2.0):
        self.d.ellipse(self.box(box), fill=fill, outline=outline,
                       width=max(1, round(self.p(width))))

    def arc(self, box, a0, a1, fill, width=2.0):
        self.d.arc(self.box(box), a0, a1, fill=fill,
                   width=max(1, round(self.p(width))))

    def poly(self, pts, fill):
        self.d.polygon([(self.p(x), self.p(y)) for x, y in pts], fill=fill)


def shadows(c, boxes, r=18, alpha=26, dy=8, blur=12):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for b in boxes:
        d.rounded_rectangle([b[0], b[1] + dy, b[2], b[3] + dy], radius=r,
                            fill=(24, 20, 30, alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    c.img.alpha_composite(layer.resize((W * SS, H * SS), Image.LANCZOS))


def card(c, box, r=18, fill=BG, outline=LINE):
    c.rr(box, r, fill=fill, outline=outline, width=1.4)


def pill(c, x, y, text, size=12, fg=INK, bg=SOFT, border=None, padx=12,
         h=30, mono=False, weight="medium", radius=None):
    w = c.length(text, size, "mono" if mono else weight) + 2 * padx
    c.rr((x, y, x + w, y + h), h / 2 if radius is None else radius,
         fill=bg, outline=border, width=1.2)
    c.text((x + w / 2, y + h / 2), text, size, fg, anchor="mm",
           weight="mono" if mono else weight)
    return w


def lock(c, cx, cy, size, color=GOLD_D):
    body_w, body_h = size * 0.86, size * 0.62
    c.rr((cx - body_w / 2, cy - body_h * 0.05, cx + body_w / 2,
          cy - body_h * 0.05 + body_h), size * 0.14, fill=color)
    c.arc((cx - size * 0.31, cy - size * 0.52, cx + size * 0.31,
           cy + size * 0.10), 180, 360, color, size * 0.13)


def phone(c, cx, top, w, h):
    c.rr((cx - w / 2, top, cx + w / 2, top + h), 16, fill=MAROON_D)
    c.rr((cx - w / 2 + 7, top + 10, cx + w / 2 - 7, top + h - 10), 10,
         fill=WHITE)
    c.rr((cx - w / 2 + 14, top + 22, cx + w / 2 - 14, top + 52), 4, fill=MAROON)
    c.text((cx, top + 37), "SiLapor", 10.5, WHITE, anchor="mm", weight="bold")
    for i, yy in enumerate((top + 74, top + 92, top + 110)):
        x2 = cx + w / 2 - 16 - (0 if i < 2 else 22)
        c.rr((cx - w / 2 + 16, yy, x2, yy + 7), 3.5, fill="#E4E4EA")
    c.rr((cx - 26, top + 140, cx + 26, top + 156), 8, fill=MAROON_L)
    c.text((cx, top + 148), "+ Laporan", 8, WHITE, anchor="mm", weight="medium")
    c.rr((cx - 22, top + h - 16, cx + 22, top + h - 12), 2, fill="#DADAE2")


def db_icon(c, cx, top, w, h):
    half = w / 2
    rim = h * 0.26
    c.rr((cx - half, top + rim / 2, cx + half, top + h - rim / 2), half,
         fill=MAROON_D)
    c.ellipse((cx - half, top + h - rim, cx + half, top + h), fill=MAROON_D)
    c.ellipse((cx - half, top, cx + half, top + rim), fill=MAROON_L)
    c.arc((cx - half, top + h * 0.24, cx + half, top + h * 0.24 + rim),
          0, 180, "#C05A5A", 2.2)
    c.arc((cx - half, top + h * 0.48, cx + half, top + h * 0.48 + rim),
          0, 180, "#C05A5A", 2.2)


def arrow(c, x1, x2, y):
    c.line([(x1, y), (x2 - 9, y)], "#C9A227", 2.6)
    c.poly([(x2, y), (x2 - 12, y - 7), (x2 - 12, y + 7)], "#C9A227")


def endpoint_row(c, x, right, y, method, path, desc, auth=False, mono_size=14.5):
    bg = MAROON if method == "POST" else BLUE
    cw = 54
    c.rr((x, y, x + cw, y + 24), 6, fill=bg)
    c.text((x + cw / 2, y + 12), method, 11, WHITE, anchor="mm", weight="bold")
    c.text((x + cw + 10, y + 12), path, mono_size, INK, anchor="lm",
           weight="mono")
    c.text((x + 2, y + 33), desc, 12.3, MUTED)
    if auth:
        lock(c, right - 10, y + 15, 14)


# ---------------------------------------------------------------- build
def build():
    c = C()
    PX, RIGHT = 64, W - 64

    # header
    c.text((PX, 46), "SiLapor API", 50, MAROON, weight="bold")
    c.text((PX, 116), "REST API  ·  PHP Native + MySQL  ·  Android Kotlin (Retrofit)",
           19, MUTED)
    c.line([(PX, 176), (RIGHT, 176)], LINE, 2)

    # base url chip
    label, url = "BASE URL", "http://localhost/api-android"
    lw = c.length(label, 10.5, "medium")
    uw = c.length(url, 15, "mono")
    cw = 16 + lw + 12 + uw + 16
    bx, by = RIGHT - cw, 42
    c.rr((bx, by, bx + cw, by + 42), 10, fill=BG, outline=LINE, width=1.3)
    c.text((bx + 16, by + 21), label, 10.5, FAINT, anchor="lm", weight="medium")
    c.text((bx + 16 + lw + 12, by + 21), url, 15, INK, anchor="lm", weight="mono")

    # bearer chip
    txt = "Bearer Token"
    tw = c.length(txt, 14, "medium")
    gw = 18 + 16 + 8 + tw + 18
    gx, gy = RIGHT - gw, 98
    c.rr((gx, gy, gx + gw, gy + 36), 9, fill=GOLD_BG, outline=GOLD_BORDER, width=1.3)
    lock(c, gx + 18 + 8, gy + 18, 17)
    c.text((gx + 18 + 16 + 8, gy + 18), txt, 14, GOLD_TEXT, anchor="lm",
           weight="medium")

    # panels
    PL = (64, 200, 394, 700)
    PM = (428, 200, 1172, 700)
    PR = (1206, 200, 1536, 700)
    shadows(c, [PL, PM, PR])
    for b in (PL, PM, PR):
        card(c, b)

    # arrows between panels
    arrow(c, PL[2] + 4, PM[0] - 4, 452)
    arrow(c, PM[2] + 4, PR[0] - 4, 452)
    c.text(((PL[2] + PM[0]) / 2, 430), "JSON", 9.5, FAINT, anchor="mm")
    c.text(((PM[2] + PR[0]) / 2, 430), "SQL", 9.5, FAINT, anchor="mm")

    # ---------------- left panel
    lx = PL[0] + 28
    c.text((lx, 226), "ANDROID CLIENT", 13, MAROON, weight="bold")
    cx = (PL[0] + PL[2]) / 2
    phone(c, cx, 260, 104, 172)
    c.text((cx, 452), "Aplikasi SiLapor", 18, INK, anchor="ma", weight="bold")
    c.text((cx, 478), "Kotlin + XML · Material 3", 12.3, FAINT, anchor="ma")
    items = ["Retrofit + Gson", "Kotlin Coroutines", "SharedPreferences",
             "Sesi token lokal"]
    for i, item in enumerate(items):
        y = 518 + i * 34
        c.ellipse((lx + 4, y + 4, lx + 12, y + 12), fill=MAROON)
        c.text((lx + 22, y + 8), item, 15, "#3A3A42", anchor="lm")

    # ---------------- middle panel
    mx = PM[0] + 28
    c.text((mx, 224), "REST API", 20, INK, weight="bold")
    c.text((PM[2] - 26, 234), "9 endpoint", 12.3, FAINT, anchor="rm")
    c.line([(800, 258), (800, 638)], LINE, 1.5)

    auth_x, lap_x = mx, 826
    right_auth, right_lap = 776, PM[2] - 26

    c.text((auth_x, 260), "Auth", 17, INK, weight="bold")
    n_auth = 4
    aw = 22
    c.rr((auth_x + 52, 262, auth_x + 52 + aw, 282), 10, fill="#F1E7E7")
    c.text((auth_x + 52 + aw / 2, 272), str(n_auth), 11, MAROON, anchor="mm",
           weight="bold")
    c.text((auth_x, 288), "Register & login tanpa token", 12, FAINT)

    c.text((lap_x, 260), "Laporan", 17, INK, weight="bold")
    n_lap = 5
    c.rr((lap_x + 78, 262, lap_x + 78 + 22, 282), 10, fill="#F1E7E7")
    c.text((lap_x + 78 + 11, 272), str(n_lap), 11, MAROON, anchor="mm",
           weight="bold")
    lock(c, lap_x + 7, 294, 13)
    c.text((lap_x + 20, 294), "Wajib Bearer token", 12, FAINT, anchor="lm")

    auth_rows = [
        ("POST", "/user/register.php", "Daftar akun baru", False),
        ("POST", "/user/login.php", "Login, dapat token", False),
        ("GET", "/user/profile.php", "Profil dari token", True),
        ("POST", "/user/logout.php", "Hapus token server", True),
    ]
    for i, (m, p, d, a) in enumerate(auth_rows):
        endpoint_row(c, auth_x, right_auth, 318 + i * 64, m, p, d, a)

    lap_rows = [
        ("POST", "/laporan/create.php", "Tambah laporan"),
        ("GET", "/laporan/list.php", "Daftar laporan user"),
        ("GET", "/laporan/detail.php?id=", "Detail laporan"),
        ("POST", "/laporan/update.php", "Ubah laporan"),
        ("POST", "/laporan/delete.php", "Hapus laporan"),
    ]
    for i, (m, p, d) in enumerate(lap_rows):
        endpoint_row(c, lap_x, right_lap, 318 + i * 64, m, p, d)

    c.line([(mx, 654), (PM[2] - 26, 654)], LINE, 1.5)
    c.text((mx, 672),
           "Format JSON  ·  Content-Type: application/json  ·  "
           "Respons: status, message, data", 12.2, FAINT)

    # ---------------- right panel
    rx = PR[0] + 26
    rcx = (PR[0] + PR[2]) / 2
    c.text((rx, 226), "MYSQL DATABASE", 13, MAROON, weight="bold")
    db_icon(c, rcx, 256, 96, 80)
    c.text((rcx, 358), "db_aplikasi", 13, MUTED, anchor="ma", weight="mono")

    def table_box(x, y, w, h, name, fields):
        c.rr((x, y, x + w, y + h), 10, fill=SOFT, outline=LINE, width=1.2)
        c.text((x + 16, y + 12), name, 14.5, MAROON, weight="mono-bold")
        for j, (fname, tag) in enumerate(fields):
            fy = y + 42 + j * 17
            c.text((x + 16, fy), fname, 11.5, "#3A3A42", weight="mono")
            if tag:
                c.text((x + w - 14, fy), tag, 9.5, GOLD_D, anchor="ra",
                       weight="mono-bold")

    table_box(rx, 378, PR[2] - PR[0] - 52, 140, "users", [
        ("id", "PK"), ("nama", ""), ("email", ""), ("password", ""),
        ("token", "")])
    table_box(rx, 530, PR[2] - PR[0] - 52, 140, "laporan", [
        ("id", "PK"), ("user_id", "FK"), ("judul", ""), ("isi", ""),
        ("tanggal", "")])

    # ---------------- footer
    status = [
        ("200", "OK", "#E9F6EE", "#1E7B45"),
        ("201", "Created", "#E9F6EE", "#1E7B45"),
        ("400", "Invalid", "#FFF3DE", "#966007"),
        ("401", "Unauthorized", "#FFF3DE", "#966007"),
        ("404", "Not Found", "#FFF3DE", "#966007"),
        ("500", "Error", "#FDECEA", RED),
    ]
    x = PX
    for code, label, bg, fg in status:
        txt = f"{code}  {label}"
        w = c.length(txt, 12, "medium") + 24
        c.rr((x, 724, x + w, 754), 15, fill=bg)
        c.text((x + w / 2, 739), txt, 12, fg, anchor="mm", weight="medium")
        x += w + 10

    c.text((RIGHT, 739), "9 endpoint  ·  2 grup  ·  1 Bearer token", 12.8,
           FAINT, anchor="rm")

    lock(c, PX + 8, 790, 17)
    c.text((PX + 26, 790),
           "Semua endpoint laporan memvalidasi Bearer token dan hanya "
           "mengakses data milik user pemilik token.", 14.2, MUTED, anchor="lm")
    c.text((PX + 26, 818),
           "Base URL emulator: http://10.0.2.2/api-android  ·  HTTP cleartext "
           "untuk pembelajaran lokal", 12.8, FAINT, anchor="lm")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    out = c.img.resize((W, H), Image.LANCZOS)
    out.save(OUT)
    print(f"saved {OUT.relative_to(ROOT)} ({W}x{H})")


if __name__ == "__main__":
    build()
