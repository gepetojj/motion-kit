# S8: per frame and per caption line, fits vertical offset dy, blur sigma and contrast a
# (ref ≈ plane-linear ground + a·blur_sigma(shifted mask)). Usage: s8_capfit.py Ra Rb [dy0 dy1] > log
import sys, json, cv2, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_textov as tv
F = 'work/marketing/motion/study/full/s8/'
LINES = ['For a moment, the house was still. Then warm', 'light spilled beneath the door. I reached for the', 'handle. From the other side, a familiar voice', 'laughed, “We’ve been waiting for you!']
SZ, TR, X0, B0, LH = 45.25, -0.023, 513.5, 718.0, 67.0
masks = [tv.render(l, B0 + LH * i, X0, SZ, 500, TR, 'google-sans')[0] for i, l in enumerate(LINES)]
Ra, Rb = int(sys.argv[1]), int(sys.argv[2])
dys = np.arange(float(sys.argv[3]) if len(sys.argv) > 3 else -2, (float(sys.argv[4]) if len(sys.argv) > 4 else 30) + 0.01, 0.5)
sig = [0, 0.6, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10, 12, 14, 17, 20]
out = {}
for R in range(Ra, Rb + 1):
    g = cv2.imread(f'{tv.S8}/ref/{R}.png').astype(np.float32).mean(2)
    res = []
    for i, m in enumerate(masks):
        y0, y1 = int(B0 + LH * i - 50), int(B0 + LH * i + 20); x0, x1 = 470, 1560
        Y0, Y1 = y0 - 40, y1 + 40
        best = None
        for s in sig:
            mb = cv2.GaussianBlur(m[Y0 - 40:Y1 + 40, x0 - 40:x1 + 40], (0, 0), s)[:, 40:-40] if s > 0 else m[Y0 - 40:Y1 + 40, x0:x1]
            pad = max(3 * s, 4)
            yy0, yy1 = int(y0 - pad), int(y1 + pad)
            G = g[yy0:yy1, x0:x1].ravel()
            yy, xx = np.mgrid[yy0:yy1, x0:x1]; P = np.stack([np.ones(G.size), (xx.ravel() - 1000) / 500, (yy.ravel() - y0) / 50], 1)
            for dy in dys:
                A = np.float32([[1, 0, 0], [0, 1, dy + (Y0 - 40 - yy0) * 0]])
                # shifting the window: rows yy0..yy1 of the frame come from yy-dy in the mask
                src = cv2.warpAffine(mb, np.float32([[1, 0, 0], [0, 1, dy]]), (mb.shape[1], mb.shape[0]))
                M = src[yy0 - (Y0 - 40):yy1 - (Y0 - 40)].ravel()
                X = np.column_stack([P, M]); c, r, *_ = np.linalg.lstsq(X, G, rcond=None)
                e = float(np.mean((X @ c - G) ** 2))
                if best is None or e < best[0]: best = (e, dy, s, float(c[3]))
        res.append([round(best[1], 1), best[2], round(best[3], 1), round(best[0], 2)])
    out[R] = res; print(R, res, flush=True)
json.dump(out, open(F + f'capfit_{Ra}_{Rb}.json', 'w'))
