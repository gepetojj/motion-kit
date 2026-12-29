# Fits the model of the giant title per frame (half resolution): blur per band, gain of the white and of the floor colour,
# offset of the white->colour curve and an additive glow. Usage: giantfit.py R [R ...]  -> prints JSON per frame.
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
V = 'work/marketing/motion/'
tops = json.load(open('/tmp/claude-501/tops.json')); CAP = 0.716 * 384.3; R0 = 312
FLOOR = [(80, '#a93729'), (240, '#a24932'), (400, '#6e6234'), (560, '#47833a'), (720, '#2ca141'), (880, '#26a542'), (1040, '#29a945'), (1200, '#25ac3f'), (1360, '#31b442'), (1520, '#3aa331'), (1680, '#68ad2b'), (1840, '#78b123')]
WHITE = [(0, 1), (0.225, 0.95), (0.375, 0.81), (0.525, 0.62), (0.675, 0.34), (0.825, 0.13), (0.975, 0)]
BC = [0.05, 0.35, 0.65, 0.95]
S = 0.25; w, h = 480, 270
xs = (np.arange(w) + 0.5) / S
hexc = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
G = np.stack([np.interp(xs, [p for p, _ in FLOOR], [hexc(c)[k] for _, c in FLOOR]) for k in range(3)], 1)  # w x 3
cp = cv2.VideoCapture('work/reference.mp4')
def blur(a, sx, sy): return cv2.GaussianBlur(a, (0, 0), sigmaX=max(0.3, sx * S), sigmaY=max(0.3, sy * S))
def model(p, M, B, top, rows):
    sx, sy = p[0:4], p[4:8]; gw, g, d, k, sg, sgy = p[8:14]
    ys = (np.arange(h) + 0.5) / S; fr = (ys - top) / CAP
    wop = np.interp(fr - d, [a for a, _ in WHITE], [b for _, b in WHITE])[:, None, None]
    C = gw * 255 * wop + g * G[None] * (1 - wop)
    L = M[..., None] * C; A = M
    cs = top + np.array(BC) * CAP
    out = np.zeros((h, w, 3), np.float32); Ab = np.zeros((h, w), np.float32)
    for i in range(4):
        wi = np.interp(ys, [-1e4] + list(cs) + [1e4], [1 if j == i + 1 or (i == 0 and j == 0) or (i == 3 and j == 5) else 0 for j in range(6)])
        out += wi[:, None, None] * blur(L, sx[i], sy[i]); Ab += wi[:, None] * blur(A, sx[i], sy[i])
    out += (1 - Ab[..., None]) * B + k * blur(L, sg, sgy)
    return out[rows]
def fit(R, p0):
    cp.set(cv2.CAP_PROP_POS_FRAMES, R); ref = cv2.resize(cp.read()[1][:, :, ::-1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    M = cv2.resize(cv2.imread(f'{V}video/out/clone-s2/only-giant/element-{R - R0:03d}.png', cv2.IMREAD_UNCHANGED)[:, :, 3].astype(np.float32) / 255, (w, h), interpolation=cv2.INTER_AREA)
    B = cv2.resize(cv2.imread(f'{V}video/out/clone-s2/only-nomain/element-{R - R0:03d}.png')[:, :, ::-1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    top = tops[str(R)] + 1; rows = slice(max(0, int((top - 0.4 * CAP) * S)), h)
    rr = ref[rows]
    lo = np.array([0.3] * 8 + [0.6, 0.3, -0.3, 0, 4, 4]); hi = np.array([40] * 8 + [1.3, 2.5, 0.3, 1.5, 80, 120])
    f = lambda q: float(((model(np.clip(q, lo, hi), M, B, top, rows) - rr) ** 2).mean())
    r = minimize(f, p0, method='Nelder-Mead', options={'maxfev': 900, 'xatol': 0.05, 'fatol': 0.05, 'adaptive': True})
    p = np.clip(r.x, lo, hi); base = float(((B[rows] - rr) ** 2).mean())
    return p, r.fun, base
p0 = np.array([10, 13, 13, 13, 6, 13, 16, 34, 1.0, 1.0, 0.0, 0.2, 20, 30], np.float64)
for R in [int(x) for x in sys.argv[1:]]:
    p, e, base = fit(R, p0); p0 = p
    print(json.dumps({'R': R, 'rmse': round(e ** 0.5, 2), 'rmse_bg': round(base ** 0.5, 2), 'sx': p[0:4].round(2).tolist(), 'sy': p[4:8].round(2).tolist(),
                      'gw': round(p[8], 3), 'g': round(p[9], 3), 'd': round(p[10], 3), 'k': round(p[11], 3), 'sg': round(p[12], 1), 'sgy': round(p[13], 1)}), flush=True)
