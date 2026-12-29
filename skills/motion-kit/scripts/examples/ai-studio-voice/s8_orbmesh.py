# S8: fine local mesh in the orb's box (diffuse glow that the global 80 px mesh cannot represent).
# Target = ref − dots-only frame (render only=dots); mask = caption (only=ui). Cubic B-spline with step PX,
# second-difference and temporal regularisation. Output in the MeshData format (lib.tsx) + box.
# Usage: s8_orbmesh.py Ra Rb out.json [step=20]
import sys, json, base64, cv2, numpy as np, scipy.sparse as sp, scipy.sparse.linalg as spl
Ra, Rb, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 20
BX0, BY0, BW, BH = 560, 0, 800, 800
nx, ny = BW // PX, BH // PX; cw, ch = nx + 3, ny + 3; nc = cw * ch
S = 4; w, h = BW // S, BH // S
V = 'work/marketing/motion/video/out/clone-s8/'
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    rows, cols, vals = [], [], []
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t)))
        for q, v in enumerate(bs(t - i)): rows.append(p); cols.append(i + q); vals.append(v)
    return sp.csr_matrix((vals, (rows, cols)), shape=(n, N + 3))
A = sp.kron(basis(h, ny), basis(w, nx)).tocsr()
rows = []
def d2(idx):
    r = np.zeros(nc); r[idx[0]] = 1; r[idx[1]] = -2; r[idx[2]] = 1; return r
Lr, Lc, Lv, k = [], [], [], 0
for j in range(ch):
    for i in range(1, cw - 1):
        for c, v in zip([j * cw + i - 1, j * cw + i, j * cw + i + 1], [1, -2, 1]): Lr.append(k); Lc.append(c); Lv.append(v)
        k += 1
for j in range(1, ch - 1):
    for i in range(cw):
        for c, v in zip([(j - 1) * cw + i, j * cw + i, (j + 1) * cw + i], [1, -2, 1]): Lr.append(k); Lc.append(c); Lv.append(v)
        k += 1
L = sp.csr_matrix((Lv, (Lr, Lc)), shape=(k, nc)); LtL = (L.T @ L).tocsc()
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(cv2.CAP_PROP_POS_FRAMES, Ra)
frames = []; prev = None; errs = []
for R in range(Ra, Rb + 1):
    f = cap.read()[1][:, :, ::-1].astype(np.float32)
    d = cv2.imread(f'{V}only-dots/element-{R - 2326:03d}.png')
    if d is not None: f = f - d[:, :, ::-1].astype(np.float32)
    al = cv2.imread(f'{V}only-ui/element-{R - 2326:03d}.png', cv2.IMREAD_UNCHANGED)
    ui = (al[:, :, 3] > 3).astype(np.uint8) if al is not None and al.shape[2] == 4 else np.zeros(f.shape[:2], np.uint8)
    ui = cv2.dilate(ui, np.ones((15, 15), np.uint8))
    P = cv2.resize(np.maximum(f[BY0:BY0 + BH, BX0:BX0 + BW], 0), (w, h), interpolation=cv2.INTER_AREA).reshape(-1, 3)
    valid = cv2.resize(ui[BY0:BY0 + BH, BX0:BX0 + BW].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA).ravel() < 0.01
    Av = A[valid]; nv = valid.sum()
    M = (Av.T @ Av) + 2e-3 * nv / nc * LtL
    rhs = Av.T @ P[valid]
    if prev is not None: lt = 0.01 * nv / nc; M = M + lt * sp.eye(nc); rhs = rhs + lt * prev
    else: M = M + 1e-6 * sp.eye(nc)
    C = np.column_stack([spl.spsolve(M.tocsc(), rhs[:, c]) for c in range(3)]); prev = C
    errs.append(float(np.abs(A[valid] @ C - P[valid]).mean()))
    q = np.clip(np.round(C * 8), -32768, 32767).astype('<i2'); frames.append(base64.b64encode(q.tobytes()).decode())
    if R % 20 == 0: print(R, round(errs[-1], 2), flush=True)
json.dump({'nx': nx, 'ny': ny, 'f0': Ra, 'frames': frames, 'box': [BX0, BY0, BW, BH]}, open(OUT, 'w'))
print('mean error', round(float(np.mean(errs)), 2))
