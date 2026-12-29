# Side by side (reference | render still) of chosen frames, optional crop rows.
# Usage: pair.py <stills_dir> <R0> <R1,R2,...> <y0,y1> <out.png> [scale]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
d, R0, Rs, (y0, y1), out = sys.argv[1], int(sys.argv[2]), [int(x) for x in sys.argv[3].split(',')], [int(x) for x in sys.argv[4].split(',')], sys.argv[5]
sc = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
cp = cv2.VideoCapture(ref()); rows = []
for R in Rs:
    cp.set(cv2.CAP_PROP_POS_FRAMES, R); a = cp.read()[1][y0:y1]; b = cv2.imread(f'{d}/{R - R0}.png')[y0:y1]
    rows.append(np.hstack([a, b]))
cv2.imwrite(out, cv2.resize(np.vstack(rows), None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA))
