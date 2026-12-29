# Font fit in an image (mean of reference frames). [S4]
# Usage: textfit_s4.py Ra Rb "text" baseline x0 x1 font wghts smin smax step [opsz] [blur]
#  sweeps weight, size, tracking, x0±3, baseline±2. High-pass correlation. Draws only in the crop (fast).
import io, sys, numpy as np, uharfbuzz as hb, cv2
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
Ra, Rb, txt, base, xl, x1 = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
FONT, WG = sys.argv[7], [float(w) for w in sys.argv[8].split(',')]
smin, smax, sst = float(sys.argv[9]), float(sys.argv[10]), float(sys.argv[11])
OPS = float(sys.argv[12]) if len(sys.argv) > 12 else (18 if 'google' in FONT else 14)
BL = float(sys.argv[13]) if len(sys.argv) > 13 else 0
import os; TR0, TR1 = float(os.environ.get("TR0", -0.03)), float(os.environ.get("TR1", 0.02))
t = TTFont(D + FONT + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra); acc = None
for R in range(Ra, Rb + 1):
    g = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32); acc = g if acc is None else acc + g
g = acc / (Rb - Ra + 1)
size0 = (smin + smax) / 2
X0, X1 = int(xl) - 25, x1
Y0, Y1 = int(base - 0.95 * size0), int(base + 0.35 * size0)
M = 30
hp = lambda z: z - cv2.GaussianBlur(z, (0, 0), 10)
REF = hp(g[Y0 - M:Y1 + M, X0 - M:X1 + M])[M:-M, M:-M]
fonts = {}
def render(size, tr, x0, wg, bs):
    key = (size, wg)
    if key not in fonts:
        p = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 2)))
        vals = []
        for a in p.get_variation_axes():
            nm = (a['name'].decode() if isinstance(a['name'], bytes) else str(a['name'])).lower()
            vals.append(OPS if 'opt' in nm else wg)
        p.set_variation_by_axes(vals)
        face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': OPS})
        buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
        fonts[key] = (p, [(txt[gi.cluster], gp.x_advance * k, gp.x_offset * k) for gi, gp in zip(buf.glyph_infos, buf.glyph_positions)])
    p, gl = fonts[key]
    W, H = (X1 - X0 + 2 * M) * 2, (Y1 - Y0 + 2 * M) * 2
    im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im); x = x0
    for ch, adv, off in gl:
        dr.text(((x + off - X0 + M) * 2, (bs - Y0 + M) * 2), ch, font=p, fill=255, anchor='ls'); x += adv + tr * size
    a = cv2.resize(np.array(im, np.float32) / 255, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    if BL > 0: a = cv2.GaussianBlur(a, (0, 0), BL)
    return hp(a)[M:-M, M:-M]
cc = lambda a: np.corrcoef(a.ravel(), REF.ravel())[0, 1]
best = None
for wg in WG:
    for size in np.arange(smin, smax + 1e-6, sst):
        for tr in np.arange(TR0, TR1 + 1e-6, 0.005):
            for dx in (-3, -1.5, 0, 1.5, 3):
                for dy in (-2, -1, 0, 1, 2):
                    c = cc(render(size, tr, xl + dx, wg, base + dy))
                    if best is None or c > best[0]: best = (c, wg, size, tr, xl + dx, base + dy)
c, wg, size, tr, x0, bs = best
for size in np.arange(size - sst, size + sst + 1e-6, sst / 5):
    for tr2 in np.arange(tr - 0.005, tr + 0.0051, 0.001):
        for dx in np.arange(-1.5, 1.51, 0.5):
            for dy in (-0.5, 0, 0.5):
                c2 = cc(render(size, tr2, x0 + dx, wg, bs + dy))
                if c2 > best[0]: best = (c2, wg, size, tr2, x0 + dx, bs + dy)
print('corr %.4f wght %g size %.2f track %.4f x0 %.1f base %.1f' % best)
