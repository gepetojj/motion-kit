# S5: height of each bar (half height of the profile of the bar's central column) per frame, with a fixed camera (x = xc + k*n).
# Usage: s5_barh.py a b xc k nmin nmax out.json   (xc = centre of bar 0)
import cv2, numpy as np, json, sys
a, b, xc, k, n0, n1, out = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, a); res = {}
for R in range(a, b + 1):
    g = c.read()[1].astype(float).max(2); row = []
    for n in range(n0, n1 + 1):
        x = int(round(xc + k * n))
        if x < 8 or x > 1911: row.append([0, 0, 0]); continue
        col = g[300:760, x - 3:x + 4].mean(1); bg = np.median(np.concatenate([g[300:760, max(0, x - 30)], g[300:760, min(1919, x + 30)]]))
        pk = col.max(); j = int(np.argmax(col))
        if pk - bg < 25: row.append([0, 0, round(float(pk - bg), 1)]); continue
        half = bg + (pk - bg) / 2
        t = j
        while t > 0 and col[t] > half: t -= 1
        bt = j
        while bt < len(col) - 1 and col[bt] > half: bt += 1
        # subpixel
        ft = t + (half - col[t]) / (col[t + 1] - col[t] + 1e-6); fb = bt - 1 + (col[bt - 1] - half) / (col[bt - 1] - col[bt] + 1e-6)
        row.append([round(300 + ft, 1), round(300 + fb, 1), round(float(pk - bg), 1)])
    res[R] = row
json.dump({'n0': n0, 'xc': xc, 'k': k, 'f': res}, open(out, 'w'))
