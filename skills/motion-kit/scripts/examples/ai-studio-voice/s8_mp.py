# S8: fit of dotted light (orb, particles) by greedy search ("matching pursuit") with analytic atoms:
# smooth discs (radius r, gaussian edge s) and gaussians, RGB colour per atom. Additive: model = sum of the atoms.
import sys, cv2, numpy as np
from scipy.special import erfc
KERN = [('d', 2.0), ('d', 3.0), ('d', 4.2), ('d', 5.6), ('d', 7.2), ('g', 3.0), ('g', 6.0), ('g', 11.0)]
def kern(kind, p, dx=0.0, dy=0.0, s=1.15):
    R = int(np.ceil(p + 3 * s + 1)) if kind == 'd' else int(np.ceil(3 * p))
    y, x = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32); rho = np.hypot(x - dx, y - dy)
    if kind == 'd': k = 0.5 * erfc((rho - p) / (np.sqrt(2) * s))
    else: k = np.exp(-rho ** 2 / (2 * p * p))
    return k, R
def mp(res, n_atoms=3000, stop=2.5, mask=None, kerns=KERN):
    """res: HxWx3 (>=0). Returns atoms [x, y, k, r, g, b] (colour = amplitude per channel at the centre)."""
    H, W, _ = res.shape
    L = res @ np.array([0.3, 0.6, 0.1], np.float32)
    Ks = [kern(k, p) for k, p in kerns]
    norms = [np.sqrt((k * k).sum()) for k, _ in Ks]
    corr = [cv2.filter2D(L, -1, k / n, borderType=cv2.BORDER_CONSTANT) for (k, _), n in zip(Ks, norms)]
    if mask is not None:
        for c in corr: c[~mask] = 0
    atoms = []
    R3 = res.copy()
    for it in range(n_atoms):
        best = None
        for j, c in enumerate(corr):
            i = int(np.argmax(c)); v = c.flat[i]
            if best is None or v > best[0]: best = (v, j, i)
        v, j, i = best
        y, x = divmod(i, W); kind, p = kerns[j]
        amp = v / norms[j]  # optimal amplitude (luminance) for the normalised kernel
        if amp < stop: break
        c = corr[j]
        dx = dy = 0.0
        if 0 < x < W - 1: a_, b_, c_ = c[y, x - 1], v, c[y, x + 1]; dx = float(np.clip(0.5 * (a_ - c_) / (a_ - 2 * b_ + c_ - 1e-9), -0.5, 0.5))
        if 0 < y < H - 1: a_, b_, c_ = c[y - 1, x], v, c[y + 1, x]; dy = float(np.clip(0.5 * (a_ - c_) / (a_ - 2 * b_ + c_ - 1e-9), -0.5, 0.5))
        k, R = kern(kind, p, dx, dy)
        y0, y1, x0, x1 = y - R, y + R + 1, x - R, x + R + 1
        ky0, kx0 = max(0, -y0), max(0, -x0); ky1, kx1 = k.shape[0] - max(0, y1 - H), k.shape[1] - max(0, x1 - W)
        y0c, y1c, x0c, x1c = max(0, y0), min(H, y1), max(0, x0), min(W, x1)
        kk = k[ky0:ky1, kx0:kx1]
        # amplitude per channel: least squares on the crop, never above the residual (non-negative)
        patch = R3[y0c:y1c, x0c:x1c]
        col = np.clip((patch * kk[:, :, None]).sum((0, 1)) / (kk * kk).sum(), 0, None)
        lum = col @ np.array([0.3, 0.6, 0.1])
        if lum <= 0: c[y, x] = 0; continue
        R3[y0c:y1c, x0c:x1c] = patch - kk[:, :, None] * col
        atoms.append([x + dx, y + dy, j, col[0], col[1], col[2]])
        # update correlations in a window
        M = 3 * max(r for _, r in Ks) + R
        wy0, wy1, wx0, wx1 = max(0, y - M), min(H, y + M + 1), max(0, x - M), min(W, x + M + 1)
        Lw = (np.clip(R3[wy0:wy1, wx0:wx1], 0, None) @ np.array([0.3, 0.6, 0.1], np.float32))
        Lfull = np.zeros((wy1 - wy0 + 2 * 40, wx1 - wx0 + 2 * 40), np.float32)
        # recompute using the edge of the real residual (takes extra neighbourhood)
        ey0, ey1, ex0, ex1 = max(0, wy0 - 40), min(H, wy1 + 40), max(0, wx0 - 40), min(W, wx1 + 40)
        Le = np.clip(R3[ey0:ey1, ex0:ex1], 0, None) @ np.array([0.3, 0.6, 0.1], np.float32)
        for jj, ((kn, _), n) in enumerate(zip(Ks, norms)):
            cc = cv2.filter2D(Le, -1, kn / n, borderType=cv2.BORDER_CONSTANT)
            sub = cc[wy0 - ey0:wy1 - ey0, wx0 - ex0:wx1 - ex0]
            if mask is not None: sub = np.where(mask[wy0:wy1, wx0:wx1], sub, 0)
            corr[jj][wy0:wy1, wx0:wx1] = sub
    return np.array(atoms, np.float32), R3
def render(atoms, H=1080, W=1920, kerns=KERN):
    img = np.zeros((H, W, 3), np.float32)
    for x, y, j, r, g, b in atoms:
        kind, p = kerns[int(j)]; xi, yi = int(round(x)), int(round(y))
        k, R = kern(kind, p, x - xi, y - yi)
        y0, y1, x0, x1 = yi - R, yi + R + 1, xi - R, xi + R + 1
        ky0, kx0 = max(0, -y0), max(0, -x0); ky1, kx1 = k.shape[0] - max(0, y1 - H), k.shape[1] - max(0, x1 - W)
        img[max(0, y0):min(H, y1), max(0, x0):min(W, x1)] += k[ky0:ky1, kx0:kx1, None] * np.array([r, g, b], np.float32)
    return img
if __name__ == '__main__':
    sys.path.insert(0, __file__.rsplit('/', 1)[0]); import s8_dots as sd, time
    Rf = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 3000
    a = sd.load(Rf); bg = sd.background(a); res = np.clip(a - bg, 0, None)
    m = np.zeros(a.shape[:2], bool); m[40:680, 560:1360] = True
    t = time.time(); at, R3 = mp(res, n, 2.0, m); t = time.time() - t
    M = render(at); box = (slice(100, 680), slice(640, 1280))
    print(Rf, 'atoms', len(at), 'time %.1fs' % t, 'mean error %.2f' % np.abs(M - res)[box].mean(), 'residual %.2f' % res[box].mean())
    cv2.imwrite(f'{sd.S8}/mp_{Rf}.png', np.clip(np.hstack([res[box], M[box]])[:, :, ::-1], 0, 255).astype(np.uint8))
