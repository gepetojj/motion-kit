# S8: fits the orb's geometry (sphere of dots on a lat/long grid) to the peaks found in a frame.
# Usage: s8_orbgeom.py R M K [M K ...]  -> cost (mean distance px) and parameters per pair (M meridians, K rings)
import sys, numpy as np
from scipy.spatial import cKDTree
from scipy.optimize import minimize
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from s8_orbpeaks import peaks
def project(p, M, K):
    cx, cy, R, tilt, yaw, roll, dinv = p
    lam = (np.arange(M) / M) * 2 * np.pi + yaw
    phi = -np.pi / 2 + (np.arange(K) + 0.5) * np.pi / K
    L, P = np.meshgrid(lam, phi)
    x = np.cos(P) * np.sin(L); y = -np.sin(P); z = np.cos(P) * np.cos(L)   # z towards the camera
    # tilt (rotation in x) and in-plane turn (rotation in z)
    ct, st = np.cos(tilt), np.sin(tilt)
    y, z = y * ct - z * st, y * st + z * ct
    cr, sr = np.cos(roll), np.sin(roll)
    x, y = x * cr - y * sr, x * sr + y * cr
    k = 1 / (1 - z * dinv)                         # perspective: camera at 1/dinv radii from the centre
    return np.stack([cx + R * x * k, cy + R * y * k], -1).reshape(-1, 2), z.ravel()
def cost(p, D, w, M, K):
    q, _ = project(p, M, K)
    d, _ = cKDTree(q).query(D)
    return float((w * np.minimum(d, 15) ** 2).sum() / w.sum())
def fit(D, w, M, K, p0s):
    best = None
    for p0 in p0s:
        r = minimize(cost, p0, args=(D, w, M, K), method='Nelder-Mead', options={'maxiter': 4000, 'xatol': 1e-4, 'fatol': 1e-5})
        if best is None or r.fun < best.fun: best = r
    return best
if __name__ == '__main__':
    R = int(sys.argv[1]); pk = peaks(R, 14)
    D, w = pk[:, :2], np.clip(pk[:, 2], 0, 120)
    cx, cy = np.average(D[:, 0], weights=w), np.average(D[:, 1], weights=w)
    a = sys.argv[2:]
    for i in range(0, len(a), 2):
        M, K = int(a[i]), int(a[i + 1])
        p0s = [[cx, cy, 215, t, y, 0, di] for t in (-0.4, -0.2, 0.0, 0.2) for y in (0, np.pi / M) for di in (0.05, 0.25)]
        r = fit(D, w, M, K, p0s)
        print(M, K, round(r.fun, 2), np.round(r.x, 4).tolist(), flush=True)
