# Free fit of a line of text (size, tracking, x0, baseline) by correlation, in any image.
# Usage: linefit_s7.py image.png "text" font:weight[:opsz] size0 x0 base0 [blur] [x0,y0,x1,y1]
# font = file name in video/public/clone without .woff2. Prints corr, size, track, x0 (pen origin), base.
import io, sys, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import minimize
D = 'work/marketing/motion/video/public/clone/'
img, text, spec, s0, x00, b00 = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
bl = float(sys.argv[7]) if len(sys.argv) > 7 else 0.8
fn, wg = spec.split(':')[0], float(spec.split(':')[1]); op = float(spec.split(':')[2]) if spec.count(':') > 1 else (18 if 'google' in fn else 14)
t = TTFont(D + fn + '.woff2'); t.flavor = None; bb = io.BytesIO(); t.save(bb); data = bb.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': op})
buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf)
G = cv2.imread(img, 0).astype(np.float32) / 255
H, W = G.shape
pfc = {}
def font(size):
    k = round(size * 4) / 4
    if k not in pfc:
        p = ImageFont.truetype(io.BytesIO(data), size=int(round(k * 4)))
        nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
        try: p.set_variation_by_axes([wg if 'weight' in nm(a) else op for a in p.get_variation_axes()])
        except Exception: pass
        pfc[k] = p
    return pfc[k]
def render(size, tr, x0, base, box):
    X0, Y0, X1, Y1 = box; S = 4
    im = Image.new('L', ((X1 - X0) * S, (Y1 - Y0) * S), 0); dr = ImageDraw.Draw(im); x = x0; k = size / face.upem; pf = font(size)
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text((((x + gp.x_offset * k) - X0) * S, (base - Y0) * S), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    a = cv2.resize(np.array(im, np.float32) / 255, (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_AREA)
    return cv2.GaussianBlur(a, (0, 0), bl) if bl > 0 else a
if len(sys.argv) > 8: box = [int(v) for v in sys.argv[8].split(',')]
else: box = [max(0, int(x00 - 40)), max(0, int(b00 - 1.2 * s0)), W, min(H, int(b00 + 0.45 * s0))]
R = G[box[1]:box[3], box[0]:box[2]]
def loss(p):
    if not np.all(np.isfinite(p)): return 2.0
    a = render(p[0], p[1], p[2], p[3], box)
    c = np.corrcoef(a.ravel(), R.ravel())[0, 1]
    return 2.0 if not np.isfinite(c) else 1 - c
best = None
for tr in (-0.02, 0.0, 0.01):
    r = minimize(loss, [s0, tr, x00, b00], method='Powell', bounds=[(0.75 * s0, 1.3 * s0), (-0.08, 0.06), (x00 - 50, x00 + 50), (b00 - 40, b00 + 40)], options={'xtol': 0.01, 'ftol': 1e-6, 'maxfev': 3000})
    if best is None or r.fun < best.fun: best = r
p = best.x
a = render(p[0], p[1], p[2], p[3], box); A = np.stack([a.ravel(), np.ones(a.size)], 1); g = np.linalg.lstsq(A, R.ravel(), rcond=None)[0]
print(f'corr {1 - best.fun:.4f} size {p[0]:.2f} track {p[1]:.4f} x0 {p[2]:.2f} base {p[3]:.2f} gain {g[0]:.3f} off {g[1]:.3f}')
