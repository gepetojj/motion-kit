# Fits per frame (dy, blur, intensity) of a line of text in the reference against the rendered text. [S4]
# Usage: linefit_s4.py Ra Rb "text" font wght size track x0 base y0 y1 [dx]
import io, sys, json, numpy as np, uharfbuzz as hb, cv2
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import minimize
D = 'work/marketing/motion/video/public/clone/'
Ra, Rb, txt, FONT, wg, size, tr, x0, base, Y0, Y1 = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4], float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7]), float(sys.argv[8]), float(sys.argv[9]), int(sys.argv[10]), int(sys.argv[11])
OPS = 18 if 'google' in FONT else 14
t = TTFont(D + FONT + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
p = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 4)))
p.set_variation_by_axes([OPS if 'opt' in (a['name'].decode() if isinstance(a['name'], bytes) else str(a['name'])).lower() else wg for a in p.get_variation_axes()])
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': OPS})
buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
# glyph at high resolution (4x), canvas of the whole band 1920 x 1080
im = Image.new('L', (1920 * 4, 1080 * 4), 0); dr = ImageDraw.Draw(im); x = x0
for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
    dr.text(((x + gp.x_offset * k) * 4, base * 4), txt[gi.cluster], font=p, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
G4 = np.array(im, np.float32) / 255
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra)
X0, X1 = int(x0) - 40, int(x) + 40
def shifted(dy, s):
    M = np.float32([[0.25, 0, 0], [0, 0.25, dy]])
    g = cv2.warpAffine(G4, M, (1920, 1080), flags=cv2.INTER_AREA)
    if s > 0.2: g = cv2.GaussianBlur(g, (0, 0), s)
    return g
out = {}; prev = [0, 0.5]
for R in range(Ra, Rb + 1):
    f = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    ref = f[Y0:Y1, X0:X1]
    def loss(q):
        g = shifted(q[0], abs(q[1]))[Y0:Y1, X0:X1]
        A = np.stack([g.ravel(), np.ones(g.size)], 1); c, *_ = np.linalg.lstsq(A, ref.ravel(), rcond=None)
        return ((A @ c - ref.ravel()) ** 2).mean(), c
    best = None
    for dy0 in np.arange(-10, 160, 6):
        for s0 in (0.5, 3, 8):
            l, _ = loss([dy0, s0])
            if best is None or l < best[0]: best = (l, dy0, s0)
    r = minimize(lambda q: loss(q)[0], [best[1], best[2]], method='Nelder-Mead', options={'xatol': 0.05, 'fatol': 1e-3})
    l, c = loss(r.x)
    out[R] = [round(float(r.x[0]), 2), round(abs(float(r.x[1])), 2), round(float(c[0]), 1), round(float(c[1]), 1), round(float(np.sqrt(l)), 2)]
    print(R, out[R], flush=True)
json.dump(out, open(sys.argv[12] if len(sys.argv) > 12 else '/dev/null', 'w'))
