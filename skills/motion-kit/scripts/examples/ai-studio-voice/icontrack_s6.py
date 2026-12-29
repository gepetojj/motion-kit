# [S6] Tracks the file icon (with the cursor attached to it) by affine ECC from a template of the base frame.
# Usage: icontrack_s6.py base x0,y0,x1,y1 Ra Rb out.json   -> {R: [a11,a12,a21,a22,tx,ty, corr]}  (screen = A*template + t; template in base-frame px)
import sys, json, cv2, numpy as np
SP = 'work/scratch/s6/ref/'
base, box, Ra, Rb, out = int(sys.argv[1]), [int(v) for v in sys.argv[2].split(',')], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
rd = lambda R: cv2.GaussianBlur(cv2.cvtColor(cv2.imread(f'{SP}{R}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.0)
x0, y0, x1, y1 = box; T = rd(base)[y0:y1, x0:x1]
TM = cv2.dilate((T > 70).astype(np.uint8), np.ones((5, 5), np.uint8))
res = {}
for seq in (range(base, Rb + 1), range(base - 1, Ra - 1, -1)):
    M = np.array([[1, 0, x0], [0, 1, y0]], np.float32); Mp = M.copy()
    for R in seq:
        I = rd(R); guess = M + (M - Mp) * 0.8
        try:
            c, M2 = cv2.findTransformECC(T, I, guess.copy(), cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), cv2.dilate(cv2.warpAffine(TM, guess, (1920, 1080)), np.ones((25, 25), np.uint8)), 5)
            Mp = M; M = M2
        except cv2.error:
            c = -1
        res[R] = [round(float(v), 4) for v in M.ravel()] + [round(float(c), 3)]
        print(R, res[R], flush=True)
json.dump(res, open(out, 'w'))
