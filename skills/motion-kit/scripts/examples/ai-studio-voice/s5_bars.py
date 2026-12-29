# S5: tracks the bars of the waveform (1120–1300): per frame, centre of the line (y), spacing and phase (x of the bar
# nearest to 960) by linear fit of the column peaks; then the height of each bar (half height of the vertical profile).
import cv2, numpy as np, json, sys
from scipy.signal import find_peaks
a, b = int(sys.argv[1]), int(sys.argv[2])
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, a); out = {}
for R in range(a, b + 1):
    f = c.read()[1].astype(float); g = f.max(2)
    band = g[380:720, 500:1420]; prof = band.mean(1); yc = 380 + int(np.argmax(cv2.GaussianBlur(prof.reshape(-1, 1), (0, 0), 6).ravel()))
    row = g[yc - 4:yc + 5].mean(0); hp = row - cv2.GaussianBlur(row.reshape(1, -1), (0, 0), 25).ravel()
    p, pr = find_peaks(hp, distance=20, prominence=10)
    p = p[(p > 500) & (p < 1420)]
    if len(p) < 4: out[R] = None; print(R, 'poucos picos'); continue
    sp = np.median(np.diff(p)); idx = np.round((p - p[0]) / sp); A = np.vstack([np.ones_like(idx), idx]).T
    # subpixel by centroid
    ps = []
    for q in p:
        w = np.clip(hp[q - 6:q + 7], 0, None); ps.append(q - 6 + (np.arange(13) * w).sum() / max(w.sum(), 1e-6))
    x0, k = np.linalg.lstsq(A, np.array(ps), rcond=None)[0]
    # phase: x of the bar nearest to 960
    n = np.round((960 - x0) / k); xc = x0 + n * k
    out[R] = [round(float(yc), 1), round(float(k), 3), round(float(xc), 2)]
    print(R, out[R], 'n', len(p))
json.dump(out, open('full/s5/bars_cam.json', 'w'))
