# Track a template (cut from the reference at a base frame) through the reference, with local scale, subpixel peak.
# Usage: reftrack.py <base> <x0,y0,x1,y1> <Ra> <Rb> <out.json> [smin,smax]  -> {f0, v: [[cx, cy, s, corr]]}
# corr < 0.8 is a bad measurement (blur, occlusion): treat those frames apart.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
base, box, Ra, Rb, out = int(sys.argv[1]), [int(v) for v in sys.argv[2].split(',')], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
cap = cv2.VideoCapture(ref())
def rd(i): cap.set(cv2.CAP_PROP_POS_FRAMES, i); return cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
edge = lambda g: cv2.magnitude(cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3))
x0, y0, x1, y1 = box; TE = edge(cv2.GaussianBlur(rd(base)[y0:y1, x0:x1], (0, 0), 1.2))
def find(R, prev, ps, wide):
    E = edge(cv2.GaussianBlur(rd(R), (0, 0), 1.2)); best = None
    for s in (np.arange(ps - 0.03, ps + 0.0301, 0.0015) if not wide else np.arange(0.5, 2.01, 0.02)):
        t = cv2.resize(TE, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR); th, tw = t.shape
        px, py = prev; m = 140 if not wide else 600
        sx0, sy0 = int(max(0, px - tw / 2 - m)), int(max(0, py - th / 2 - m)); sx1, sy1 = int(min(1920, px + tw / 2 + m)), int(min(1080, py + th / 2 + m))
        win = E[sy0:sy1, sx0:sx1]
        if win.shape[0] < th or win.shape[1] < tw: continue
        r = cv2.matchTemplate(win, t, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        # sub-pixel: parabola at the peak
        dx = dy = 0.0
        if 0 < ml[0] < r.shape[1] - 1: a, b, c = r[ml[1], ml[0] - 1], mv, r[ml[1], ml[0] + 1]; dx = 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
        if 0 < ml[1] < r.shape[0] - 1: a, b, c = r[ml[1] - 1, ml[0]], mv, r[ml[1] + 1, ml[0]]; dy = 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
        if best is None or mv > best[3]: best = (sx0 + ml[0] + dx + tw / 2, sy0 + ml[1] + dy + th / 2, s, mv)
    return best
res = {}
for seq in (range(base, Rb + 1), range(base - 1, Ra - 1, -1)):
    prev, ps = ((x0 + x1) / 2, (y0 + y1) / 2), 1.0
    for R in seq:
        b = find(R, prev, ps, False)
        if b is None or b[3] < 0.5: b2 = find(R, prev, ps, True); b = b2 if b2 and (b is None or b2[3] > b[3]) else b
        if b is None: continue
        res[R] = [round(float(v), 3) for v in b]
        if b[3] > 0.6: prev, ps = (b[0], b[1]), b[2]
ks = sorted(res); json.dump({'f0': ks[0], 'v': [res.get(k, res[ks[0]]) for k in range(ks[0], ks[-1] + 1)]}, open(out, 'w'))
for k in ks[::max(1, len(ks) // 25)]: print(k, res[k])
