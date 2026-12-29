# How many characters are typed in each frame: compares the measured ink tip (or the caret) with Inter's advances.
import io, sys, numpy as np, uharfbuzz as hb, cv2
from fontTools.ttLib import TTFont
D = 'work/marketing/motion/video/public/clone/'
t = TTFont(D + 'inter.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': 400, 'opsz': 24})
def adv(txt, size=51.03, tr=-0.014):
    if not txt: return 0.0
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(f, buf); k = size / face.upem
    return sum(p.x_advance * k + tr * size for p in buf.glyph_positions)
L1 = 'A warm, low voice with a little rasp and a dry sense of'; L2 = 'humor.'
pen = 224.0
for line, y0, y1, txt in [(1, 350, 410, L1), (2, 422, 482, L2)]:
    ends = [pen + adv(txt[:n]) for n in range(len(txt) + 1)]
    for R in range(553, 622):
        g = cv2.imread(f'full/w/{R}.png', 0); m = g[y0:y1, 200:1750] > 170; cols = np.nonzero(m.sum(0) > 0)[0]
        if not len(cols): continue
        tall = np.nonzero(m.sum(0) >= 40)[0]; caret = len(tall) > 0; x = cols.max() + 200
        # caret: sits ~2 px after the advance; ink: ends before the advance (right side of the glyph)
        n = int(np.argmin([abs(e + (2 if caret else -3) - x) for e in ends]))
        print(line, R, n, repr(txt[:n][-6:]), 'caret' if caret else '', round(x - ends[n], 1))
print('---')
from scipy.optimize import brentq
trk = brentq(lambda tr: pen + adv(L1, tr=tr) - 3 - 1426, -0.03, 0.01); print('track', round(trk, 4), 'humor end', pen + adv(L2, tr=trk) - 3)
sched = {}
for line, y0, y1, txt in [(1, 350, 410, L1), (2, 422, 482, L2)]:
    ends = np.array([pen + adv(txt[:n], tr=trk) for n in range(len(txt) + 1)]); last = 0
    for R in range(553, 622):
        g = cv2.imread(f'full/w/{R}.png', 0); m = g[y0:y1, 200:1750] > 170; cols = np.nonzero(m.sum(0) > 0)[0]
        if not len(cols): continue
        caret = (m.sum(0) >= 40).any(); x = cols.max() + 200; tgt = x - 7 if caret else x + 3
        n = max(last, int(np.argmin(np.abs(ends - tgt)))); last = n
        sched.setdefault(R, [0, 0, False]); sched[R][line - 1] = n; sched[R][2] |= bool(caret)
print({R: v for R, v in sched.items()})
