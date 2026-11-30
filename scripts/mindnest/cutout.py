#!/usr/bin/env python3
"""Cut a character pose (painted on a plain white background) out to a trimmed, transparent WebP.

Usage: python scripts/mindnest/cutout.py <in.png> <out.webp> [max_side]
Needs: pip install pillow "rembg[cpu]"
"""
import sys

from PIL import Image
from rembg import new_session, remove

src, dst = sys.argv[1], sys.argv[2]
max_side = int(sys.argv[3]) if len(sys.argv) > 3 else 1000

cut = remove(Image.open(src).convert("RGBA"), session=new_session("isnet-general-use"))
box = cut.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()
if not box:
    sys.exit(f"cutout: nothing left after background removal in {src}")
cut = cut.crop(box)
if cut.width * cut.height < 0.04 * 1024 * 1024:
    sys.exit(f"cutout: subject too small in {src} ({cut.width}x{cut.height})")
scale = min(1.0, max_side / max(cut.size))
cut = cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS)
cut.save(dst, "WEBP", quality=88, method=6)
print(f"{dst} {cut.width}x{cut.height}")
