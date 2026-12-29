# S8: vectorises the points of light (orb and particles) of a frame: ground by morphological opening, residual, peaks,
# half-height ellipse per peak (moments in the Voronoi region), colour at the peak. Also draws the model (to validate).
import sys, cv2, numpy as np
from scipy.ndimage import maximum_filter
from scipy.spatial import cKDTree
S8 = 'work/scratch/s8'
def load(R): return cv2.imread(f'{S8}/ref/{R}.png').astype(np.float32)[:, :, ::-1]  # RGB
def background(a, k=11):
    lo = cv2.resize(a, (480, 270), interpolation=cv2.INTER_AREA)
    op = np.stack([cv2.morphologyEx(lo[:, :, c], cv2.MORPH_OPEN, np.ones((k, k))) for c in range(3)], 2)
    op = cv2.GaussianBlur(op, (0, 0), 2.5)
    return cv2.resize(op, (1920, 1080), interpolation=cv2.INTER_LINEAR)
def vectorize(a, mask=None, thr=5.0, bg=None):
    bg = background(a) if bg is None else bg
    res = np.clip(a - bg, 0, None)
    L = res @ np.array([0.3, 0.6, 0.1], np.float32)
    Ls = cv2.GaussianBlur(L, (0, 0), 1.0)
    pk = (Ls == maximum_filter(Ls, size=5)) & (Ls > thr)
    if mask is not None: pk &= mask
    ys, xs = np.nonzero(pk)
    if len(xs) == 0: return np.zeros((0, 9), np.float32), res
    P = np.stack([xs, ys], 1).astype(np.float32); tree = cKDTree(P)
    H, W = L.shape; out = []
    # region of each peak: pixels up to 20 px away, nearer to it than to another peak, above half height
    for i, (x, y) in enumerate(P.astype(int)):
        x0, x1, y0, y1 = max(0, x - 20), min(W, x + 21), max(0, y - 20), min(H, y + 21)
        gy, gx = np.mgrid[y0:y1, x0:x1]
        pts = np.stack([gx.ravel(), gy.ravel()], 1)
        _, nn = tree.query(pts)
        pv = Ls[y, x]; v = L[y0:y1, x0:x1].ravel()
        sel = (nn == i) & (v >= 0.5 * pv)
        n = sel.sum()
        if n < 1: continue
        px, py, w = gx.ravel()[sel], gy.ravel()[sel], v[sel]
        mx, my = (px * w).sum() / w.sum(), (py * w).sum() / w.sum()
        # half-height ellipse: area n and orientation by the moments (unweighted)
        cxx, cyy, cxy = ((px - mx) ** 2).mean(), ((py - my) ** 2).mean(), ((px - mx) * (py - my)).mean()
        ev, evec = np.linalg.eigh(np.array([[cxx, cxy], [cxy, cyy]]) + 1e-6)
        ratio = np.sqrt(ev[1] / ev[0]); ang = np.arctan2(evec[1, 1], evec[0, 1])
        rr = np.sqrt(n / np.pi)
        ra, rb = rr * np.sqrt(ratio), rr / np.sqrt(ratio)  # major and minor semi-axes (half height)
        c = res[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 3).max(0)
        out.append([mx, my, ra, rb, ang, c[0], c[1], c[2], pv])
    return np.array(out, np.float32), res
def draw(D, s=1.2, H=1080, W=1920):
    """Model: smooth elliptical disc (half height at the semi-axes, gaussian edge s), maximum over the dots."""
    img = np.zeros((H, W, 3), np.float32)
    from scipy.special import erfc
    for mx, my, ra, rb, ang, r, g, b, _ in D:
        R = int(ra + 3 * s + 2); x0, x1, y0, y1 = int(max(0, mx - R)), int(min(W, mx + R + 1)), int(max(0, my - R)), int(min(H, my + R + 1))
        if x1 <= x0 or y1 <= y0: continue
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dx, dy = gx - mx, gy - my; ca, sa = np.cos(ang), np.sin(ang)
        u, v = dx * ca + dy * sa, -dx * sa + dy * ca
        rho = np.sqrt((u / max(ra, .3)) ** 2 + (v / max(rb, .3)) ** 2)  # 1 = half height
        rm = np.sqrt(ra * rb)
        p = 0.5 * erfc((rho - 1) * rm / (np.sqrt(2) * s))
        p = p / (0.5 * erfc(-rm / (np.sqrt(2) * s)))  # peak = 1
        col = np.array([r, g, b], np.float32)
        img[y0:y1, x0:x1] = np.maximum(img[y0:y1, x0:x1], p[:, :, None] * col)
    return img
if __name__ == '__main__':
    R = int(sys.argv[1]); a = load(R)
    m = np.zeros(a.shape[:2], bool); m[40:680, 560:1360] = True
    D, res = vectorize(a, m)
    M = draw(D)
    box = (slice(100, 680), slice(640, 1280))
    e = np.abs(M - res)[box].mean(); print(R, 'dots', len(D), 'mean error', round(float(e), 2), 'mean residual', round(float(res[box].mean()), 2))
    out = np.vstack([np.hstack([res[box], M[box]])])
    cv2.imwrite(f'{S8}/vec_{R}.png', np.clip(out[:, :, ::-1] * 1.0, 0, 255).astype(np.uint8))
def vectorize_fast(a, mask=None, thr=5.0, bg=None):
    """Same as vectorize(), vectorised: Voronoi region of each peak by distanceTransformWithLabels."""
    bg = background(a) if bg is None else bg
    res = np.clip(a - bg, 0, None)
    L = res @ np.array([0.3, 0.6, 0.1], np.float32)
    Ls = cv2.GaussianBlur(L, (0, 0), 1.0)
    pk = (Ls == maximum_filter(Ls, size=5)) & (Ls > thr)
    if mask is not None: pk &= mask
    ys, xs = np.nonzero(pk)
    if len(xs) == 0: return np.zeros((0, 9), np.float32), res
    src = np.ones(L.shape, np.uint8); src[ys, xs] = 0
    dist, lab = cv2.distanceTransformWithLabels(src, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    # label of the peak pixel -> index of the peak
    idx = np.zeros(lab.max() + 1, np.int64); idx[lab[ys, xs]] = np.arange(len(xs))
    P = idx[lab]
    pv = Ls[ys, xs]
    sel = (L >= 0.5 * pv[P]) & (dist <= 20)
    gy, gx = np.nonzero(sel); pi = P[gy, gx]; w = L[gy, gx]; n = len(xs)
    cnt = np.bincount(pi, minlength=n).astype(np.float64); sw = np.bincount(pi, w, n)
    mx = np.bincount(pi, w * gx, n) / np.maximum(sw, 1e-9); my = np.bincount(pi, w * gy, n) / np.maximum(sw, 1e-9)
    ux = np.bincount(pi, gx, n) / np.maximum(cnt, 1); uy = np.bincount(pi, gy, n) / np.maximum(cnt, 1)
    dx, dy = gx - ux[pi], gy - uy[pi]
    cxx = np.bincount(pi, dx * dx, n) / np.maximum(cnt, 1); cyy = np.bincount(pi, dy * dy, n) / np.maximum(cnt, 1); cxy = np.bincount(pi, dx * dy, n) / np.maximum(cnt, 1)
    tr, det = cxx + cyy + 2e-6, (cxx + 1e-6) * (cyy + 1e-6) - cxy ** 2
    disc = np.sqrt(np.maximum(tr * tr / 4 - det, 0)); l1, l2 = tr / 2 + disc, np.maximum(tr / 2 - disc, 1e-6)
    ang = 0.5 * np.arctan2(2 * cxy, cxx - cyy)
    ratio = np.sqrt(l1 / l2); rr = np.sqrt(cnt / np.pi)
    ra, rb = rr * np.sqrt(ratio), rr / np.sqrt(ratio)
    col = res[ys, xs]
    ok = cnt >= 1
    out = np.stack([np.where(ok, mx, xs), np.where(ok, my, ys), ra, rb, ang, col[:, 0], col[:, 1], col[:, 2], pv], 1)[ok]
    return out.astype(np.float32), res
