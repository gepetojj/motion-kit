# Fit a smooth colour field (cubic B-spline surface) to the reference background, frame by frame, outside the UI.
# Usage: meshfit.py <video> <a> <b> <masks_dir> <nx> <ny> <out.json> [lambda_t]
#   masks_dir: your render of the scene with only the UI (MOTION_PROPS='{"only":"ui"}', PNG with alpha), element-000.png = frame a.
#   Output {nx, ny, f0, frames: [base64 int16 control points x8]} for the kit's mesh/Field player.
# Options (env):
#   MESH_TRANSLUCENT=1  also use the background seen THROUGH translucent UI (flat cards at ~15%): where the UI layer is smooth
#                       (alpha and colour near constant over 15x15) and alpha < 0.45, background = (ref - colour*alpha)/(1 - alpha).
#   MESH_ZERO=<lam>     pull control points with no data (behind the UI) toward black, ramped in over 8 frames from
#   MESH_ZERO_FROM=<n>  frame n; without it the temporal term carries stale colour (a pill, the cursor) under the UI.
# Defaults: 240x135 fitting grid, lambda_t 0.02. Typical nx, ny: 24, 14. Run under nice; it reads frames in sequence.
import sys, os, json, base64, cv2, numpy as np
v, a, b, mdir, nx, ny, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
lt = float(sys.argv[8]) if len(sys.argv) > 8 else 0.02
TRANS = os.environ.get('MESH_TRANSLUCENT') == '1'
lz = float(os.environ.get('MESH_ZERO', '0')); zf = int(os.environ.get('MESH_ZERO_FROM', str(a)))
w, h = 240, 135
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    M = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t))); M[p, i:i + 4] = bs(t - i)
    return M
Bx, By = basis(w, nx), basis(h, ny)
A = np.kron(By, Bx)
nc = A.shape[1]
# smoothness: second difference along x and y of the control points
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
    has = al is not None and al.shape[2] == 4
    A8 = al[:, :, 3].astype(np.float32) / 255 if has else np.zeros(f.shape[:2], np.float32)
    veil = np.zeros(f.shape[:2], np.uint8)
    if has and TRANS:
        Cu = al[:, :, 2::-1].astype(np.float32)
        mA = cv2.blur(A8, (15, 15)); vA = cv2.blur(A8 * A8, (15, 15)) - mA * mA
        Lm = Cu.mean(2); mL = cv2.blur(Lm * A8, (15, 15)); vL = cv2.blur((Lm * A8) ** 2, (15, 15)) - mL * mL
        veil = ((A8 > 0.012) & (A8 < 0.45) & (vA < 4e-5) & (vL < 2.0)).astype(np.uint8)
        veil = cv2.erode(veil, np.ones((7, 7), np.uint8))
        f = np.where(veil[:, :, None] > 0, (f - Cu * A8[:, :, None]) / np.maximum(0.3, 1 - A8[:, :, None]), f)
    ui = ((A8 > 0.012) & (veil == 0)).astype(np.uint8)
    ui = cv2.dilate(ui, np.ones((25, 25), np.uint8)); ui[veil > 0] = 0
    P = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA).reshape(-1, 3)
    valid = cv2.resize(ui.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA).ravel() < 0.01
    Av = A[valid]; AtA = Av.T @ Av; nv = max(1, valid.sum())
    M = AtA + 1e-3 * nv / nc * 0.05 * LtL
    rhs = Av.T @ P[valid]
    if prev is not None:
        lam_t = lt * nv / nc; M = M + lam_t * np.eye(nc); rhs = rhs + lam_t * prev
    else:
        M = M + 1e-6 * np.eye(nc)
    if lz > 0:
        cov = np.diag(AtA); unob = cov < 0.05 * cov.max()
        M = M + np.diag(lz * min(1, max(0, (n - zf) / 8)) * nv / nc * unob.astype(float))
    C = np.linalg.solve(M, rhs); prev = C
    fit = A @ C; e = np.abs(fit[valid] - P[valid]).mean() if valid.any() else 0; errs.append(e)
    q = np.clip(np.round(C * 8), -32768, 32767).astype('<i2')
    frames.append(base64.b64encode(q.tobytes()).decode())
json.dump({'nx': nx, 'ny': ny, 'f0': a, 'frames': frames}, open(out, 'w'))
print('mean error per frame (0-255):', ' '.join(f'{a + i}:{e:.1f}' for i, e in enumerate(errs) if i % 6 == 0))
