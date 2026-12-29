# (copy with configurable supersampling: SS=1 for large text)
# S5: font fit (size, tracking, x, baseline) of a line in any image (e.g. an unwarped world).
# Usage: s5_textfit.py image.png "text" baseline x0 x1 wght font smin smax [opsz] [step]
#   font = inter | google-sans ; prints correlation, size, tracking (em), x0 and baseline (search ±2 px).
import io, sys, numpy as np, uharfbuzz as hb, cv2
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
img, txt, base, xl, x1, wg, FONT, smin, smax = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), sys.argv[7], float(sys.argv[8]), float(sys.argv[9])
OPS = float(sys.argv[10]) if len(sys.argv) > 10 else (18 if 'google' in FONT else 14)
step = float(sys.argv[11]) if len(sys.argv) > 11 else 0.25
t = TTFont(D + FONT + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': OPS})
g = cv2.imread(img, 0).astype(np.float32); H, W = g.shape; hp = g - cv2.GaussianBlur(g, (0, 0), 6)
pf = {}
import os; SS = int(os.environ.get("SS", "4"))
def render(size, tr, x0, bl):
    key = round(size * SS)
    if key not in pf:
        p = ImageFont.truetype(io.BytesIO(data), size=int(round(size * SS)))
        ax = [a['name'] for a in p.get_variation_axes()]
        p.set_variation_by_axes([wg if b'eight' in (n if isinstance(n, bytes) else n.encode()) else OPS for n in ax]); pf[key] = p
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    y0, y1 = int(bl - size * 1.0), int(bl + size * 0.35)
    xa = int(xl) - 20
    im = Image.new('L', ((x1 - xa) * SS, (y1 - y0) * SS), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text((((x + gp.x_offset * k) - xa) * SS, (bl - y0) * SS), txt[gi.cluster], font=pf[key], fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    a = cv2.resize(np.array(im, np.float32) / 255, (x1 - xa, y1 - y0), interpolation=cv2.INTER_AREA)
    return a - cv2.GaussianBlur(a, (0, 0), 6), (y0, y1, xa)
best = None
for size in np.arange(smin, smax + 1e-6, step):
    for tr in np.arange(-0.04, 0.0301, 0.004):
        for dx in np.arange(-3, 3.01, 1.0):
            for db in (-1.5, -0.75, 0, 0.75, 1.5):
                a, (y0, y1, xa) = render(size, tr, xl + dx, base + db)
                c = np.corrcoef(a.ravel(), hp[y0:y1, xa:x1].ravel())[0, 1]
                if best is None or c > best[0]: best = (c, size, tr, xl + dx, base + db)
c, size, tr, x0, bl = best
# fine refinement
for s2 in np.arange(size - step, size + step + 1e-6, step / 4):
    for t2 in np.arange(tr - 0.004, tr + 0.0041, 0.001):
        for dx in np.arange(-1, 1.01, 0.25):
            for db in np.arange(-0.75, 0.76, 0.25):
                a, (y0, y1, xa) = render(s2, t2, x0 + dx, bl + db)
                cc = np.corrcoef(a.ravel(), hp[y0:y1, xa:x1].ravel())[0, 1]
                if cc > best[0]: best = (cc, s2, t2, x0 + dx, bl + db)
print('corr %.4f size %.2f track %.4f x0 %.2f base %.2f' % best)
