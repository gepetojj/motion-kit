# [S6] Fits font/weight/size/tracking/x/baseline of a lowercase text (no capitals) by correlation in one frame.
# Usage: ownfit_s6.py frame.png "text" x0 baseline size [font] [blur]
import io, sys, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import minimize
D = 'work/marketing/motion/video/public/clone/'
fn, text, x0, base, size = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
font = sys.argv[6] if len(sys.argv) > 6 else 'google-sans'; blur = float(sys.argv[7]) if len(sys.argv) > 7 else 0.8
ref = cv2.cvtColor(cv2.imread(fn), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
import os
if os.environ.get("INV"): ref = 1 - ref
if os.environ.get("NORM"): lo, hi = [float(v) for v in os.environ["NORM"].split(",")]; ref = np.clip((ref - lo) / (hi - lo), 0, 1)
t = TTFont(D + font + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
def render(wg, size, track, x0, base, op=float(os.environ.get("OPSZ", 18)), S=2):
    face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': wg, 'opsz': op})
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf); k = size / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * S)))
    nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
    pf.set_variation_by_axes([wg if 'weight' in nm(a) else op for a in pf.get_variation_axes()])
    im = Image.new('L', (1920 * S, 1080 * S), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * S, base * S), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + track * size
    a = cv2.resize(np.array(im, np.float32) / 255, (1920, 1080), interpolation=cv2.INTER_AREA)
    return cv2.GaussianBlur(a, (0, 0), blur) if blur > 0 else a
y0, y1 = int(base - size * 0.75), int(base + size * 0.25); xa, xb = int(x0 - 60), int(x0 + size * 2.2)
R = ref[y0:y1, xa:xb]
def err(p, wg):
    s, tr, x, bs = p; a = render(wg, s, tr, x, bs)[y0:y1, xa:xb]
    return float(((a * 0.97 + R[R < 0.2].mean() if False else a) - R).__pow__(2).mean())
best = None
for wg in [float(w) for w in (sys.argv[8].split(',') if len(sys.argv) > 8 else ['400', '450', '500', '550'])]:
    r = minimize(err, [size, 0, x0, base], args=(wg,), method='Powell', options={'xtol': 0.02, 'ftol': 1e-7, 'maxiter': 3000})
    print(wg, [round(v, 3) for v in r.x], round(r.fun, 6), flush=True)
    if best is None or r.fun < best[1]: best = (wg, r.fun, r.x)
print('best', best)
