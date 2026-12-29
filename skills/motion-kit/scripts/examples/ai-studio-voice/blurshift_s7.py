# Fits the offset (dx, dy), blur (sx, sy) and gain of a template (a crop of a sharp base frame) to another frame.
# Usage: blurshift_s7.py base x0,y0,x1,y1 Ra Rb [dx0,dy0]   (images in full/s7/ref/R.png). Prints R dx dy sx sy gain off rmse
import sys, cv2, numpy as np
from scipy.optimize import minimize
from scipy.ndimage import shift as nshift
base, box, Ra, Rb = int(sys.argv[1]), [int(v) for v in sys.argv[2].split(',')], int(sys.argv[3]), int(sys.argv[4])
d0 = [float(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else [0, 0]
x0, y0, x1, y1 = box; M = 120
rd = lambda R: cv2.imread(f'full/s7/ref/{R}.png', 0).astype(np.float32)
B = rd(base); T = np.zeros_like(B); T[y0:y1, x0:x1] = B[y0:y1, x0:x1]; T -= np.median(B[y0:y1, x0:x1])
T = np.clip(T, 0, None)
X0, Y0, X1, Y1 = max(0, x0 - M), max(0, y0 - M), min(1920, x1 + M), min(1080, y1 + M)
p = [d0[0], d0[1], 2, 2]
for R in (range(Ra, Rb + 1) if Ra <= Rb else range(Ra, Rb - 1, -1)):
    G = rd(R)[Y0:Y1, X0:X1]
    def model(q):
        a = nshift(T[Y0 - 0:Y1, X0:X1], (q[1], q[0]), order=1)
        return cv2.GaussianBlur(a, (0, 0), max(0.3, abs(q[2])), sigmaY=max(0.3, abs(q[3])))
    def loss(q):
        a = model(q).ravel(); A = np.stack([a, np.ones_like(a)], 1); c = np.linalg.lstsq(A, G.ravel(), rcond=None)[0]
        return ((A @ c - G.ravel()) ** 2).mean()
    best = None
    for s in ([p[2], p[3]], [8, 8], [1, 1]):
        r = minimize(loss, [p[0], p[1], s[0], s[1]], method='Powell', options={'xtol': 0.05, 'maxfev': 2000})
        if best is None or r.fun < best.fun: best = r
    p = list(best.x); a = model(p).ravel(); A = np.stack([a, np.ones_like(a)], 1); c = np.linalg.lstsq(A, G.ravel(), rcond=None)[0]
    print(R, 'dx %.1f dy %.1f sx %.2f sy %.2f gain %.3f off %.1f rmse %.2f' % (p[0], p[1], abs(p[2]), abs(p[3]), c[0], c[1], np.sqrt(best.fun)), flush=True)
