# [S6] "own" flying at the camera (1374–1425), model 2: flat text in a homography (perspective px, py) + radial
# zoom blur (copies scaled from 1-z to 1 about (zx, zy)) + gaussian blur b0 + vertical smear mb + white level wl.
# Usage: flyfit2_s6.py Ra Rb out.json [init.json]
import sys, json, cv2, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from flyfit_s6 import W0, WX0, WY0, WS, refimg, lm, SP
Q = 4; SW, SH = 1920 // Q, 1080 // Q
XE, YE = 972.5, 562.5
Wsm = cv2.GaussianBlur(W0, (0, 0), 1.0)
NP = ['s', 'cx', 'cy', 'px', 'py', 'b0', 'z', 'zx', 'zy', 'wl', 'mb']
def H(p):
    s, cx, cy, px, py = p[:5]
    A = np.array([[1, 0, -XE], [0, 1, -YE], [0, 0, 1]], float)
    P = np.array([[1, 0, 0], [0, 1, 0], [px / 1000, py / 1000, 1]], float)
    B = np.array([[s, 0, cx], [0, s, cy], [0, 0, 1]], float)
    return B @ P @ A          # world -> screen
def render(p, K=10):
    Hs = H(p); Wm = np.array([[WS, 0, -WX0 * WS], [0, WS, -WY0 * WS], [0, 0, 1]], float)  # world -> pixel of the world image
    Sq = np.diag([1 / Q, 1 / Q, 1.0]) @ np.array([[1, 0, -(Q - 1) / 2 / 1], [0, 1, -(Q - 1) / 2], [0, 0, 1]])  # screen -> quarter
    M = Wm @ np.linalg.inv(Sq @ Hs)   # quarter -> world(px)
    b0, z, zx, zy, wl, mb = p[5], p[6], p[7], p[8], p[9], p[10]
    acc = np.zeros((SH, SW), np.float32); n = K
    for k in range(n):
        lam = 1 - z * (k + 0.5) / n if n > 1 else 1.0
        # copy seen at scale lam about (zx, zy): screen' = c + lam (screen - c)
        C = np.array([[lam, 0, (1 - lam) * zx], [0, lam, (1 - lam) * zy], [0, 0, 1]])
        Mk = Wm @ np.linalg.inv(Sq @ C @ Hs)
        acc += cv2.warpPerspective(Wsm, Mk, (SW, SH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)
    a = acc / n
    if mb > 0.5: k = int(max(1, round(mb / Q))); a = cv2.blur(a, (1, 2 * k + 1))
    if b0 > 0.2: a = cv2.GaussianBlur(a, (0, 0), b0 / Q)
    return a * wl
if __name__ == '__main__':
    Ra, Rb, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    res = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
    p = np.array(res.get(str(Ra), [1, 972.5, 562.5, 0, 0, 1.0, 0.0, 700, 540, 0.96, 0]), float)
    step = 1 if Rb >= Ra else -1
    for R in range(Ra, Rb + step, step):
        g = refimg(R); bg = 0.045; mask = np.ones_like(g)
        c = cv2.imread(f'{SP}{R}.png').astype(int); bl = (c[..., 0] - c[..., 2] > 50) & (c[..., 0] > 120)
        if bl.sum() > 30:
            yy, xx = np.nonzero(bl); x0, x1, y0, y1 = np.percentile(xx, 1), np.percentile(xx, 99), np.percentile(yy, 1), np.percentile(yy, 99)
            mask[max(0, int(y0 - 70)) // Q:int(y1 + 90) // Q, max(0, int(x0 - 70)) // Q:int(x1 + 90) // Q] = 0
        free = [0, 1, 2, 3, 4, 5, 6, 9] + ([7, 8] if p[6] > 0.03 else []) + ([10] if R < 1381 else [])
        sc = np.array([0.01, 4, 4, 0.03, 0.03, 0.5, 0.01, 20, 20, 0.01, 3])
        p0 = p.copy()
        def resid(v):
            q = p0.copy(); q[free] = p0[free] + v * sc[free]
            q[5] = max(q[5], 0); q[6] = max(q[6], 0); q[10] = max(q[10], 0)
            o = bg + render(q) * (1 - bg)
            return ((o - g) * mask).ravel() * 100
        v = lm(resid, np.zeros(len(free)), iters=30)
        p[free] = p0[free] + v * sc[free]; p[5] = max(p[5], 0); p[6] = max(p[6], 0); p[10] = max(p[10], 0)
        res[str(R)] = [round(float(x), 5) for x in p]
        print(R, res[str(R)], round(float((resid(v) ** 2).mean()), 3), flush=True)
        json.dump(res, open(out, 'w'))
