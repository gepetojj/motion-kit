# S5 block C: camera of the wave per frame: centre line (y), spacing (k) and phase (x of bar 0) from the bars.
import cv2, numpy as np, json, sys
cap = cv2.VideoCapture('work/reference.mp4'); a, b = int(sys.argv[1]), int(sys.argv[2])
res = {}
for R in range(a, b + 1):
    cap.set(1, R); g = cap.read()[1].astype(np.float32); L = g.max(2)
    hp = L - cv2.GaussianBlur(L, (0, 0), 25)
    # centre line: vertical profile of the highlight, in the central band
    xs0, xs1 = 500, 1400
    prof = np.clip(hp[:, xs0:xs1], 0, None).mean(1)
    yc = int(np.argmax(cv2.GaussianBlur(prof.reshape(-1, 1), (1, 0), 3).ravel()))
    row = np.clip(hp[max(yc - 6, 0):yc + 7, :], 0, None).mean(0)
    # spacing: peak of the spectrum between 20 and 80 px
    x = np.arange(1920); best = None
    for k in np.arange(20, 130, 0.05):
        z = (row * np.exp(-2j * np.pi * x / k)).sum(); v = abs(z)
        if best is None or v > best[0]: best = (v, k, z)
    v, k, z = best
    ph = (-np.angle(z) / (2 * np.pi)) * k  # x of one bar (mod k)
    x0 = ph + k * np.round((960 - ph) / k)  # bar nearest to 960
    res[R] = [round(float(yc), 1), round(float(k), 3), round(float(x0), 2), round(float(v / row.sum()), 3)]
    print(R, res[R], flush=True)
json.dump(res, open(sys.argv[3], 'w'))
