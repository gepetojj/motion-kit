# Per-frame fit of the modal box's edges (world of frame 388) to match the edges measured in the reference,
# given the content's homography. Usage: boxfit.py hom.json out.json  -> {f0, v: [[dL, dT, dR, dB], ...]}
import sys, json, cv2, numpy as np
from scipy.signal import savgol_filter
Hj = json.load(open(sys.argv[1])); out = sys.argv[2]
def sc(Hm, p): q = Hm @ np.array([p[0], p[1], 1.0]); return q[:2] / q[2]
cap = cv2.VideoCapture('work/reference.mp4'); X0, Y0, X1, Y1 = 168, 222, 1752, 852
Rs = list(range(389, 472)); D = []
for R in Rs:
    cap.set(cv2.CAP_PROP_POS_FRAMES, R); L = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(float)
    Hm = np.array(Hj['v'][R - Hj['f0']]).reshape(3, 3); Hi = np.linalg.inv(Hm)
    col = L[:, 700:760].mean(1); dk = np.nonzero(col < 22)[0]; row = L[600:640, :].mean(0); dkx = np.nonzero(row < 22)[0]
    d = [np.nan] * 4
    wx = sc(Hi, (730, 540))[0]; wy = sc(Hi, (900, 620))[1]
    # local screen/world scale in x and y
    sx = sc(Hm, (wx + 1, wy))[0] - sc(Hm, (wx, wy))[0]; sy = sc(Hm, (wx, wy + 1))[1] - sc(Hm, (wx, wy))[1]
    if len(dk):
        top, bot = dk.min() - 0.5, dk.max() + 0.5
        pt, pb = sc(Hm, (wx, Y0))[1], sc(Hm, (wx, Y1))[1]
        if 2 < top: d[1] = (top - pt) / sy
        if bot < 1077 and R <= 456: d[3] = (bot - pb) / sy
    if len(dkx):
        lft, rgt = dkx.min() - 0.5, dkx.max() + 0.5
        pl, pr = sc(Hm, (X0, wy))[0], sc(Hm, (X1, wy))[0]
        if lft > 2: d[0] = (lft - pl) / sx
        if rgt < 1917: d[2] = (rgt - pr) / sx
    D.append(d)
D = np.array(D, float); idx = np.arange(len(Rs))
for j in range(4):
    ok = ~np.isnan(D[:, j]) & (np.abs(D[:, j]) < 40)
    D[:, j] = np.interp(idx, idx[ok], D[ok, j]) if ok.sum() else 0
Ds = savgol_filter(D, 9, 2, axis=0)
for i in range(0, len(Rs), 4): print(Rs[i], np.round(D[i], 1).tolist(), np.round(Ds[i], 1).tolist())
json.dump({'f0': 389, 'v': [[round(float(v), 2) for v in r] for r in Ds]}, open(out, 'w'))
