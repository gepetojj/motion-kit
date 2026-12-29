# Offset (dx, dy) of the render against the reference by phase correlation on crops of fixed elements.
# Usage: offsets.py <render.mp4> <R0> "R:x0,y0,x1,y1;R:..."
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
rv, r0 = sys.argv[1], int(sys.argv[2]); items = [(int(a.split(':')[0]), [int(v) for v in a.split(':')[1].split(',')]) for a in sys.argv[3].split(';')]
ref = cv2.VideoCapture(ref()); ren = cv2.VideoCapture(rv)
def frame(cap, n): cap.set(cv2.CAP_PROP_POS_FRAMES, n); return cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
for R, (x0, y0, x1, y1) in items:
    a = frame(ref, R)[y0:y1, x0:x1]; b = frame(ren, R - r0)[y0:y1, x0:x1]
    win = cv2.createHanningWindow((x1 - x0, y1 - y0), cv2.CV_32F)
    (dx, dy), resp = cv2.phaseCorrelate(a, b, win)
    print(f'{R} [{x0},{y0},{x1},{y1}] render-ref dx {dx:+.2f} dy {dy:+.2f} resp {resp:.2f} | mean ref {a.mean():.0f} render {b.mean():.0f}')
