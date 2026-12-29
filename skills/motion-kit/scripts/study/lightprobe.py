# Colour inside large letters vs the background field, by relative letter height (is light showing through the text?).
# Usage: lightprobe.py <video> <mesh.json> <masks_dir> <R0> <R> <captop> <cap>
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, base64, cv2, numpy as np
v, mj, mdir, R0, R, top, cap = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7])
M = json.load(open(mj)); nx, ny = M['nx'], M['ny']
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    B = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t))); B[p, i:i + 4] = bs(t - i)
    return B
k = min(max(R - M['f0'], 0), len(M['frames']) - 1)
C = np.frombuffer(base64.b64decode(M['frames'][k]), np.int16).astype(np.float32).reshape(ny + 3, nx + 3, 3) / 8
Bx, By = basis(480, nx), basis(270, ny)
img = np.einsum('yj,jic,xi->yxc', By, C, Bx); mesh = cv2.resize(img, (1920, 1080), interpolation=cv2.INTER_CUBIC)
cp = cv2.VideoCapture(v); cp.set(cv2.CAP_PROP_POS_FRAMES, R); ref = cp.read()[1][:, :, ::-1].astype(np.float32)
al = cv2.imread(f'{mdir}/element-{R - R0:03d}.png', cv2.IMREAD_UNCHANGED)
a = al[:, :, 3]; rgb = al[:, :, :3][:, :, ::-1].astype(np.float32)
ins = cv2.erode((a > 240).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
for fr in np.arange(-0.1, 1.15, 0.1):
    y0, y1 = int(top + fr * cap), int(top + (fr + 0.1) * cap)
    for xs in [(0, 640), (640, 1280), (1280, 1920)]:
        m = np.zeros_like(ins); m[max(0, y0):max(0, y1), xs[0]:xs[1]] = True; m &= ins
        if m.sum() < 30: continue
        print(f'{fr:4.1f} x{xs[0]:4d} n{m.sum():6d} ref {ref[m].mean(0).round()} mesh {mesh[m].mean(0).round()}')
