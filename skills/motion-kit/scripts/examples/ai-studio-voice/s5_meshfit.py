# Fits, frame by frame, a cubic B-spline surface (colour mesh) to the reference's ground, outside the interface.
# Usage: meshfit.py video a b masks_dir nx ny out.json [lambda_t]
import sys, json, base64, cv2, numpy as np
v, a, b, mdir, nx, ny, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
lt = float(sys.argv[8]) if len(sys.argv) > 8 else 0.02
DIL = int(sys.argv[9]) if len(sys.argv) > 9 else 25
w, h = 240, 135
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    M = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t))); M[p, i:i + 4] = bs(t - i)
    return M
Bx, By = basis(w, nx), basis(h, ny)
A = np.kron(By, Bx)  # (h*w) x ((ny+3)*(nx+3))
nc = A.shape[1]
# regularisation: second difference in x and y on the control points
cw, ch = nx + 3, ny + 3; rows = []
for j in range(ch):
    for i in range(1, cw - 1): r = np.zeros(nc); r[j * cw + i - 1] = 1; r[j * cw + i] = -2; r[j * cw + i + 1] = 1; rows.append(r)
for j in range(1, ch - 1):
    for i in range(cw): r = np.zeros(nc); r[(j - 1) * cw + i] = 1; r[j * cw + i] = -2; r[(j + 1) * cw + i] = 1; rows.append(r)
L = np.array(rows); LtL = L.T @ L
cap = cv2.VideoCapture(v); cap.set(cv2.CAP_PROP_POS_FRAMES, a); frames = []; prev = None; errs = []
for n in range(a, b + 1):
    f = cap.read()[1][:, :, ::-1].astype(np.float32)
    al = cv2.imread(f'{mdir}/element-{n - a:03d}.png', cv2.IMREAD_UNCHANGED)
    A8 = al[:, :, 3].astype(np.float32) / 255 if al is not None and al.shape[2] == 4 else np.zeros(f.shape[:2], np.float32)
    # translucent black veil (e.g. a button rgba(0,0,0,0.42)): the ground is visible, only darkened -> recover it by dividing by the transmission
    veil = ((A8 > 0.36) & (A8 < 0.48) & (al[:, :, :3].max(axis=2) < 8)).astype(np.uint8) if al is not None and al.shape[2] == 4 else np.zeros(f.shape[:2], np.uint8)
    veil = cv2.erode(veil, np.ones((21, 21), np.uint8)) * (n < 359)
    f = np.where(veil[:, :, None] > 0, f / np.maximum(1e-3, 1 - A8[:, :, None]), f)
    ui = ((A8 > 0.012) & (veil == 0)).astype(np.uint8)
    ui = cv2.dilate(ui, np.ones((DIL, DIL), np.uint8)) if DIL > 1 else ui; ui[veil > 0] = 0
    P = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA).reshape(-1, 3)
    valid = cv2.resize(ui.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA).ravel() < 0.01
    Av = A[valid]; AtA = Av.T @ Av; nv = valid.sum()
    lam_s = 1e-3 * nv / nc * 0.05
    M = AtA + lam_s * LtL
    rhs = Av.T @ P[valid]
    if prev is not None:
        lam_t = max(lt * nv / nc, 1e-2); M = M + lam_t * np.eye(nc); rhs = rhs + lam_t * prev  # whole frame covered: repeat the previous one
    else:
        M = M + 1e-6 * np.eye(nc)
    C = np.linalg.solve(M, rhs); prev = C
    fit = A @ C; e = np.abs(fit[valid] - P[valid]).mean(); errs.append(e)
    q = np.clip(np.round(C * 8), -32768, 32767).astype('<i2')
    frames.append(base64.b64encode(q.tobytes()).decode())
json.dump({'nx': nx, 'ny': ny, 'f0': a, 'frames': frames}, open(out, 'w'))
print('mean error per frame (0-255):', ' '.join(f'{a + i}:{e:.1f}' for i, e in enumerate(errs) if i % 6 == 0))
