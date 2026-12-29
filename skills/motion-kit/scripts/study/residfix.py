# Correct a per-frame homography camera ({f0, v:[[h0..h8]]}) by the residual between render and reference: phase
# correlation on a grid of structured regions (cursor excluded), affine screen->screen, smoothed, composed H' = A*H.
# Usage: residfix.py <render.mp4> <R0> <data.json> <key> <Ra> <Rb> <x0,y0,x1,y1> [cursor.json cursor_key]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
from scipy.signal import savgol_filter
rv, R0, dj, keyn, Ra, Rb, box = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6]), [int(v) for v in sys.argv[7].split(',')]
D = json.load(open(dj)); T = D[keyn]; cur = D.get(sys.argv[9]) if len(sys.argv) > 9 else None
a = cv2.VideoCapture(ref()); a.set(1, Ra); b = cv2.VideoCapture(rv); b.set(1, Ra - R0)
X0, Y0, X1, Y1 = box; gw, gh = 6, 4; P = {}
for R in range(Ra, Rb + 1):
    A = cv2.cvtColor(a.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32); B = cv2.cvtColor(b.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    A -= cv2.GaussianBlur(A, (0, 0), 5); B -= cv2.GaussianBlur(B, (0, 0), 5)
    cx = cy = None
    if cur is not None:
        i = min(max(R - cur['f0'], 0), len(cur['v']) - 1); cx, cy = cur['v'][i][0], cur['v'][i][1]
    pts = []
    for i in range(gw):
        for j in range(gh):
            x0 = int(X0 + (X1 - X0) * i / gw); x1 = int(X0 + (X1 - X0) * (i + 1) / gw); y0 = int(Y0 + (Y1 - Y0) * j / gh); y1 = int(Y0 + (Y1 - Y0) * (j + 1) / gh)
            if cx is not None and x1 > cx - 40 and x0 < cx + 200 and y1 > cy - 40 and y0 < cy + 250: continue
            p, q = A[y0:y1, x0:x1], B[y0:y1, x0:x1]
            if q.std() < 2 or p.std() < 2: continue
            (dx, dy), r = cv2.phaseCorrelate(q, p)
            if r > 0.25 and abs(dx) < 12 and abs(dy) < 12: pts.append(((x0 + x1) / 2, (y0 + y1) / 2, dx, dy))
    if len(pts) >= 4:
        M = np.array([[x, y, 1] for x, y, _, _ in pts]); U = np.array([[x + dx, y + dy] for x, y, dx, dy in pts])
        sol, *_ = np.linalg.lstsq(M, U, rcond=None); P[R] = sol.T  # 2x3
        res = np.abs(M @ sol - U).mean(); print(R, len(pts), 'shift', np.round(sol.T[:, 2] + (sol.T[:, :2] - np.eye(2)) @ [960, 540], 2), 'res', round(float(res), 2))
fr = sorted(P); F = np.array([P[r].ravel() for r in fr])
if len(fr) >= 7: F = savgol_filter(F, 7, 2, axis=0)
out = []
for k, R in enumerate(range(T['f0'], T['f0'] + len(T['v']))):
    H = np.array(T['v'][k]).reshape(3, 3)
    if Ra <= R <= Rb and fr:
        Aff = np.array([np.interp(R, fr, F[:, m]) for m in range(6)]).reshape(2, 3); Am = np.vstack([Aff, [0, 0, 1]]); H = Am @ H
    out.append([float(x) for x in H.ravel()])
D[keyn] = {'f0': T['f0'], 'v': out}; json.dump(D, open(dj, 'w')); print('ok', len(fr), 'measured frames')
