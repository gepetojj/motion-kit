# [S6] Initial cursor table from the centroid of the blue (rotation and scale fixed), for tools/curfit.py.
# Usage: curinit_s6.py a b rot s out.json
import sys, json, cv2, numpy as np
a, b, rot, s, out = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
P = np.float32([[7, 8], [154, 156.5], [67.5, 159], [7, 215]])
m = np.zeros((300, 300), np.uint8); cv2.fillPoly(m, [np.int32(P + 40)], 1); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)))
ys, xs = np.nonzero(m); Pc = np.array([xs.mean() - 40, ys.mean() - 40])
th = np.radians(rot); Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, a); res = {}
for n in range(a, b + 1):
    f = c.read()[1]; B, G, R = [f[:, :, j].astype(int) for j in range(3)]
    blue = ((B > 150) & (B - R > 80) & (G < 200)).astype(np.uint8)
    k = cv2.connectedComponentsWithStats(blue, 8)
    if k[0] < 2: continue
    i = 1 + int(np.argmax(k[2][1:, 4]))
    if k[2][i][4] < 80: continue
    cs, _ = cv2.findContours((k[1] == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    sil = np.zeros_like(blue); cv2.drawContours(sil, cs, -1, 1, -1); yy, xx = np.nonzero(sil)
    o = np.array([xx.mean(), yy.mean()]) - Rm @ (Pc * s)
    res[n] = [float(o[0]), float(o[1]), s, rot]
ks = sorted(res); json.dump({'f0': ks[0], 'v': [res.get(k, res[max(j for j in ks if j <= k)]) for k in range(ks[0], ks[-1] + 1)]}, open(out, 'w'))
print(len(res), ks[0], ks[-1])
