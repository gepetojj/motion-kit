# S8: dotted light of the frame = sum of atoms (smooth ellipses) with colours fitted together by non-negative least squares.
# Candidates: peaks of the residual (several passes). Usage: s8_fit.py R
import sys, cv2, numpy as np, scipy.sparse as sp
from scipy.optimize import lsq_linear
from scipy.special import erfc
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_dots as sd
def atom(mx, my, ra, rb, ang, s, H, W):
    R = int(ra + 3 * s + 2); x0, x1, y0, y1 = int(max(0, mx - R)), int(min(W, mx + R + 1)), int(max(0, my - R)), int(min(H, my + R + 1))
    if x1 <= x0 or y1 <= y0: return None
    gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx, dy = gx - mx, gy - my; ca, sa = np.cos(ang), np.sin(ang)
    u, v = dx * ca + dy * sa, -dx * sa + dy * ca
    rho = np.sqrt((u / max(ra, .3)) ** 2 + (v / max(rb, .3)) ** 2); rm = np.sqrt(ra * rb)
    p = 0.5 * erfc((rho - 1) * rm / (np.sqrt(2) * s)) / (0.5 * erfc(-rm / (np.sqrt(2) * s)))
    return gy.astype(int).ravel(), gx.astype(int).ravel(), p.ravel()
def fit(res, D, s=1.2, box=None):
    H, W, _ = res.shape
    y0, y1, x0, x1 = box if box else (0, H, 0, W)
    h, w = y1 - y0, x1 - x0
    rows, cols, vals = [], [], []
    for j, d in enumerate(D):
        r = atom(d[0], d[1], d[2], d[3], d[4], s, H, W)
        if r is None: continue
        yy, xx, p = r; ok = (yy >= y0) & (yy < y1) & (xx >= x0) & (xx < x1) & (p > 0.01)
        rows.append((yy[ok] - y0) * w + (xx[ok] - x0)); cols.append(np.full(ok.sum(), j)); vals.append(p[ok])
    rr = np.concatenate(rows); used, inv = np.unique(rr, return_inverse=True)  # only the pixels touched by some atom
    A = sp.csr_matrix((np.concatenate(vals), (inv, np.concatenate(cols))), shape=(len(used), len(D)))
    C = np.zeros((len(D), 3), np.float32); M = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        b = res[y0:y1, x0:x1, c].ravel()[used]
        r = lsq_linear(A, b, bounds=(0, np.inf), lsmr_tol='auto', max_iter=60, tol=1e-3)
        C[:, c] = r.x; mc = np.zeros(h * w, np.float32); mc[used] = A @ r.x; M[:, :, c] = mc.reshape(h, w)
    return C, M
def candidates(a, mask, bg, thr=4.0, n=3, s=1.2):
    res = np.clip(a - bg, 0, None); model = np.zeros_like(res); allD = []
    cur = res
    for k in range(n):
        D, _ = sd.vectorize_fast(cur, mask, thr if k else 5.0, np.zeros_like(cur))
        if len(D) == 0: break
        allD.append(D); model = np.maximum(model, sd.draw(D, s)) if k == 0 else model + sd.draw(D, s)
        cur = np.clip(res - model, 0, None)
    return np.concatenate(allD), res
if __name__ == '__main__':
    import time
    R = int(sys.argv[1]); a = sd.load(R); bg = sd.background(a)
    m = np.zeros(a.shape[:2], bool); m[40:680, 560:1360] = True
    t = time.time(); D, res = candidates(a, m, bg)
    C, M = fit(res, D, box=(100, 680, 640, 1280))
    r = res[100:680, 640:1280] - M
    print(R, len(D), 'ativos', int((C.sum(1) > 0.5).sum()), '%.1fs' % (time.time() - t), 'pos %.2f neg %.2f res %.2f' % (np.clip(r, 0, None).mean(), np.clip(-r, 0, None).mean(), res[100:680, 640:1280].mean()))
    cv2.imwrite(f'{sd.S8}/fit_{R}.png', np.clip(np.hstack([res[100:680, 640:1280], M])[:, :, ::-1], 0, 255).astype(np.uint8))
def full(a, mask, bg, box, s=1.4, rmax=7.5):
    D, res = candidates(a, mask, bg, s=s)
    D = D.copy(); big = D[:, 2] > rmax; D[big, 3] *= rmax / D[big, 2]; D[big, 2] = rmax
    C, M = fit(res, D, s, box)
    # refinement: peaks of what was missing become small round atoms, and everything is fitted again
    y0, y1, x0, x1 = box
    r = np.zeros_like(res); r[y0:y1, x0:x1] = np.clip(res[y0:y1, x0:x1] - M, 0, None)
    E, _ = sd.vectorize_fast(r, mask, 3.0, np.zeros_like(r))
    if len(E):
        E = E.copy(); E[:, 2] = np.minimum(E[:, 2], 3.5); E[:, 3] = np.minimum(E[:, 3], 3.5)
        D = np.concatenate([D, E]); C, M = fit(res, D, s, box)
    keep = C.max(1) > 0.6
    return D[keep], C[keep], M, res
