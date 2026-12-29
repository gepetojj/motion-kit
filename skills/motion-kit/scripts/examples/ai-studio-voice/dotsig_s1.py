# [S1] Blur of the orb's dots per frame: mean of the crops around the strongest peaks, fit of disc(ρ) ⊗ gauss(σ).
# Usage: dotsig_s1.py Ra Rb x0,y0,x1,y1 [npk]
import sys, cv2, numpy as np
from scipy.optimize import least_squares
Ra, Rb = int(sys.argv[1]), int(sys.argv[2]); X0, Y0, X1, Y1 = [int(v) for v in sys.argv[3].split(',')]; NP = int(sys.argv[4]) if len(sys.argv) > 4 else 40
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra)
R = 14; yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
def model(p):
    rho, sig, a, b = p
    yy4, xx4 = np.mgrid[-R:R + 1:0.25, -R:R + 1:0.25]
    d = (np.hypot(xx4 + 0.375, yy4 + 0.375) <= rho).astype(np.float32)
    k = cv2.resize(d, (2 * R + 1, 2 * R + 1), interpolation=cv2.INTER_AREA)
    if sig > 0.2: k = cv2.GaussianBlur(k, (0, 0), sig)
    return a * k + b
for n in range(Ra, Rb + 1):
    g = cap.read()[1].astype(np.float32)[Y0:Y1, X0:X1].max(2)
    gb = cv2.GaussianBlur(g, (0, 0), 1.5); mx = cv2.dilate(gb, np.ones((15, 15), np.uint8))
    ys, xs = np.nonzero((gb == mx) & (gb > 40)); v = gb[ys, xs]; o = np.argsort(-v)[:NP]
    P = []
    for i in o:
        x, y = xs[i], ys[i]
        if R <= x < g.shape[1] - R and R <= y < g.shape[0] - R: P.append(g[y - R:y + R + 1, x - R:x + R + 1])
    if len(P) < 5: print(n, '-'); continue
    A = np.median(np.array(P), 0)
    best = None
    for r0 in (3, 5, 7):
        for s0 in (0.8, 2, 4, 7):
            q = least_squares(lambda p: (model(p) - A).ravel(), [r0, s0, A.max() - A.min(), A.min()], bounds=([0.5, 0, 0, 0], [12, 15, 600, 255]))
            if best is None or q.cost < best.cost: best = q
    rho, sig, a, b = best.x
    print(n, 'rho %.2f sig %.2f amp %.0f bg %.0f' % (rho, sig, a, b), flush=True)
