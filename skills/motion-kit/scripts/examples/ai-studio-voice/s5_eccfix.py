# [S5] Homography correction (render -> reference) by ECC at 1/2 scale, only in the given region; prints the correction H in screen pixels.
# Usage: s5_eccfix.py stills_dir f0 f1 R0 x0,y0,x1,y1
import sys, cv2, numpy as np
D, f0, f1, R0 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); x0, y0, x1, y1 = map(int, sys.argv[5].split(','))
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, R0 + f0); q = 0.5
S = np.diag([q, q, 1]); Si = np.diag([1 / q, 1 / q, 1])
for f in range(f0, f1 + 1):
    ref = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32); img = cv2.cvtColor(cv2.imread(f'{D}/{f}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
    a = cv2.resize(ref, None, fx=q, fy=q, interpolation=cv2.INTER_AREA); b = cv2.resize(img, None, fx=q, fy=q, interpolation=cv2.INTER_AREA)
    m = np.zeros(a.shape, np.uint8); m[int(y0 * q):int(y1 * q), int(x0 * q):int(x1 * q)] = 1
    W = np.eye(3, dtype=np.float32)
    try:
        cc, W = cv2.findTransformECC(a, b, W, cv2.MOTION_HOMOGRAPHY, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), m, 5)
    except cv2.error as e:
        print(R0 + f, 'falhou'); continue
    # W takes ref coordinates to the render (inverse warp); correction render->ref = inv(W) at full screen
    Hc = Si @ np.linalg.inv(W) @ S; Hc /= Hc[2, 2]
    print(R0 + f, round(float(cc), 4), [round(float(v), 6) for v in Hc.ravel()], flush=True)
