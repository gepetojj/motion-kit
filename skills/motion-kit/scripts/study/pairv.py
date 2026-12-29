# Side by side (reference | render.mp4) of chosen frames.
# Usage: pairv.py <render.mp4> <R0> <R1,R2,...> <out.jpg> [scale=0.3]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
v, R0, Rs, out = sys.argv[1], int(sys.argv[2]), [int(x) for x in sys.argv[3].split(',')], sys.argv[4]; sc = float(sys.argv[5]) if len(sys.argv) > 5 else 0.3
a = cv2.VideoCapture(ref()); b = cv2.VideoCapture(v); rows = []
for R in Rs:
    a.set(1, R); b.set(1, R - R0); A = a.read()[1]; B = b.read()[1]; t = np.hstack([A, B]); cv2.putText(t, str(R), (20, 60), 0, 2, (255, 255, 255), 4); rows.append(t)
cv2.imwrite(out, cv2.resize(np.vstack(rows), None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA))
