# SSIM map (ref x render) of one frame on a block grid: shows where the error is.
# Usage: ssimmap.py <render.mp4> <R0> <R> [out.png]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
rv, r0, R = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
a = cv2.VideoCapture(ref()); a.set(1, R); b = cv2.VideoCapture(rv); b.set(1, R - r0)
x = cv2.cvtColor(a.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32); y = cv2.cvtColor(b.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
S = ((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))
G = cv2.resize(S, (16, 9), interpolation=cv2.INTER_AREA)
print('SSIM', S.mean()); print('\n'.join(' '.join(f'{v:.2f}' for v in r) for r in G))
if len(sys.argv) > 4:
    d = np.clip(np.abs(x - y) * 4, 0, 255).astype(np.uint8); cv2.imwrite(sys.argv[4], np.vstack([np.hstack([x, y]), np.hstack([d, (S.clip(0, 1) * 255)])])[::2, ::2])
