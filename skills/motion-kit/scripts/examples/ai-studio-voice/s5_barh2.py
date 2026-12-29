# S5 block C: top/bottom of each bar (half height) per frame, with x_n(t) = xc + (poly(n) - xc) * scale(t).
import cv2, numpy as np, json
P = json.load(open('full/s5/barpos.json')); poly = np.array(P['poly']); XC = 959.15
K = {int(k): v for k, v in P['k'].items()}
K.update({1119: 10.0, 1120: 22.6, 1121: 35.7, 1122: 46.0})
def scale(R): return 1.0 if R >= 1150 else K[R] / 57.4
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, 1119); res = {}
for R in range(1119, 1299):
    g = c.read()[1].astype(float).max(2); row = []; sc = scale(R)
    for n in range(-17, 18):
        x = XC + (np.polyval(poly, n) - XC) * sc; xi = int(round(x))
        if xi < 8 or xi > 1911: row.append(None); continue
        col = g[200:900, xi - 3:xi + 4].mean(1); bg = np.median(np.concatenate([g[200:900, max(0, xi - 28)], g[200:900, min(1919, xi + 28)]]))
        pk = col.max(); j = int(np.argmax(col))
        if pk - bg < 30: row.append([round(float(x), 1), 0, 0, round(float(pk - bg), 1)]); continue
        half = bg + (pk - bg) / 2; t = j
        while t > 0 and col[t] > half: t -= 1
        bt = j
        while bt < len(col) - 1 and col[bt] > half: bt += 1
        ft = t + (half - col[t]) / (col[t + 1] - col[t] + 1e-6); fb = bt - 1 + (col[bt - 1] - half) / (col[bt - 1] - col[bt] + 1e-6)
        row.append([round(float(x), 1), round(200 + ft, 1), round(200 + fb, 1), round(float(pk - bg), 1)])
    res[R] = row
json.dump(res, open('full/s5/barh2.json', 'w'))
yc = {R: np.median([(v[1] + v[2]) / 2 for v in row if v and v[1] > 0] or [0]) for R, row in res.items()}
print(' '.join(f'{R}:{yc[R]:.0f}' for R in sorted(yc) if R % 3 == 0 or R > 1280))
