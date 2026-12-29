# [S1] Refines the button's "+" with a blur of its own (σp): in the ref the "+" is sharp while the ball is blurred (282–302). The circle stays
# as in btnfit_s1.py (centre, radius, σ); in a window around the centre, at scale 1, it fits arm, thickness, angle, σp and
# offset of the "+", colours by least squares. Output: table {f0, v} with [geometry(7), colours(12), σp].
# Usage: btnfit2_s1.py in.json(s1-btn) Ra Rb out.json
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
REF = 'work/scratch/s1/ref'
B = json.load(open(sys.argv[1])); Ra, Rb, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
res = {}
for n in range(Ra, Rb + 1):
    q0 = B['v'][n - B['f0']]
    if not q0: continue
    cx, cy, r, sg = q0[:4]
    f = cv2.imread(f'{REF}/{n:03d}.png')[:, :, ::-1].astype(np.float32)
    hw = int(min(170, max(60, 0.9 * r))); x0, y0 = int(cx) - hw, int(cy) - hw; P0 = 3 * sg + 4
    X0, Y0 = int(x0 - P0), int(y0 - P0); X1, Y1 = int(x0 + 2 * hw + P0), int(y0 + 2 * hw + P0)
    Y, X = np.mgrid[Y0:Y1, X0:X1].astype(np.float32) + 0.5
    d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2); Cm = np.clip(0.5 + r - d, 0, 1).astype(np.float32)
    bl = lambda m, s: cv2.GaussianBlur(m, (0, 0), s) if s > 0.3 else m
    U, V = (X - cx) / r, (Y - cy) / r
    circ = [bl(Cm, sg), bl(Cm * U, sg), bl(Cm * V, sg)]
    sl = (slice(int(P0), int(P0) + 2 * hw), slice(int(P0), int(P0) + 2 * hw))
    circ = [c[sl].ravel() for c in circ]; T = f[y0:y0 + 2 * hw, x0:x0 + 2 * hw].reshape(-1, 3)
    xs, ys = X[sl], Y[sl]; xn, yn = ((xs - xs.mean()) / 150).ravel(), ((ys - ys.mean()) / 150).ravel(); Ab = circ[0]
    bgc = [np.ones_like(xn), xn, yn, xn * yn, xn ** 2, yn ** 2]
    def plus(p):
        L, t, th, sp, dx, dy = p; c, s = np.cos(th), np.sin(th); u = (X - cx - dx) * c + (Y - cy - dy) * s; v = -(X - cx - dx) * s + (Y - cy - dy) * c
        bar = lambda a, b: np.clip(0.5 + L / 2 - np.abs(a), 0, 1) * np.clip(0.5 + t / 2 - np.abs(b), 0, 1)
        return bl(np.maximum(bar(u, v), bar(v, u)).astype(np.float32), abs(sp))[sl].ravel()
    def cost(p, ret=False):
        if p[0] < 4 or p[1] < 1 or p[1] > p[0]: return 1e9
        A = np.stack(circ + [plus(p)] + [b * (1 - Ab) for b in bgc], 1); Cf, *_ = np.linalg.lstsq(A, T, rcond=None)
        e = float(((A @ Cf - T) ** 2).mean()); return (e, Cf) if ret else e
    best = None
    for L in (40, 80, 120):
        for t in (10, 16):
            for th in np.radians(np.arange(-40, 45, 10)):
                for sp in (2, 6, 12):
                    e = cost([L, t, th, sp, 0, 0])
                    if best is None or e < best[0]: best = (e, [L, t, th, sp, 0, 0])
    rr = minimize(cost, best[1], method='Nelder-Mead', options={'maxfev': 600, 'xatol': 0.05, 'fatol': 0.01})
    p = rr.x; e, Cf = cost(p, True); e0 = cost([4.1, 1, 0, 1, 0, 0])
    q = list(q0[:7]); q[4], q[5], q[6] = float(p[0]), float(p[1]), float(p[2])
    q = [round(float(v), 3) for v in q] + [round(float(v), 1) for v in Cf[:4].ravel()] + [round(float(abs(p[3])), 2)]
    q[0] += 0; res[n] = (q, float(p[4]), float(p[5]))
    print(n, 'error %.2f (without + %.2f)' % (e ** 0.5, e0 ** 0.5), '+%.0fx%.1f θ %.1f° σp %.1f d %.1f,%.1f' % (p[0], p[1], np.degrees(p[2]), abs(p[3]), p[4], p[5]), 'colour', [int(v) for v in Cf[0]], 'plus', [int(v) for v in Cf[3]], flush=True)
    json.dump({str(k): v for k, v in res.items()}, open(out, 'w'))
