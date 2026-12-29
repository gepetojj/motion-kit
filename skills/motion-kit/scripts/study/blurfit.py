# Blur (sx, sy) of the top band of large letters: fits ref ~ a*blur(mask) + b.
# Usage: blurfit.py <video> <masks_dir> <R0> <Ra> <Rb> <captops.json> <cap>
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
v, mdir, R0, Ra, Rb, tops, cap = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), json.loads(sys.argv[6]), float(sys.argv[7])
cp = cv2.VideoCapture(v); cp.set(cv2.CAP_PROP_POS_FRAMES, Ra)
for R in range(Ra, Rb + 1):
    ref = cv2.cvtColor(cp.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    m = cv2.imread(f'{mdir}/element-{R - R0:03d}.png', cv2.IMREAD_UNCHANGED)[:, :, 3].astype(np.float32) / 255
    top = tops[str(R)]
    for band, (f0, f1) in [('top', (-0.15, 0.3)), ('mid', (0.3, 0.6))]:
        y0, y1 = max(0, int(top + f0 * cap)), min(1080, int(top + f1 * cap))
        if y1 - y0 < 20: continue
        best = None
        for sx in [0.5, 1, 2, 3, 4, 5, 6, 8, 10]:
            for sy in [0.5, 1, 2, 3, 4, 6, 8, 10, 14, 18, 24]:
                b = cv2.GaussianBlur(m, (0, 0), sigmaX=sx, sigmaY=sy)[y0:y1, 20:1900].ravel(); r = ref[y0:y1, 20:1900].ravel()
                A = np.stack([b, np.ones_like(b)], 1); c, res, *_ = np.linalg.lstsq(A, r, rcond=None)
                e = np.sqrt(((A @ c - r) ** 2).mean())
                if best is None or e < best[0]: best = (e, sx, sy, c[0], c[1])
        print(R, band, 'rmse %.1f sx %.1f sy %.1f gain %.0f off %.0f' % best)
