# Joins two homographies (a until 'cut', b after it) and corrects the x/y scale about the header to match the left
# and bottom edges of the modal box measured in the reference. Usage: homfix.py a.json b.json cut out.json
import sys, json, cv2, numpy as np
from scipy.signal import savgol_filter
A, B, cut, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), int(sys.argv[3]), sys.argv[4]
def H(t, R): return np.array(t['v'][R - t['f0']]).reshape(3, 3)
def sc(Hm, p): q = Hm @ np.array([p[0], p[1], 1.0]); return q[:2] / q[2]
cap = cv2.VideoCapture('work/reference.mp4'); Rs = list(range(388, 472)); K = []
for R in Rs:
    cap.set(cv2.CAP_PROP_POS_FRAMES, R); L = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(float)
    Hm = H(A if R <= cut else B, R); Hi = np.linalg.inv(Hm)
    hx, hy = sc(Hm, (298, 281))
    wx = sc(Hi, (730, 900))[0]; pb = sc(Hm, (wx, 852))[1]; wy = sc(Hi, (400, 620))[1]; pl = sc(Hm, (168, wy))[0]
    col = L[:, 700:760].mean(1); d = np.nonzero(col[100:1075] < 25)[0] + 100; row = L[600:640, :].mean(0); xs = np.nonzero(row < 25)[0]
    rb = d.max() + 0.5 if len(d) else pb; rl = xs.min() - 0.5 if len(xs) else pl
    ky = (rb - hy) / (pb - hy) if abs(pb - hy) > 50 and rb < 1074 and R <= 456 else np.nan
    kx = 1.0 + (rl - pl) / 1000.0 if rl > 1 else np.nan  # store the left edge's deviation (px/1000) in place of kx
    K.append([kx, ky])
K = np.array(K, float)
for j in range(2):  # gaps: hold the last measured value (and 1 before the first)
    last = 1.0
    for i in range(len(K)):
        if np.isnan(K[i, j]) or not (0.95 < K[i, j] < 1.08): K[i, j] = last
        else: last = K[i, j]
Ks = savgol_filter(K, 7, 2, axis=0)
res = []
for i, R in enumerate(Rs):
    Hm = H(A if R <= cut else B, R); hx, hy = sc(Hm, (298, 281)); kx, ky = Ks[i]; tx = (kx - 1.0) * 1000.0
    T = np.array([[1, 0, tx], [0, ky, hy * (1 - ky)], [0, 0, 1]]); H2 = T @ Hm; H2 /= H2[2, 2]
    res.append([round(float(v), 9) for v in H2.ravel()])
    print(R, 'dx %.1f ky %.4f' % ((K[i][0] - 1) * 1000, K[i][1]), 'smooth %.1f %.4f' % (tx, ky))
json.dump({'f0': 388, 'v': res}, open(out, 'w'))
