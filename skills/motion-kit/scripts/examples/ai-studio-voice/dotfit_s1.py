# [S1] Decomposes a region of the reference into dots (disc ρ ⊗ gauss σ profile) + a smooth ground, per frame.
# Usage: dotfit_s1.py Ra Rb x0,y0,x1,y1 out.json [th] [rhos] [sigmas]
# Output: {f0, box, frames:[{rho, sig, d:[[x,y,r,g,b],...]}]} with colour = added peak value (0-255) (additive blending).
import sys, json, cv2, numpy as np
from scipy.sparse import csr_matrix, hstack as sh
from scipy.sparse.linalg import lsqr
Ra, Rb = int(sys.argv[1]), int(sys.argv[2]); X0, Y0, X1, Y1 = [int(v) for v in sys.argv[3].split(',')]; out = sys.argv[4]
TH = float(sys.argv[5]) if len(sys.argv) > 5 else 14
RHOS = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else [3, 5, 7]
SIGS = [float(v) for v in sys.argv[7].split(',')] if len(sys.argv) > 7 else [1.5, 3, 5]
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra)
F = int(__import__("os").environ.get("DOTF", "1"))
w, h = (X1 - X0) // F, (Y1 - Y0) // F
def kern(rho, sig):
    R = int(np.ceil(rho + 3.2 * sig)) + 1; yy, xx = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
    k = (np.hypot(xx, yy) <= rho).astype(np.float32)
    k = cv2.resize(cv2.resize(k, None, fx=4, fy=4, interpolation=cv2.INTER_LINEAR), (2 * R + 1, 2 * R + 1), interpolation=cv2.INTER_AREA)
    yy4, xx4 = np.mgrid[-R:R + 1:0.25, -R:R + 1:0.25]
    d = (np.hypot(xx4, yy4) <= rho).astype(np.float32)
    k = cv2.resize(d, (2 * R + 1, 2 * R + 1), interpolation=cv2.INTER_AREA)
    k = cv2.GaussianBlur(k, (0, 0), sig) if sig > 0.3 else k
    return k / k.max()
def bspl(n, N):
    M = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(t)); u = t - i
        M[p, i:i + 4] = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u ** 2 + 4) / 6, (-3 * u ** 3 + 3 * u ** 2 + 3 * u + 1) / 6, u ** 3 / 6]
    return M
BG = csr_matrix(np.kron(bspl(h, 6), bspl(w, 6)))
def basis(pts, rho, sig):
    # columns: one dot per column, sampled at half resolution (kernel in full px, subpixel centre)
    rows, cols, vals = [], [], []
    k = kern(rho, sig); R = k.shape[0] // 2
    for j, (x, y) in enumerate(pts):
        xs = np.arange(int((x - X0 - R) / F) - 1, int((x - X0 + R) / F) + 2); ys = np.arange(int((y - Y0 - R) / F) - 1, int((y - Y0 + R) / F) + 2)
        xs = xs[(xs >= 0) & (xs < w)]; ys = ys[(ys >= 0) & (ys < h)]
        if not len(xs) or not len(ys): continue
        gx, gy = np.meshgrid(xs, ys)
        px = (gx + 0.5) * F + X0 - 0.5 - x; py = (gy + 0.5) * F + Y0 - 0.5 - y
        # 2x2 mean of the kernel (bilinear sample at the 4 subpixels)
        v = np.zeros(gx.shape, np.float32)
        for ox in (-0.5, 0.5):
            for oy in (-0.5, 0.5):
                v += cv2.remap(k, (px + ox + R).astype(np.float32), (py + oy + R).astype(np.float32), cv2.INTER_LINEAR, borderValue=0)
        v /= 4; m = v > 1e-3
        rows += list((gy * w + gx)[m]); cols += [j] * int(m.sum()); vals += list(v[m])
    return csr_matrix((vals, (rows, cols)), shape=(w * h, len(pts)))
BGN = int(__import__("os").environ.get("BGN", "4")); BG = csr_matrix(np.kron(bspl(h, BGN), bspl(w, BGN)))
KS0 = [(float(a), float(b)) for a, b in (v.split(':') for v in (sys.argv[8] if len(sys.argv) > 8 else '5:1.2,5:4').split(','))]
KS = list(KS0)
def solve(pts, small):
    A = sh([basis(pts, r, s) for r, s in KS] + [BG]).tocsr(); nd = len(pts) * len(KS)
    AtA = (A.T @ A).toarray(); Atb = A.T @ small
    rg = [float(v) for v in __import__("os").environ.get("RIDGE", "0").split(",")]
    m = len(pts); d = np.diag(AtA).copy()
    for i in range(len(KS)): AtA[np.arange(i * m, (i + 1) * m), np.arange(i * m, (i + 1) * m)] += rg[min(i, len(rg) - 1)] * d[i * m:(i + 1) * m].mean()
    AtA[np.diag_indices_from(AtA)] += 1e-6 * d.mean()
    # FISTA with non-negativity on the dots (free ground)
    v = np.random.default_rng(0).standard_normal(AtA.shape[0])
    for _ in range(30): v = AtA @ v; v /= np.linalg.norm(v)
    L = float(v @ AtA @ v) * 1.05
    x = np.linalg.solve(AtA, Atb); x[:nd] = np.clip(x[:nd], 0, None); y = x.copy(); t = 1.0
    for it in range(int(__import__('os').environ.get('FIT', '1500'))):
        g = AtA @ y - Atb; xn = y - g / L; xn[:nd] = np.clip(xn[:nd], 0, None)
        tn = (1 + np.sqrt(1 + 4 * t * t)) / 2; y = xn + (t - 1) / tn * (xn - x); x, t = xn, tn
    return A, x, nd
GS = [0, 1.5, 2.5, 3.5, 5, 6.5, 8, 10, 12.5, 15, 19, 24]
def prof(rho, sig):
    k = kern(rho, sig); R = k.shape[0] // 2
    xs = np.arange(R, 2 * R + 0.01, 0.5, dtype=np.float32)[None, :]
    return [round(float(v), 4) for v in cv2.remap(k, xs, np.full(xs.shape, R, np.float32), cv2.INTER_LINEAR)[0]]
res = []; gi = None; IMGDIR = __import__('os').environ.get('IMGDIR')
for n in range(Ra, Rb + 1):
    f = (cv2.imread(f'{IMGDIR}/{n:03d}.png') if IMGDIR else cap.read()[1]).astype(np.float32)[Y0:Y1, X0:X1]
    small = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA).reshape(-1, 3)
    best = None
    for i in ([int(v) for v in __import__("os").environ["GI"].split(",")] if "GI" in __import__("os").environ else range(0, len(GS), 2) if gi is None else range(max(0, gi - 1), min(len(GS), gi + 2))):
        gsig = GS[i]; ks = [(r, float(np.hypot(s0, gsig))) for r, s0 in KS0]
        g = cv2.GaussianBlur(f.max(2), (0, 0), 1.6)
        sz = int(19 + 2 * gsig) | 1
        RD = float(__import__("os").environ.get("RD", "0"))
        if RD > 0:  # matched filter: disc of radius RD minus ring (local mean)
            kd = np.zeros((int(4 * RD) | 1,) * 2, np.float32); c0 = kd.shape[0] // 2
            yy_, xx_ = np.mgrid[:kd.shape[0], :kd.shape[0]] - c0; rr_ = np.hypot(xx_, yy_)
            kd[rr_ <= RD * 0.8] = 1; kd /= kd.sum(); ka = ((rr_ > RD * 1.2) & (rr_ <= RD * 1.9)).astype(np.float32); ka /= ka.sum()
            top = cv2.filter2D(g, -1, kd - ka)
        else:
            top = g - cv2.morphologyEx(g, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (sz, sz)))
        md = int(float(__import__("os").environ.get("MD", "7")) + gsig) | 1
        mx = cv2.dilate(top, np.ones((md, md), np.uint8)); pk = (top == mx) & (top > TH * (1 if gsig < 3 else 0.5))
        ys, xs = np.nonzero(pk); pts = [(x + X0 + 0.0, y + Y0 + 0.0) for x, y in zip(xs, ys)]
        KS[:] = ks
        for it in range(3):
            A, C, nd = solve(pts, small)
            resid = (small - A @ C).reshape(h, w, 3).max(2)
            rf = cv2.resize(resid, (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_LINEAR)
            rf = cv2.GaussianBlur(rf, (0, 0), 1.5 + gsig / 2); mx = cv2.dilate(rf, np.ones((md, md), np.uint8))
            ys, xs = np.nonzero((rf == mx) & (rf > TH * 0.6))
            P = np.array(pts) if pts else np.zeros((0, 2)); add = []
            for x, y in zip(xs + X0, ys + Y0):
                if not len(P) or np.min(np.hypot(P[:, 0] - x, P[:, 1] - y)) >= float(__import__("os").environ.get("MINSP", "4")) + gsig / 2: add.append((float(x), float(y)))
            if not add: break
            pts += add
        A, C, nd = solve(pts, small)
        M = (A @ C).reshape(h, w, 3).max(2).astype(np.float32); Rf = small.reshape(h, w, 3).max(2).astype(np.float32)
        hf = lambda z: np.abs(cv2.GaussianBlur(z, (0, 0), 1.2) - cv2.GaussianBlur(z, (0, 0), 3)).mean() + 1e-3
        e0 = np.abs(A @ C - small).mean()
        hp = lambda z: z - cv2.GaussianBlur(z, (0, 0), 1.5)
        msk = cv2.GaussianBlur(Rf, (0, 0), 4) > 25
        e = np.abs(hp(M) - hp(Rf))[msk].mean()
        print("  cand", gsig, len(pts), "e0 %.2f hp %.3f" % (e0, e), flush=True)
        if best is None or e < best[0]: best = (e, i, list(ks), pts, C, e0)
    _, gi, ks, pts, C, e = best; m = len(pts)
    d = []
    for j, (x, y) in enumerate(pts):
        cs = [C[i * m + j] for i in range(len(ks))]
        if max(c.max() for c in cs) > 2: d.append([round(x, 1), round(y, 1)] + [int(round(min(255, v))) for c in cs for v in c[::-1]])
    res.append({'k': ks, 'p': [prof(r, s) for r, s in ks], 'd': d})
    print(n, 'dots', len(d), 'blur', GS[gi], 'error %.2f' % e, flush=True)
    json.dump({'f0': Ra, 'box': [X0, Y0, X1, Y1], 'frames': res}, open(out, 'w'))  # partial save at every frame (resumable)
json.dump({'f0': Ra, 'box': [X0, Y0, X1, Y1], 'frames': res}, open(out, 'w'))
