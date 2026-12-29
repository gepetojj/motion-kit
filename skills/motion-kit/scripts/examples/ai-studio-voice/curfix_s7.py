# Copy of curfit.py (S7) with a fixed scale (argv 6, default 0.444): fits only x, y and rotation. Input: {R: [x, y, ...]}.
# Usage: curfit.py initial_table.json a b out.json
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
tab0 = json.load(open(sys.argv[1])); a, b = int(sys.argv[2]), int(sys.argv[3]); SF = float(sys.argv[6]) if len(sys.argv) > 6 else 0.444
ks = sorted(int(k) for k in tab0 if tab0[k]); tab = {'f0': a, 'v': [[float(np.interp(n, ks, [tab0[str(k)][j] for k in ks])) for j in range(4)] for n in range(a, b + 1)]}
P = np.float32([[7, 8], [154, 156.5], [67.5, 159], [7, 215]])
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, a)
def model(x, y, s, r, ox, oy, shape):
    th = np.radians(r); R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    q = (P * s) @ R.T + [x - ox, y - oy]
    inner = np.zeros(shape, np.uint8); cv2.fillPoly(inner, [np.round(q * 4).astype(np.int32)], 1, shift=2)
    k = max(3, int(round(2 * T * s)) | 1); outer = cv2.dilate(inner, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    return outer, inner
T = float(sys.argv[5]) if len(sys.argv) > 5 else 13.0
out = {}; prev = None
for n in range(a, b + 1):
    f = c.read()[1]; i = n - tab['f0']
    if not (0 <= i < len(tab['v'])): continue
    x0, y0, s0, r0 = tab['v'][i]
    if prev is not None and abs(prev[0] - x0) + abs(prev[1] - y0) < 400: pass
    B, G, Rr = [f[:, :, j].astype(int) for j in range(3)]
    blue = ((B > 160) & (B - Rr > 90) & (G < 190)).astype(np.uint8)
    ox, oy = int(x0 - 120), int(y0 - 120); W_, H_ = 420, 420
    crop = np.zeros((H_, W_), np.uint8); xs, ys = max(0, ox), max(0, oy); xe, ye = min(1920, ox + W_), min(1080, oy + H_)
    if xe <= xs or ye <= ys: continue
    crop[ys - oy:ye - oy, xs - ox:xe - ox] = blue[ys:ye, xs:xe]
    if crop.sum() < 150: continue
    k_ = cv2.connectedComponentsWithStats(crop, 8); j_ = 1 + int(np.argmax(k_[2][1:, 4])); ring_o = (k_[1] == j_).astype(np.uint8)
    cs_, _ = cv2.findContours(ring_o, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); sil = np.zeros_like(crop); cv2.drawContours(sil, cs_, -1, 1, -1)
    hole = sil & (1 - cv2.dilate(ring_o, np.ones((3, 3), np.uint8)))
    def cost(p):
        outer, inner = model(p[0], p[1], SF, p[2], ox, oy, crop.shape)
        a1 = int((outer & sil).sum()) / max(1, int((outer | sil).sum())); a2 = int((inner & hole).sum()) / max(1, int((inner | hole).sum()))
        return -(a1 + a2) / 2
    best = None
    for st in ([x0, y0, r0], [x0, y0, r0 - 15], [x0, y0, r0 + 15]) + (([prev[0], prev[1], prev[2]],) if prev is not None else ()):
        res = minimize(cost, st, method='Nelder-Mead', options={'xatol': 0.2, 'fatol': 1e-4, 'initial_simplex': np.array(st, float) + np.vstack([np.zeros(3), np.diag([12, 12, 10])]), 'maxiter': 600})
        if best is None or res.fun < best.fun: best = res
    out[n] = [round(float(best.x[0]), 3), round(float(best.x[1]), 3), SF, round(float(best.x[2]), 3), round(-float(best.fun), 3)]; prev = best.x
json.dump(out, open(sys.argv[4], 'w'))
for n in sorted(out)[::4]: print(n, out[n])
