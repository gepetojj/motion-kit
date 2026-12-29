# [S6] Fits size/tracking/x of a line by matching the word edges (columns with ink) to the reference.
# Usage: runfit_s6.py "text" "x0,x1;x0,x1;..." base wght [font]
import io, sys, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import minimize
D = 'work/marketing/motion/video/public/clone/'
text = sys.argv[1]; runs = [tuple(float(v) for v in r.split(',')) for r in sys.argv[2].split(';')]; base = float(sys.argv[3]); wg = float(sys.argv[4])
font = sys.argv[5] if len(sys.argv) > 5 else 'google-sans'; op = 18 if 'google' in font else 14
t = TTFont(D + font + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
def ink(size, tr, x0):
    face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': wg, 'opsz': op}); buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf)
    k = size / face.upem; S = 4; pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * S)))
    nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
    pf.set_variation_by_axes([wg if 'weight' in nm(a) else op for a in pf.get_variation_axes()])
    im = Image.new('L', (int((x0 + 1400) * S) // 2, int(size * 2 * S)), 0); dr = ImageDraw.Draw(im); x = 0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * S, size * 1.5 * S), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    cols = (np.array(im) > 100).any(0); xs = np.arange(len(cols)) / S + x0
    out = []; st = None
    for i, v in enumerate(cols):
        if v and st is None: st = xs[i]
        if not v and st is not None: out.append([st, xs[i - 1]]); st = None
    m = []
    for r in out:
        if m and r[0] - m[-1][1] < 9: m[-1][1] = r[1]
        else: m.append(r)
    return m
def err(p):
    m = ink(*p)
    if len(m) != len(runs): return 1e6 + abs(len(m) - len(runs))
    return sum((a[0] - r[0]) ** 2 + (a[1] - r[1]) ** 2 for a, r in zip(m, runs))
best = None
for s in np.arange(40, 45.1, 0.5):
    for tr in np.arange(-0.02, 0.041, 0.01):
        e = err([s, tr, runs[0][0]])
        if best is None or e < best[0]: best = (e, [s, tr, runs[0][0]])
r = minimize(err, best[1], method='Nelder-Mead', options={'xatol': 0.005, 'fatol': 0.01, 'initial_simplex': np.array(best[1]) + np.vstack([np.zeros(3), np.diag([0.3, 0.004, 1])])})
print('size %.3f track %.4f x(ink) %.2f rms %.2f' % (r.x[0], r.x[1], r.x[2], np.sqrt(r.fun / (2 * len(runs)))))
print(ink(*r.x))
