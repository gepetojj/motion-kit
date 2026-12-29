# [S1] "+" button (283–311): circle with affine colour (gradient), rotated white "+" sign, blur σ; quadratic ground in the window.
# Nelder-Mead on (cx, cy, r, σ, arm, thickness, angle); colours by least squares. Usage: btnfit_s1.py Ra Rb out.json [initial cx,cy,r]
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
REF = 'work/scratch/s1/ref'
Ra, Rb, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
p0 = [float(v) for v in (sys.argv[4] if len(sys.argv) > 4 else '960,540,195').split(',')]
import os
S = float(os.environ.get('SCALE', 0.5)); NOPLUS = os.environ.get('NOPLUS')
def shapes(q, X, Y):
    cx, cy, r, sg, L, t, th = q
    d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2); C = np.clip(0.5 + (r - d) * S, 0, 1).astype(np.float32)
    c, s = np.cos(th), np.sin(th); u = (X - cx) * c + (Y - cy) * s; v = -(X - cx) * s + (Y - cy) * c
    bar = lambda a, b: np.clip(0.5 + (L / 2 - np.abs(a)) * S, 0, 1) * np.clip(0.5 + (t / 2 - np.abs(b)) * S, 0, 1)
    P = np.maximum(bar(u, v), bar(v, u)).astype(np.float32) if not NOPLUS else np.zeros_like(C)
    bl = lambda m: cv2.GaussianBlur(m, (0, 0), sg * S) if sg > 0.5 else m
    U, V = ((X - cx) / max(r, 1)).astype(np.float32), ((Y - cy) / max(r, 1)).astype(np.float32)
    return [bl(C), bl(C * U), bl(C * V), bl(P)]
res = []; q = np.array(p0 + [float(os.environ.get('SIG0', 20)), 118, 14, 0.0])
for n in (range(Ra, Rb + 1) if Rb >= Ra else range(Ra, Rb - 1, -1)):
    f = cv2.resize(cv2.imread(f'{REF}/{n:03d}.png')[:, :, ::-1].astype(np.float32), None, fx=S, fy=S, interpolation=cv2.INTER_AREA)
    H, W = f.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(np.float32) / S
    def cost(qq, ret=False):
        qq = np.array(qq); qq[3] = abs(qq[3]); x0, x1 = int(max(0, (qq[0] - 2.2 * qq[2]) * S)), int(min(W, (qq[0] + 2.2 * qq[2]) * S))
        y0, y1 = int(max(0, (qq[1] - 2.2 * qq[2]) * S)), int(min(H, (qq[1] + 2.2 * qq[2]) * S))
        if x1 - x0 < 8 or y1 - y0 < 8 or qq[2] < float(os.environ.get('RMIN', 3)): return (1e9, np.zeros((4, 3))) if ret else 1e9
        Xs, Ys = X[y0:y1, x0:x1], Y[y0:y1, x0:x1]; Ms = shapes(qq, Xs, Ys)
        xn, yn = (Xs - Xs.mean()) / 300, (Ys - Ys.mean()) / 300
        bgc = [np.ones_like(xn), xn, yn, xn * yn, xn ** 2, yn ** 2]; Ab = Ms[0]
        A = np.stack([m.ravel() for m in (Ms if not NOPLUS else Ms[:3])] + [(b * (1 - Ab)).ravel() for b in bgc], 1); T = f[y0:y1, x0:x1].reshape(-1, 3)
        Cf, *_ = np.linalg.lstsq(A, T, rcond=None); e = float(((A @ Cf - T) ** 2).mean())
        return (e, (Cf[:4] if not NOPLUS else np.vstack([Cf[:3], np.zeros((1, 3))]))) if ret else e
    best = None
    for th0 in ([q[6]] if res else [0.0, np.pi / 8]):
        qs = q.copy(); qs[6] = th0
        r = minimize(cost, qs, method='Nelder-Mead', options={'maxfev': 700, 'xatol': 0.05, 'fatol': 0.05})
        if best is None or r.fun < best.fun: best = r
    q = best.x; q[3] = abs(q[3]); e, Cf = cost(q, True)
    res.append([round(float(v), 3) for v in q] + [round(float(v), 1) for v in Cf.ravel()])
    print(n, 'error %.1f' % e ** 0.5, 'c %.1f,%.1f r %.1f σ %.1f +%.0fx%.1f θ %.1f°' % (q[0], q[1], q[2], q[3], q[4], q[5], np.degrees(q[6])), 'colour', [int(v) for v in Cf[0]], 'plus', [int(v) for v in Cf[3]], flush=True)
    json.dump({'f0': (Ra if Rb >= Ra else n), 'v': res if Rb >= Ra else res[::-1]}, open(out, 'w'))  # partial save at every frame (resumable)
json.dump({'f0': (Ra if Rb >= Ra else n), 'v': res if Rb >= Ra else res[::-1]}, open(out, 'w'))
