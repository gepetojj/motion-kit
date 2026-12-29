# For blurred frames: find (dx, dy, sx, sy) taking the sharp render still to the reference frame (MSE at 1/4 scale, region only).
# Usage: shiftblur.py <stills_dir> <f0> <f1> <R0> <x0,y0,x1,y1>
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
D, f0, f1, R0 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); x0, y0, x1, y1 = map(int, sys.argv[5].split(','))
cap = cv2.VideoCapture(ref()); cap.set(1, R0 + f0)
for f in range(f0, f1 + 1):
    ref = cap.read()[1].astype(np.float32); img = cv2.imread(f'{D}/{f}.png').astype(np.float32)
    best = None; q = 0.25
    rs = cv2.resize(ref[y0:y1, x0:x1], None, fx=q, fy=q, interpolation=cv2.INTER_AREA)
    im = cv2.resize(img[y0 - 40:y1 + 40, x0 - 40:x1 + 40], None, fx=q, fy=q, interpolation=cv2.INTER_AREA); m = int(40 * q)
    for sx in (0, 1, 2, 3, 4, 6, 8, 10):
        for sy in (0, 1, 2, 3, 4, 6, 8, 12):
            bl = cv2.GaussianBlur(im, (0, 0), sigmaX=max(sx * q, 0.01), sigmaY=max(sy * q, 0.01)) if sx + sy > 0 else im
            for dy in range(-30, 31, 1):
                for dx in range(-14, 15, 1):
                    M = np.float32([[1, 0, dx * q], [0, 1, dy * q]])
                    w = cv2.warpAffine(bl, M, (bl.shape[1], bl.shape[0]))[m:m + rs.shape[0], m:m + rs.shape[1]]
                    e = ((w - rs) ** 2).mean()
                    if best is None or e < best[0]: best = (e, dx, dy, sx, sy)
    print(R0 + f, 'mse %.1f dx %d dy %d sx %d sy %d' % best, flush=True)
