# [S1] Pen x of each word of a scrolling line (words with their own motion), frame by frame, by edges.
# Usage: wordscroll_s1.py "word1|word2|..." size wght track base Ra Rb x_initials(comma separated) out.json [window=90]
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
REF = 'work/scratch/s1/ref'
words = sys.argv[1].split('|'); size, wg, tr, base = float(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
Ra, Rb = int(sys.argv[6]), int(sys.argv[7]); X = [float(v) for v in sys.argv[8].split(',')]; out = sys.argv[9]
WIN = int(sys.argv[10]) if len(sys.argv) > 10 else 90
t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18})
pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 2))); pf.set_variation_by_axes([18, wg])
ed = lambda z: cv2.magnitude(cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3))
BY = int(size * 1.15); HH = int(size * 1.5)
def tmpl(w):
    buf = hb.Buffer(); buf.add_str(w); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    Wd = int(sum(g.x_advance for g in buf.glyph_positions) * k + 20)
    im = Image.new('L', (Wd * 2, HH * 2), 0); dr = ImageDraw.Draw(im); x = 10
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions): dr.text((x * 2, BY * 2), w[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    return cv2.resize(np.array(im, np.float32), (Wd, HH), interpolation=cv2.INTER_AREA)
T = [tmpl(w) for w in words]
res = []; vel = [0.0] * len(words); prev = list(X)
for n in (range(Ra, Rb + 1) if Rb >= Ra else range(Ra, Rb - 1, -1)):
    g = cv2.cvtColor(cv2.imread(f'{REF}/{n:03d}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
    row = []
    for i, w in enumerate(words):
        pred = prev[i] + vel[i]; tw = T[i].shape[1]
        x0 = int(pred) - 10 - WIN; x1 = int(pred) - 10 + tw + WIN; y0 = int(base) - BY - 8; y1 = y0 + HH + 16
        best = (0, pred)
        if x1 > 30 and x0 < 1890:
            xa, xb = max(0, x0), min(1920, x1)
            if xb - xa > tw + 4:
                for bl in (1.0, 3.0, 7.0):
                    E = ed(cv2.GaussianBlur(g[y0:y1, xa:xb], (0, 0), bl)); Et = ed(cv2.GaussianBlur(T[i], (0, 0), bl))
                    r = cv2.matchTemplate(E, Et, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
                    if mv > best[0]:
                        dx = 0.0
                        if 0 < ml[0] < r.shape[1] - 1: a, c = r[ml[1], ml[0] - 1], r[ml[1], ml[0] + 1]; dx = 0.5 * (a - c) / (a - 2 * mv + c + 1e-9)
                        best = (mv, xa + ml[0] + dx + 10)
        mv, xx = best
        if mv < 0.45: xx = pred
        vel[i] = 0.6 * (xx - prev[i]) + 0.4 * vel[i] if n > Ra else 0.0; prev[i] = xx
        row += [round(float(xx), 2), round(float(mv), 3)]
    res.append(row); print(n, ' '.join(f'{w[:5]}:{row[2 * i]:.1f}({row[2 * i + 1]:.2f})' for i, w in enumerate(words)), flush=True)
json.dump({'f0': min(Ra, Rb), 'words': words, 'v': res if Rb >= Ra else res[::-1]}, open(out, 'w'))
