# Compares fonts with size from the height and tracking from the width; draws glyph by glyph (HarfBuzz positions) and measures NCC with the reference.
# Usage: fontmatch2.py ref.png x0,y0,x1,y1 "text" threshold
import sys, io, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
ref = cv2.imread(sys.argv[1], 0).astype(np.float32); x0, y0, x1, y1 = [int(v) for v in sys.argv[2].split(',')]; text = sys.argv[3]; thr = float(sys.argv[4])
crop = ref[y0:y1, x0:x1]; yy, xx = (crop > thr).nonzero(); W, H = xx.max() - xx.min() + 1, yy.max() - yy.min() + 1
R = crop[yy.min() - 3:yy.max() + 4, xx.min() - 3:xx.max() + 4]
cache = {}
def load(name):
    if name not in cache:
        t = TTFont(D + name + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); cache[name] = b.getvalue()
    return cache[name]
def draw(name, var, size, track, scale=4):
    data = load(name); face = hb.Face(hb.Blob(data)); f = hb.Font(face)
    if var: f.set_variations(var)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf); up = face.upem; k = size * scale / up
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * scale)))
    if var:
        try: pf.set_variation_by_axes([var.get({'Weight': 'wght', 'Optical size': 'opsz', 'Optical Size': 'opsz'}.get(a['name'].decode() if isinstance(a['name'], bytes) else a['name'], 'x'), a['default']) for a in pf.get_variation_axes()])
        except Exception: pass
    im = Image.new('L', (int(W * scale * 1.6 + 400), int(H * scale * 3 + 200)), 0); d = ImageDraw.Draw(im); x = 100.0
    chars = list(text)
    for i, (gi, gp) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        ch = text[gi.cluster]
        d.text((x + gp.x_offset * k, 100 + int(H * scale)), ch, font=pf, fill=255, anchor='ls')
        x += gp.x_advance * k + track * size * scale
    a = np.array(im, np.float32); ys, xs = (a > 100).nonzero(); return a, xs.min(), xs.max(), ys.min(), ys.max()
def fit(name, var):
    a, l, r, t, b = draw(name, var, 50, 0); size = 50 * H / ((b - t + 1) / 4)
    lo, hi = -0.15, 0.15
    for _ in range(18):
        mid = (lo + hi) / 2; a, l, r, t, b = draw(name, var, size, mid); w = (r - l + 1) / 4
        lo, hi = (mid, hi) if w < W else (lo, mid)
    a, l, r, t, b = draw(name, var, size, mid); C = a[t - 12:b + 13, l - 12:r + 13]
    C = cv2.resize(C, (R.shape[1], R.shape[0]), interpolation=cv2.INTER_AREA)
    return float(np.corrcoef(C.ravel(), R.ravel())[0, 1]), size, mid
for name, var in [('inter', {'wght': 400, 'opsz': 14}), ('inter', {'wght': 500, 'opsz': 14}), ('inter', {'wght': 400, 'opsz': 32}), ('google-sans', {'wght': 400, 'opsz': 17}), ('google-sans', {'wght': 500, 'opsz': 17}), ('google-sans-text', None), ('google-sans-flex', {'wght': 400, 'opsz': 18}), ('roboto', {'wght': 400})]:
    ncc, s, tr = fit(name, var); print(f'{ncc:.3f} {name} {var} size {s:.2f} track {tr*1000:.0f}/1000')
