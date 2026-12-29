# [S6] Blurred grey rings (echo of the "o", 1424–1447): up to 2 ellipses (cx, cy, rx, ry, sigma, amplitude) per frame, fitted
# to the residual (frame - wide median) at 1/4 resolution, frame by frame from the previous one.
# Usage: ringfit_s6.py a b out.json
import sys, json, cv2, numpy as np
from scipy.optimize import least_squares
SP = 'work/scratch/s6/ref/'
Q = 4; a, b = int(sys.argv[1]), int(sys.argv[2])
yy, xx = np.mgrid[0:1080 // Q, 0:1920 // Q] * Q + (Q - 1) / 2
def ring(p):
    cx, cy, rx, ry, s, A = p
    d = (np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) - 1) * np.sqrt(abs(rx * ry))
    return A * np.exp(-d ** 2 / (2 * s * s))
p1 = np.array([500, 540, 280, 280, 8, 12.0]); p2 = None; out = {}
for R in range(a, b + 1):
    g = cv2.imread(f'{SP}{R}.png', 0).astype(np.float32); g = cv2.resize(g, (1920 // Q, 1080 // Q), interpolation=cv2.INTER_AREA)
    bg = cv2.medianBlur(g.astype(np.uint8), 31).astype(np.float32); d = g - bg
    m = (np.abs(d) < 25).astype(np.float32)  # remove strong stars, icon, box edges
    m = cv2.erode(m, np.ones((3, 3)))
    if R >= 1433 and p2 is None: p2 = np.array([p1[0] + 10, p1[1], p1[2] - 90, p1[3] - 90, 8, 8.0])
    P = np.r_[p1, p2] if p2 is not None else p1
    def resid(v):
        q = v.reshape(-1, 6); mod = sum(ring(x) for x in q)
        return ((mod - d) * m).ravel()
    r = least_squares(resid, P, loss='soft_l1', f_scale=4, x_scale=[5, 5, 5, 5, 1, 1] * (len(P) // 6))
    q = r.x.reshape(-1, 6); p1 = q[0]; p2 = q[1] if len(q) > 1 else None
    out[R] = [[round(float(v), 2) for v in x] for x in q]
    print(R, out[R], round(float(np.sqrt((r.fun ** 2).mean())), 2), flush=True)
json.dump(out, open(sys.argv[3], 'w'))
