# [S1] Bars of the waveform (pills): per frame, each bar = a pill (cx, cy, width w, height h) with its own colour and blur σ.
# Finds the peaks along the wave's line and fits each bar (Nelder-Mead on the 5 parameters, colour and affine ground by least squares),
# subtracting its neighbours (2 passes). Usage: barfit_s1.py Ra Rb cy_initial out.json [mindist=6] [threshold=25] [x0,x1]
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
from scipy.signal import find_peaks
REF = 'work/scratch/s1/ref'
Ra, Rb, cy0, out = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
MD = float(sys.argv[5]) if len(sys.argv) > 5 else 6; TH = float(sys.argv[6]) if len(sys.argv) > 6 else 25
XR = [int(v) for v in sys.argv[7].split(',')] if len(sys.argv) > 7 else [0, 1920]
def pill(X, Y, cx, cy, w, h, sg):
    w = max(w, 1.0); h = max(h, w); dx = np.abs(X - cx); dy = np.maximum(np.abs(Y - cy) - (h - w) / 2, 0)
    m = np.clip(0.5 - (np.sqrt(dx * dx + dy * dy) - w / 2), 0, 1).astype(np.float32)
    return cv2.GaussianBlur(m, (0, 0), sg) if sg > 0.3 else m
res = []
for n in range(Ra, Rb + 1):
    f = cv2.imread(f'{REF}/{n:03d}.png')[:, :, ::-1].astype(np.float32); g = f.max(2)
    band = g[int(cy0) - 40:int(cy0) + 40]; prof = band.max(0)
    base = cv2.GaussianBlur(prof.reshape(1, -1), (0, 0), 40).ravel()
    pk, pr = find_peaks(prof - np.minimum(base, prof), distance=MD, prominence=TH / 2)
    pk = [p for p in pk if XR[0] <= p < XR[1] and prof[p] > TH]
    # initial height: vertical extent above half of the peak in the column
    bars = []
    for p in pk:
        col = cv2.GaussianBlur(g[:, max(0, p - 1):p + 2].mean(1).reshape(-1, 1), (0, 0), 1).ravel()
        y0 = int(cy0); pkv = col[y0 - 300:y0 + 300].max(); bgv = np.percentile(col[y0 - 400:y0 + 400], 5)
        thr = bgv + 0.5 * (col[y0 - 6:y0 + 7].max() - bgv); a = y0; b2 = y0
        while a > y0 - 300 and col[a - 1] > thr: a -= 1
        while b2 < y0 + 300 and col[b2 + 1] > thr: b2 += 1
        h = float(b2 - a + 1); cyb = float((a + b2) / 2)
        rowp = g[int(cyb), max(0, p - 40):p + 40]; ii = np.nonzero(rowp > bgv + 0.5 * (rowp.max() - bgv))[0]
        w = float(len(ii)) if len(ii) else 6.0
        bars.append([float(p), cyb, w, max(h, w), 1.0])
    model = [None] * len(bars); cols = [np.zeros((2, 3))] * len(bars)
    def window(b):
        cx, cy, w, h, sg = b; rx = int(w / 2 + 3 * sg + 12); ry = int(h / 2 + 3 * sg + 12)
        return max(0, int(cx) - rx), min(1920, int(cx) + rx + 1), max(0, int(cy) - ry), min(1080, int(cy) + ry + 1)
    canvas = np.zeros_like(f)
    def place(i, sign):
        if model[i] is None: return
        x0, x1, y0, y1, _, M, Hl = model[i]; canvas[y0:y1, x0:x1] += sign * (M[..., None] * cols[i][0] + Hl[..., None] * cols[i][1])
    for it in range(2):
        for i, b in enumerate(bars):
            place(i, -1)
            x0, x1, y0, y1 = window([b[0], b[1], b[2] * 1.6 + 6, b[3] * 1.3 + 6, b[4] + 3])
            if x1 - x0 < 6 or y1 - y0 < 6: model[i] = None; continue
            Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
            T = (f - canvas)[y0:y1, x0:x1].reshape(-1, 3); Xf, Yf = (X - X.mean()).ravel() / 50, (Y - Y.mean()).ravel() / 50
            h0 = b[3]
            def cost(q, ret=False):
                M = pill(X, Y, *q).ravel(); Hl = pill(X, Y, q[0], q[1], q[2], q[3], q[4] * 2 + 6).ravel()
                A = np.stack([M, Hl, np.ones_like(M), Xf, Yf], 1)
                C, *_ = np.linalg.lstsq(A, T, rcond=None); e = float(((A @ C - T) ** 2).mean())
                pen = 1e3 * (max(0, q[3] - 1.4 * h0 - 20) + max(0, abs(q[1] - b[1]) - 8) + max(0, q[2] - 60) + max(0, -q[4]))
                return (e, C[:2], M) if ret else e + pen
            q0 = np.array(b); r = minimize(cost, q0, method='Nelder-Mead', options={'maxfev': 220 if it == 0 else 120, 'xatol': 0.05, 'fatol': 0.01})
            q = r.x; q[0] = min(max(q[0], -20), 1940); q[2] = max(q[2], 1); q[3] = max(q[3], q[2]); q[4] = abs(q[4]); bars[i] = list(q)
            e, c, M = cost(q, True); cols[i] = c
            Hl = pill(X, Y, q[0], q[1], q[2], q[3], q[4] * 2 + 6)
            model[i] = (x0, x1, y0, y1, None, M.reshape(X.shape), Hl); place(i, 1)
    res.append([[round(float(v), 2) for v in b] + [round(float(v), 1) for v in c[0]] + [round(float(v), 1) for v in c[1]] for b, c in zip(bars, cols)])
    print(n, len(bars), 'bars', ' '.join('%.0f:%.0fx%.0f/%.1f' % (b[0], b[2], b[3], b[4]) for b in bars[::4]), flush=True)
    json.dump({'f0': Ra, 'v': res}, open(out, 'w'))  # partial save at every frame (resumable)
json.dump({'f0': Ra, 'v': res}, open(out, 'w'))
