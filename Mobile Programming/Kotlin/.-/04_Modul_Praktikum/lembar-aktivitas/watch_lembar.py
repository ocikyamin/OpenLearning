#!/usr/bin/env python3
"""Pemantau sederhana untuk lembar-aktivitas.

Jika isi `generate_lembar.py` berubah (misal data LEMBAR diperbarui) atau
file `.md` praktikum pada `../Aktivitas_*.md` berubah, skrip menjalankan
`generate_lembar.py` ulang agar semua `.docx` tetap sinkron.

Tidak mengubah gaya dokumen (font, warna, tata letak), hanya regenerasi.
"""

import time
import subprocess
from pathlib import Path

SKRIP = Path(__file__).resolve().parent / "generate_lembar.py"
POLA_MD = "Aktivitas_*.md"


def berkas_md():
    return sorted(SKRIP.parent.parent.glob(POLA_MD))


def mtime(f):
    return f.stat().st_mtime if f.exists() else 0


def main():
    last = {str(p): mtime(p) for p in [SKRIP] + berkas_md()}
    print("Pemantau aktif. Perubahan pada generate_lembar.py atau Aktivitas *.md akan memicu regenerasi.")
    while True:
        try:
            time.sleep(3)
            baru = {str(p): mtime(p) for p in [SKRIP] + berkas_md()}
            if baru != last:
                print("Perubahan terdeteksi.", new=new, old=last)
                subprocess.run(["python3", str(SKRIP)], cwd=str(SKRIP.parent), check=True)
                last = baru
        except KeyboardInterrupt:
            print("Pemantau berhenti.")
            break
        except Exception as e:
            print("Kesalahan regenerasi:", e)


if __name__ == "__main__":
    main()
