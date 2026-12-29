# Fit size/tracking/x of a text line in a WORLD image ($WDIR/<R>.png: a frame unwarped by the camera).
# Usage: wtextfit.py <R> "<text>" <baseline> <x0> [sizes] ...
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import io, sys, numpy as np, uharfbuzz as hb, cv2
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = fonts()
R, txt, base, xl = int(sys.argv[1]), sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
t = TTFont(D + 'inter.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
FONT = sys.argv[7] if len(sys.argv) > 7 else "inter"; OPS = float(sys.argv[10]) if len(sys.argv) > 10 else (18 if "google" in FONT else 24)
t = TTFont(D + FONT + ".woff2"); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); wg = float(sys.argv[6]) if len(sys.argv) > 6 else 400; hf.set_variations({"wght": wg, "opsz": OPS})
pf = {}
def render(size, tr, x0):
    if size not in pf:
        p = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 2))); p.set_variation_by_axes([OPS, wg] if 'ptical' in str(p.get_variation_axes()[0]['name']) else [wg, OPS]); pf[size] = p
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    im = Image.new('L', (3840, 2400), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2, base * 2), txt[gi.cluster], font=pf[size], fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    return cv2.resize(np.array(im, np.float32) / 255, (1920, 1200), interpolation=cv2.INTER_AREA)
import os; g = cv2.imread(os.path.join(os.environ.get('WDIR', 'full/w'), f'{R}.png'), 0).astype(np.float32); hp = g - cv2.GaussianBlur(g, (0, 0), 8)
y0, y1 = int(base - 48), int(base + 16); x1 = int(sys.argv[5]) if len(sys.argv) > 5 else 1750
REF = hp[y0:y1, int(xl) - 20:x1]
best = None
for size in np.arange(float(sys.argv[8]) if len(sys.argv) > 8 else 48, (float(sys.argv[9]) if len(sys.argv) > 9 else 54) + 0.01, 0.5):
    for tr in np.arange(-0.03, 0.011, 0.004):
        for dx in (-4, -2, 0, 2, 4):
            a = render(size, tr, xl + dx); a = a - cv2.GaussianBlur(a, (0, 0), 8)
            c = np.corrcoef(a[y0:y1, int(xl) - 20:x1].ravel(), REF.ravel())[0, 1]
            if best is None or c > best[0]: best = (c, size, tr, xl + dx)
print('corr %.4f size %.2f track %.3f x0 %.1f' % best)
