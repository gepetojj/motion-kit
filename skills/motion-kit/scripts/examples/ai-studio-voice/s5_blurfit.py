# S5: blur (sx, sy) that takes the sharp render to the reference in a screen box. Usage: s5_blurfit.py render.mp4 R0 Ra Rb x0,y0,x1,y1
import sys, cv2, numpy as np
rv, R0, Ra, Rb = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); x0, y0, x1, y1 = map(int, sys.argv[5].split(','))
a = cv2.VideoCapture('work/reference.mp4'); a.set(1, Ra); b = cv2.VideoCapture(rv); b.set(1, Ra - R0)
for R in range(Ra, Rb + 1):
    A = cv2.cvtColor(a.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32); B = cv2.cvtColor(b.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    best = None
    for sx in [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15]:
        for sy in [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 26, 30]:
            Bb = cv2.GaussianBlur(B, (0, 0), sigmaX=max(sx, 0.01), sigmaY=max(sy, 0.01)) if sx or sy else B
            e = np.abs(Bb[y0:y1, x0:x1] - A[y0:y1, x0:x1]).mean()
            if best is None or e < best[0]: best = (e, sx, sy)
    e0 = np.abs(B[y0:y1, x0:x1] - A[y0:y1, x0:x1]).mean()
    print(R, 'sx %.1f sy %.1f err %.2f (sharp %.2f)' % (best[1], best[2], best[0], e0))
