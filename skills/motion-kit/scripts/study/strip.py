# Strip of consecutive frames: reference on top, render below, to read motion (jumps, lag, blur ending early).
# Usage: strip.py <render.mp4> <R0> <Ra> <Rb> <out.jpg> [frame_width=320]   (R0 = reference frame of render frame 0)
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
v, R0, Ra, Rb, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; w = int(sys.argv[6]) if len(sys.argv) > 6 else 320
a = cv2.VideoCapture(ref()); a.set(1, Ra); b = cv2.VideoCapture(v); b.set(1, Ra - R0); h = w * 9 // 16; cols = []
for R in range(Ra, Rb + 1):
    A = cv2.resize(a.read()[1], (w, h)); B = cv2.resize(b.read()[1], (w, h)); cv2.putText(A, str(R), (4, 16), 0, 0.5, (255, 255, 255), 1); cols.append(np.vstack([A, B]))
rows = [np.hstack(cols[i:i + 6]) for i in range(0, len(cols), 6)]
rows[-1] = np.hstack([rows[-1], np.zeros((2 * h, 6 * w - rows[-1].shape[1], 3), np.uint8)])
cv2.imwrite(out, np.vstack(rows))
