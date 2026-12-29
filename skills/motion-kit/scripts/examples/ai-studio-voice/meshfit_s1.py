# Dense B-spline mesh per frame (S1), with our own layers subtracted:
#   final = (mesh + D)·(1 − A) + C   (D = additive layer rendered on black, C/A = "over" layer with alpha, premultiplied)
#   => mesh = (ref − C)/(1 − A) − D, fitted where A < 0.85 (weight 1 − A).
# Usage: meshfit_s1.py Ra Rb nx ny out.json [--w 480 --h 270 --lt 0.02 --ls 0.05 --add DIR --over DIR --cuts 40,137 --ref DIR --pad 0]
#   DIR of add: element-XXX.png RGB (XXX = R − R0 of the composition; --r0 0); DIR of over: element-XXX.png RGBA.
import sys, json, base64, argparse, cv2, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import splu
ap = argparse.ArgumentParser()
ap.add_argument('a', type=int); ap.add_argument('b', type=int); ap.add_argument('nx', type=int); ap.add_argument('ny', type=int); ap.add_argument('out')
ap.add_argument('--w', type=int, default=480); ap.add_argument('--h', type=int, default=270)
ap.add_argument('--lt', type=float, default=0.02); ap.add_argument('--ls', type=float, default=0.05)
ap.add_argument('--add'); ap.add_argument('--over'); ap.add_argument('--r0', type=int, default=0)
ap.add_argument('--cuts', default=''); ap.add_argument('--ref', default='work/scratch/s1/ref')
ap.add_argument('--eval', action='store_true')
o = ap.parse_args()
w, h, nx, ny = o.w, o.h, o.nx, o.ny
cuts = set(int(c) for c in o.cuts.split(',') if c)
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    M = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t))); M[p, i:i + 4] = bs(t - i)
    return sp.csr_matrix(M)
Bx, By = basis(w, nx), basis(h, ny)
A = sp.kron(By, Bx).tocsr(); nc = A.shape[1]
cw, ch = nx + 3, ny + 3
def d2(n):
    return sp.diags([np.ones(n - 2), -2 * np.ones(n - 2), np.ones(n - 2)], [0, 1, 2], shape=(n - 2, n))
L = sp.vstack([sp.kron(sp.eye(ch), d2(cw)), sp.kron(d2(ch), sp.eye(cw))]).tocsr(); LtL = (L.T @ L).tocsc()
def load(d, n, flags=cv2.IMREAD_UNCHANGED):
    im = cv2.imread(f'{d}/element-{n - o.r0:03d}.png', flags)
    return im
frames, prev, errs, cache = [], None, [], {}
for n in range(o.a, o.b + 1):
    ref = cv2.imread(f'{o.ref}/{n:03d}.png')[:, :, ::-1].astype(np.float32)
    C = np.zeros_like(ref); Al = np.zeros(ref.shape[:2], np.float32); D = np.zeros_like(ref)
    if o.over:
        im = load(o.over, n)
        if im is not None and im.shape[2] == 4:
            Al = im[:, :, 3].astype(np.float32) / 255; C = im[:, :, 2::-1].astype(np.float32) * Al[:, :, None]
    if o.add:
        im = load(o.add, n)
        if im is not None: D = im[:, :, 2::-1].astype(np.float32)
    bg = (ref - C) / np.maximum(1 - Al, 0.15)[:, :, None] - D
    wgt = np.clip((0.85 - Al) / 0.85, 0, 1)
    P = cv2.resize(bg, (w, h), interpolation=cv2.INTER_AREA).reshape(-1, 3)
    Wt = cv2.resize(wgt, (w, h), interpolation=cv2.INTER_AREA).ravel()
    Wt = np.where(Wt > 0.98, 1.0, Wt ** 2)
    Aw = sp.diags(Wt) @ A
    rhs = Aw.T @ P
    nv = Wt.sum(); lam_s = o.ls * 1e-3 * nv / nc
    usep = prev is not None and n not in cuts
    kk = (hash(Wt.tobytes()), usep)
    if kk not in cache:
        cache.clear(); AtA = (A.T @ Aw).tocsc(); M = AtA + lam_s * LtL
        M = M + (o.lt * nv / nc if usep else 1e-4) * sp.eye(nc)
        cache[kk] = splu(M.tocsc())
    lu = cache[kk]
    if usep: rhs = rhs + o.lt * nv / nc * prev
    Cf = np.stack([lu.solve(rhs[:, k]) for k in range(3)], 1); prev = Cf
    fit = A @ Cf; e = (np.abs(fit - P).mean(1) * Wt).sum() / max(1, nv); errs.append(e)
    q = np.clip(np.round(Cf * 8), -32768, 32767).astype('<i2')
    frames.append(base64.b64encode(q.tobytes()).decode())
    print(n, f'{e:.2f}', flush=True)
json.dump({'nx': nx, 'ny': ny, 'f0': o.a, 'frames': frames}, open(o.out, 'w'))
