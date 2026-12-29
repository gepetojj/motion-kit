# S8: per frame and per line, fits dy (vertical), sigma (blur) and contrast a of the caption.
# Model: ref ≈ plane(x,y) + a·blur_sigma(Σ_words weight_j(R)·mask_j shifted by dy). Words at the positions of wordpos.json.
# Weights: optional JSON file {R: [weight per word]} (karaoke), otherwise 1. Usage: s8_capfit2.py Ra Rb dy0 dy1 [weights.json] [out]
import sys, json, cv2, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_textov as tv
F = 'work/marketing/motion/study/full/s8/'
SZ, TR = 45.25, -0.023
WP = json.load(open(F + 'wordpos.json'))
Ra, Rb, d0, d1 = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
WT = json.load(open(sys.argv[5])) if len(sys.argv) > 5 and sys.argv[5] != '-' else None
OUT = sys.argv[6] if len(sys.argv) > 6 else F + f'capfit2_{Ra}_{Rb}.json'
masks = []
for w in WP:
    bl = 718 + 67 * w['line']
    m, _ = tv.render(w['t'], bl, w['x'], SZ, 500, TR, 'google-sans')
    masks.append(cv2.warpAffine(m, np.float32([[1, 0, w['dx']], [0, 1, w['dy']]]), (1920, 1080)))
sig = [0, 0.7, 1.2, 1.8, 2.5, 3.2, 4, 5, 6, 7, 8.5, 10, 12, 14, 17, 20, 24]
dys = np.arange(d0, d1 + 0.01, 0.5)
out = {}
for R in range(Ra, Rb + 1):
    g = cv2.imread(f'{tv.S8}/ref/{R}.png').astype(np.float32).mean(2)
    wts = WT[str(R)] if WT else [1.0] * len(WP)
    res = []
    for li in range(4):
        idx = [j for j, w in enumerate(WP) if w['line'] == li]
        m = sum(masks[j] * wts[j] for j in idx)
        bl = 718 + 67 * li; x0, x1 = 455, 1570
        y0, y1 = int(bl - 45 + min(0, d0)), int(bl + 15 + max(0, d1))
        pad = 40; yy0, yy1 = y0 - pad, y1 + pad
        G = g[yy0:yy1, x0:x1:2].ravel().astype(np.float64)
        yy, xx = np.mgrid[yy0:yy1, x0:x1:2]; P = np.stack([np.ones(G.size), (xx.ravel() - 1000) / 500, (yy.ravel() - bl) / 50], 1)
        PtP, PtG = P.T @ P, P.T @ G
        cache = {}
        def err(s, dy):
            if s not in cache: cache[s] = (cv2.GaussianBlur(m, (0, 0), s) if s > 0 else m)[yy0 - 40:yy1 + 40, x0:x1]
            M = cv2.warpAffine(cache[s], np.float32([[1, 0, 0], [0, 1, dy]]), (x1 - x0, yy1 - yy0 + 80))[40:-40, ::2].ravel().astype(np.float64)
            A = np.zeros((4, 4)); A[:3, :3] = PtP; pm = P.T @ M; A[:3, 3] = pm; A[3, :3] = pm; A[3, 3] = M @ M
            rhs = np.append(PtG, M @ G); c = np.linalg.solve(A + 1e-6 * np.eye(4), rhs)
            return float(G @ G - c @ rhs) / G.size, float(c[3])
        best = min(((err(s, dy)[0], dy, s) for s in sig[::2] for dy in dys[::4]))
        si = sig.index(best[2]); ss = sig[max(0, si - 2):si + 3]
        best = min(((err(s, dy)[0], dy, s) for s in ss for dy in dys if abs(dy - best[1]) <= 2.5))
        e, a = err(best[2], best[1])
        res.append([round(float(best[1]), 1), best[2], round(a, 1), round(e, 2)])
    out[R] = res; print(R, res, flush=True)
json.dump(out, open(OUT, 'w'))
