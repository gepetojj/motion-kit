# [S1] Row of overlapping opaque circles (224–227): N circles of radius r, centres from xL to xR, the right ones on top,
# colour interpolated between the ends (least squares), blur σ. Usage: rowfit_s1.py Ra Rb out.json [Nmin,Nmax]
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
REF = 'work/scratch/s1/ref'
Ra, Rb, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
NR = [int(v) for v in (sys.argv[4] if len(sys.argv) > 4 else '1,60').split(',')]
S = 0.5; Y0, Y1 = 440, 640
res = {}
for n in range(Ra, Rb + 1):
    f = cv2.resize(cv2.imread(f'{REF}/{n:03d}.png')[Y0:Y1, :, ::-1].astype(np.float32), None, fx=S, fy=S, interpolation=cv2.INTER_AREA)
    H, W = f.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X = X / S; Y = Y / S + Y0
    xn = X / 1920; yn = (Y - 540) / 100
    def model(q, N):
        xL, xR, r, cy, sg = q; top = np.full(X.shape, -1.0, np.float32); cov = np.zeros(X.shape, np.float32)
        for i in range(N):
            cx = xL + (xR - xL) * (i / max(1, N - 1)); c = np.clip(0.5 + (r - np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)) * S, 0, 1)
            u = i / max(1, N - 1); m = c > 0
            top[m] = np.where(c[m] >= 0.5, u, np.where(top[m] < 0, u, top[m])); cov = np.maximum(cov, c)
        top = np.clip(top, 0, 1)
        bl = (lambda a: cv2.GaussianBlur(a, (0, 0), sg * S)) if sg > 0.5 else (lambda a: a)
        return [bl(cov * (1 - top)), bl(cov * top), bl(cov)]
    def cost(q, N, ret=False):
        q = np.array(q); q[4] = abs(q[4]); M = model(q, N); A_ = M[2]
        bg = [np.ones_like(xn), xn, yn, xn * yn, xn ** 2, yn ** 2, xn ** 3]
        A = np.stack([M[0].ravel(), M[1].ravel()] + [(b * (1 - A_)).ravel() for b in bg], 1); T = f.reshape(-1, 3)
        C, *_ = np.linalg.lstsq(A, T, rcond=None); e = float(((A @ C - T) ** 2).mean())
        return (e, C[:2]) if ret else e
    g = f.max(2); prof = g[int((540 - Y0) * S) - 3:int((540 - Y0) * S) + 3].max(0)
    best = None; q0 = None
    for N in range(NR[0], NR[1] + 1, 3 if NR[1] - NR[0] > 10 else 1):
        if q0 is None:
            xs = np.nonzero(prof > prof.max() * 0.5)[0] / S; q0 = [xs.min() + 28, xs.max() - 28, 29.0, 537.0, 1.5]
        r = minimize(cost, q0, args=(N,), method='Nelder-Mead', options={'maxfev': 160, 'xatol': 0.1, 'fatol': 0.05})
        if best is None or r.fun < best[0]: best = (r.fun, N, r.x)
    e, N, q = best
    for N2 in range(max(1, N - 2), N + 3):
        r = minimize(cost, q, args=(N2,), method='Nelder-Mead', options={'maxfev': 300, 'xatol': 0.05, 'fatol': 0.02})
        if r.fun < e: e, N, q = r.fun, N2, r.x
    e, C = cost(q, N, True); q[4] = abs(q[4])
    res[n] = {'N': N, 'q': [round(float(v), 2) for v in q], 'cL': [round(float(v), 1) for v in C[0]], 'cR': [round(float(v), 1) for v in C[1]]}
    print(n, 'N', N, 'q', res[n]['q'], 'cores', res[n]['cL'], res[n]['cR'], 'rmse %.1f' % e ** 0.5, flush=True)
    json.dump(res, open(out, 'w'))  # partial save at every frame (resumable)
json.dump(res, open(out, 'w'))
