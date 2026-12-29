# Continuity: mean difference between consecutive frames in render and reference (a jump = render >> ref), and SSIM.
# Usage: jitter.py <render.mp4> <R0> [threshold]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
rv, r0 = sys.argv[1], int(sys.argv[2]); th = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
a = cv2.VideoCapture(ref()); a.set(1, r0); b = cv2.VideoCapture(rv)
pa = pb = None; i = 0
while True:
    o1, A = a.read(); o2, B = b.read()
    if not (o1 and o2): break
    A = cv2.resize(cv2.cvtColor(A, cv2.COLOR_BGR2GRAY), (480, 270)).astype(float); B = cv2.resize(cv2.cvtColor(B, cv2.COLOR_BGR2GRAY), (480, 270)).astype(float)
    if pa is not None:
        da, db = np.abs(A - pa).mean(), np.abs(B - pb).mean()
        if db > th * da + 0.3 or da > th * db + 0.3: print(f'{r0 + i}: ref {da:.2f} render {db:.2f}')
    pa, pb = A, B; i += 1
