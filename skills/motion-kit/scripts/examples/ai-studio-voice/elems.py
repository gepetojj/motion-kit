# Offset of each element (ink bbox) from the camera, in world coordinates, frame by frame.
# Usage: elems.py cam.json cursor_table.json a b out.json  (elements defined below, in the base frame's world)
import sys, json, cv2, numpy as np
cam = json.load(open(sys.argv[1])); cur = json.load(open(sys.argv[2])); a, b = int(sys.argv[3]), int(sys.argv[4])
EL = json.loads(sys.argv[6]) if len(sys.argv) > 6 else None
REST = {}
c = cv2.VideoCapture('work/reference.mp4'); c.set(cv2.CAP_PROP_POS_FRAMES, a)
res = {k: {} for k in EL}
for n in range(a, b + 1):
    g = cv2.cvtColor(c.read()[1], cv2.COLOR_BGR2GRAY); s, tx, ty = cam[str(min(max(n, int(min(cam, key=int))), int(max(cam, key=int))))][:3]
    cv_ = cur['v'][n - cur['f0']] if cur['f0'] <= n < cur['f0'] + len(cur['v']) else None
    for k, (x0, y0, x1, y1, thr, pad) in EL.items():
        X0, Y0, X1, Y1 = [int(round(v)) for v in (s * (x0 - pad) + tx, s * (y0 - pad) + ty, s * (x1 + pad) + tx, s * (y1 + pad) + ty)]
        if X0 < 0 or Y0 < 0 or X1 > 1920 or Y1 > 1080: continue
        if cv_ is not None:  # cursor on top? skip
            cx, cy, cs = cv_[0], cv_[1], cv_[2]
            if not (cx + 170 * cs < X0 or cx - 20 > X1 or cy + 230 * cs < Y0 or cy - 20 > Y1): continue
        m = g[Y0:Y1, X0:X1] > thr; yy, xx = m.nonzero()
        if len(yy) < 10: continue
        bx0 = (X0 + xx.min() - tx) / s; by0 = (Y0 + yy.min() - ty) / s; bx1 = (X0 + xx.max() - tx) / s; by1 = (Y0 + yy.max() - ty) / s
        res[k][n] = [bx0, by0, bx1, by1]
json.dump(res, open(sys.argv[5], 'w'))
for k, d in res.items():
    ks = sorted(d); print(k, len(ks), ' '.join(f'{n}:{d[n][1]:.1f}/{(d[n][2]-d[n][0]):.0f}' for n in ks[::5]))
