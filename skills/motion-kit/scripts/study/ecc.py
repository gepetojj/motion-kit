# Track a region of the base frame through frames with ECC (affine -> similarity), subpixel.
# Usage: ecc.py <video> <base> <a> <b> <x0,y0,x1,y1> [exclude x0,y0,x1,y1;...]  -> {frame: [s, tx, ty, cc]}: screen_n = s*screen_base + t
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
v, base, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
x0, y0, x1, y1 = [int(x) for x in sys.argv[5].split(',')]
ex = [[int(x) for x in r.split(',')] for r in sys.argv[6].split(';')] if len(sys.argv) > 6 and sys.argv[6] else []
cap = cv2.VideoCapture(v); lo = min(a, base); cap.set(cv2.CAP_PROP_POS_FRAMES, lo); F = {}
for n in range(lo, max(b, base) + 1):
    ok, f = cap.read(); F[n] = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
mask = np.zeros(F[base].shape, np.uint8); mask[y0:y1, x0:x1] = 255
for r in ex: mask[r[1]:r[3], r[0]:r[2]] = 0
crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6)
def run(order):
    W = np.eye(2, 3, dtype=np.float32); res = {}
    for n in order:
        try:
            # simple pyramid: half resolution first
            Wh = W.copy(); Wh[:, 2] /= 2
            cc, Wh = cv2.findTransformECC(cv2.resize(F[base], None, fx=.5, fy=.5), cv2.resize(F[n], None, fx=.5, fy=.5), Wh, cv2.MOTION_AFFINE, crit, cv2.resize(mask, None, fx=.5, fy=.5), 5)
            Wh[:, 2] *= 2
            cc, W2 = cv2.findTransformECC(F[base], F[n], Wh, cv2.MOTION_AFFINE, crit, mask, 3)
            W = W2
        except cv2.error:
            cc = -1
        s = float(np.sqrt(abs(np.linalg.det(W[:, :2]))))
        res[n] = [round(s, 6), round(float(W[0, 2]), 3), round(float(W[1, 2]), 3), round(float(cc), 4)]
    return res
out = {}
out.update(run(range(base, b + 1)))
out.update(run(range(base, a - 1, -1)))
print(json.dumps({k: out[k] for k in sorted(out)}))
