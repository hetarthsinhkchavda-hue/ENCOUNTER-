"""Make every Encounter icon from one square logo image.   Usage:  python3 make-icons.py my-logo.png
Needs Pillow (pip install pillow). Run it inside the console folder.
Boxes are fractions of the image (left, top, right, bottom). Adjust them if your logo is laid out differently.
CUT = height below which everything is painted dark (use it to hide a wordmark under the symbol)."""
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
EMBLEM = (0.21, 0.086, 0.81, 0.686)      # symbol only, for the normal app icons
MASK_CROP = (0.04, -0.058, 0.98, 0.882)  # symbol with extra room for round icon masks
CUT = 0.686
im = Image.open(sys.argv[1]).convert("RGB"); W, H = im.size
edge = [im.getpixel((x, 0)) for x in range(0, W, max(1, W // 50))] + [im.getpixel((x, H - 1)) for x in range(0, W, max(1, W // 50))]
BG = tuple(sorted(c[i] for c in edge)[len(edge) // 2] for i in range(3))
def crop(box, n, path, cut=False, **kw):
    l, t, r, b = (int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H))
    c = Image.new("RGB", (r - l, b - t), BG); c.paste(im, (-l, -t))
    if t < 0:  # stretch the top row upward instead of using a flat colour
        x0, x1 = max(l, 0), min(r, W); c.paste(im.crop((x0, 0, x1, 1)).resize((x1 - x0, -t)), (x0 - l, 0))
    if cut:
        y0 = int(CUT*H) - t; fade = max(1, int(0.016*H))
        for y in range(max(0, y0 - fade), c.size[1]):
            a = min(1.0, (y - (y0 - fade)) / fade)
            for x in range(c.size[0]):
                p = c.getpixel((x, y)); c.putpixel((x, y), tuple(int(p[i]*(1-a) + BG[i]*a) for i in range(3)))
    c.resize((n, n), Image.Resampling.LANCZOS).save(path, **kw)
crop(EMBLEM, 192, "icons/icon-192.png"); crop(EMBLEM, 512, "icons/icon-512.png")
crop(MASK_CROP, 512, "icons/icon-maskable-512.png", cut=True)
# Start-up logo: lower the near-black background to pure dark so the picture blends into the screen
LUT = [max(0, int((i - 10) * 255 / 245)) for i in range(256)]
crop((0, 0, 1, 1), 1024, "logo_tmp.png"); Image.open("logo_tmp.png").point(LUT * 3).save("logo.jpg", quality=90, optimize=True, progressive=True)
import os; os.remove("logo_tmp.png")
print("Done. Upload icons/*.png and logo.jpg. Reinstall the app to see the new icon.")
