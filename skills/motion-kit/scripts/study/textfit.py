# Fit font (family/weight), size, tracking and x of a line of reference text by correlation (light blur).
# Usage: textfit.py <frame> "<text>" <captop> <caph> <x_left> [fonts]   fonts = "name:wght[:opsz],..." from $MOTION_FONTS
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import io, sys, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = fonts()
R, text, top, caph, xl = int(sys.argv[1]), sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
cands = [(c.split(':')[0], int(c.split(':')[1]), int(c.split(':')[2]) if c.count(':') > 1 else None) for c in (sys.argv[6] if len(sys.argv) > 6 else 'inter:400,inter:500').split(',')]
cp = cv2.VideoCapture(ref()); cp.set(1, R); ref = cv2.cvtColor(cp.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
base = top + caph; y0, y1 = int(top - 0.45 * caph), int(base + 0.35 * caph)
cache = {}
def data(n):
    if n not in cache:
        t = TTFont(D + n + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); cache[n] = b.getvalue()
    return cache[n]
def render(n, wg, size, track, x0, txt=None, op=None):
    txt = txt or text; d = data(n); face = hb.Face(hb.Blob(d)); f = hb.Font(face); var = {'wght': wg, 'opsz': op or (18 if 'google' in n else 14)}; f.set_variations(var)
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(f, buf); k = size / face.upem
    pf = ImageFont.truetype(io.BytesIO(d), size=int(round(size * 2)))
    try:
        nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
        pf.set_variation_by_axes([var['wght'] if 'weight' in nm(a) else var['opsz'] for a in pf.get_variation_axes()])
    except Exception: pass
    im = Image.new('L', (3840, 2160), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2, base * 2), txt[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + track * size
    return cv2.resize(np.array(im, np.float32) / 255, (1920, 1080), interpolation=cv2.INTER_AREA)
def capr(n, wg, op):
    a = render(n, wg, 400, 0, 100, 'H', op); ys = (a > 0.5).any(1).nonzero()[0]; return (ys.max() - ys.min() + 1) / 400
xr = float(sys.argv[7]) if len(sys.argv) > 7 else 1920
c0, c1 = int(max(0, xl - 30)), int(min(1920, xr + 30)); RB = ref[y0:y1, c0:c1]
for n, wg, op in cands:
    size = caph / capr(n, wg, op); best = None
    for tr in np.arange(-0.07, 0.031, 0.004):
        a = render(n, wg, size, tr, xl, None, op); xs = (a > 0.5).any(0).nonzero()[0]; x0 = xl - (xs.min() - xl)  # align the ink to the measured left edge
        for dx in np.arange(-3, 3.1, 1):
            b = cv2.GaussianBlur(render(n, wg, size, tr, x0 + dx, None, op), (0, 0), 1.0)[y0:y1, c0:c1]
            c = np.corrcoef(b.ravel(), RB.ravel())[0, 1]
            if best is None or c > best[0]: best = (c, tr, x0 + dx)
    print(f'{n}:{wg}:{op} size {size:.2f} corr {best[0]:.4f} track {best[1]:.3f} x0 {best[2]:.1f}', flush=True)
