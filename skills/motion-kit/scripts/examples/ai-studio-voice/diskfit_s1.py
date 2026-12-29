# [S1] Sharp dots of the orb measured directly: centre (matched filter), colour (median of the interior), radius (area above half of the
# brightness inside the dot's Voronoi cell) and global blur (edge width). Painting: opaque discs from darkest to brightest.
# Usage: diskfit_s1.py Ra Rb x0,y0,x1,y1 out.json [RD=8] [threshold=20]
import sys, json, cv2, numpy as np
from scipy.spatial import cKDTree
Ra, Rb = int(sys.argv[1]), int(sys.argv[2]); X0, Y0, X1, Y1 = [int(v) for v in sys.argv[3].split(',')]; out = sys.argv[4]
RD = float(sys.argv[5]) if len(sys.argv) > 5 else 8; TH = float(sys.argv[6]) if len(sys.argv) > 6 else 20
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra)
kd = np.zeros((int(4 * RD) | 1,) * 2, np.float32); c0 = kd.shape[0] // 2
yy, xx = np.mgrid[:kd.shape[0], :kd.shape[0]] - c0; rr = np.hypot(xx, yy)
kd[rr <= RD * 0.8] = 1; kd /= kd.sum(); ka = ((rr > RD * 1.2) & (rr <= RD * 1.9)).astype(np.float32); ka /= ka.sum()
H, W = Y1 - Y0, X1 - X0; gy, gx = np.mgrid[0:H, 0:W]
def paint(d, sig):
    img = np.zeros((H, W, 3), np.float32)
    for x, y, r, R_, G_, B_ in sorted(d, key=lambda q: max(q[3:])):
        cv2.circle(img, (int(round((x - X0) * 8)), int(round((y - Y0) * 8))), int(round(r * 8)), (B_, G_, R_), -1, cv2.LINE_AA, shift=3)
    return cv2.GaussianBlur(img, (0, 0), sig) if sig > 0.2 else img
res = []
import os
RES = os.environ.get('RESDIR'); REF = 'work/scratch/s1/ref'
for n in range(Ra, Rb + 1):
    f = cap.read()[1].astype(np.float32)[Y0:Y1, X0:X1]; g = f.max(2)
    gs = cv2.GaussianBlur(g, (0, 0), 1.0)
    mf = cv2.filter2D(gs, -1, kd - ka); mx = cv2.dilate(mf, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(RD * 1.3) | 1,) * 2))
    ys, xs = np.nonzero((mf == mx) & (mf > TH)); P = np.c_[xs, ys].astype(np.float32)
    # subpixel: centroid of the brightness within a radius of RD/2
    tree = cKDTree(P); lab = tree.query(np.c_[gx.ravel(), gy.ravel()])[1].reshape(H, W); dist = np.hypot(gx - P[lab, 0], gy - P[lab, 1])
    d = []
    for k, (x, y) in enumerate(P):
        cell = (lab == k) & (dist < RD * 2.2)
        core = cell & (dist <= max(2.0, RD * 0.35))
        if core.sum() < 3: continue
        col = np.median(f[core], 0); pk = col.max()
        bgv = np.percentile(g[cell], 5)
        half = cell & (g > bgv + 0.5 * (pk - bgv))
        if half.sum() < 4: continue
        w_ = g[half] - bgv; cx = (gx[half] * w_).sum() / w_.sum(); cy = (gy[half] * w_).sum() / w_.sum()
        r = np.sqrt(half.sum() / np.pi)
        if r > RD * 1.25 or r < 2.5: continue
        d.append([round(float(cx + X0), 1), round(float(cy + Y0), 1), round(float(r), 2)] + [int(c) for c in col[::-1]])
    # global blur and gain: short search
    best = None
    for sg in (0.6, 1.0, 1.5, 2.2, 3.0, 4.0, 5.5):
        M = paint(d, sg); m = M.max(2) > 8
        e = np.abs(M - f)[cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0].mean()
        if best is None or e < best[0]: best = (e, sg)
    res.append({'sig': best[1], 'd': d})
    if RES:
        import os; os.makedirs(RES, exist_ok=True); full = np.zeros((1080, 1920, 3), np.float32); fr_ = cv2.imread(f'{REF}/{n:03d}.png').astype(np.float32)
        M = paint(d, best[1]); full[Y0:Y1, X0:X1] = M
        cv2.imwrite(f'{RES}/{n:03d}.png', np.clip(fr_ - full, 0, 255).astype(np.uint8))
    print(n, 'dots', len(d), 'blur', best[1], 'error %.2f' % best[0], flush=True)
    json.dump({'f0': Ra, 'box': [X0, Y0, X1, Y1], 'frames': res}, open(out, 'w'))  # partial save at every frame (resumable)
json.dump({'f0': Ra, 'box': [X0, Y0, X1, Y1], 'frames': res}, open(out, 'w'))
