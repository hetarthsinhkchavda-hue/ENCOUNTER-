"""Make every Encounter icon and the start-up logo from ONE logo picture.
Usage:   python3 make-icons.py my-logo.png          (run inside the console folder)
Needs:   pip install pillow numpy scipy
Works for a symbol on a WHITE or TRANSPARENT background. The symbol is placed on the deep navy app colour.
Outputs: icons/icon-192.png, icons/icon-512.png, icons/icon-maskable-512.png, logo.png"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

BG = (7, 24, 47)          # app background colour (#07182f)
src = Image.open(sys.argv[1])

def cut_out(img):
    rgb = img.convert("RGB"); a = np.asarray(rgb).astype(int)
    white = a.min(axis=2) >= 243
    lab, _ = nd.label(white)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); border = border[border > 0]
    outside = np.isin(lab, border)                      # white that touches the edge = background
    shape = Image.fromarray((~outside).astype(np.uint8) * 255, "L")
    shape = shape.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.3))   # trim the pale fringe, soften the edge
    out = rgb.convert("RGBA"); out.putalpha(shape); return out

if src.mode == "RGBA" and src.getchannel("A").getextrema()[0] < 250: em = src.convert("RGBA")
else: em = cut_out(src)
ys, xs = np.where(np.asarray(em.getchannel("A")) > 20)
em = em.crop((max(xs.min() - 12, 0), max(ys.min() - 12, 0), min(xs.max() + 13, em.size[0]), min(ys.max() + 13, em.size[1])))
w, h = em.size

def background(n):
    base = Image.new("RGB", (n, n), BG)
    g = Image.new("L", (n, n), 0); ImageDraw.Draw(g).ellipse((n*.18, n*.12, n*.82, n*.88), fill=70)
    g = g.filter(ImageFilter.GaussianBlur(n*.14))
    return Image.composite(Image.new("RGB", (n, n), (30, 120, 220)), base, g)

def icon(n, fill, path):
    b = background(n); eh = int(n * fill); ew = max(1, int(w * eh / h))
    e = em.resize((ew, eh), Image.Resampling.LANCZOS); b.paste(e, ((n - ew) // 2, (n - eh) // 2), e); b.save(path)

icon(192, 0.74, "icons/icon-192.png"); icon(512, 0.74, "icons/icon-512.png")
icon(512, 0.58, "icons/icon-maskable-512.png")          # smaller, so round masks never cut it
ratio = 720 / h; em.resize((max(1, int(w * ratio)), 720), Image.Resampling.LANCZOS).save("logo.png", optimize=True)
print("Done. Upload icons/*.png and logo.png. In games.json set \"logo\": \"logo.png\". Reinstall the app to see the new icon.")
