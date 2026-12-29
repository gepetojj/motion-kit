# [S6] Exports the flying "own" for Remotion: per frame and letter, 3x3 homography (world of frame 1390 -> screen), gaussian
# blur (sigma x, sigma y, screen px) and white. 1374–1389: global model (fly2b.json); 1390–1419: one per letter (fly3.json).
# A letter with blur > BMAX is not drawn (it stays with the ground mesh, which holds wide blurs well).
# Usage: owndata_s6.py out.json
import sys, json, numpy as np
sys.path.insert(0, 'tools')
from flyfit3_s6 import G, CEN, Hl, NL
from flyfit_s6 import SIZE, TR, X0, BASE, WG
BMAX = 50
f2 = json.load(open('full/s6/fly2b.json')); f3 = json.load(open('full/s6/fly3.json'))
XE, YE = 972.5, 562.5
def Hg(p):
    s, cx, cy, px, py = p[:5]
    A = np.array([[1, 0, -XE], [0, 1, -YE], [0, 0, 1]], float); P = np.array([[1, 0, 0], [0, 1, 0], [px / 1000, py / 1000, 1]], float)
    return np.array([[s, 0, cx], [0, s, cy], [0, 0, 1]], float) @ P @ A
# extra vertical smear of the entry (grid search, see summary): equivalent sigma y of the box
SY = {1374: 6.0, 1375: 3.5, 1376: 3.5}
out = {'size': SIZE, 'track': TR, 'base': BASE, 'wght': WG, 'letters': [{'ch': 'own'[i], 'x': round(G[i][2], 3)} for i in range(3)], 'f0': 1374, 'frames': []}
for R in range(1374, 1420):
    if R < 1390:
        p = f2[str(R)]; p = p[0] if isinstance(p[0], list) else p
        H = Hg(p); H = H / H[2, 2]; b = max(p[5], 0); wl = p[9]
        fr = {'wl': round(wl, 4), 'L': [[*[round(float(v), 6) for v in H.ravel()], round(b, 2), round(max(b, SY.get(R, b)), 2)]] * 3}
    else:
        p = f3[str(R)]
        if len(p) == 22: p = [*p[0:7], 1, *p[7:14], 1, *p[14:21], 1, p[21]]
        L = []
        for i in range(3):
            q = p[i * NL:(i + 1) * NL]; b = max(q[5], 0)
            if b > BMAX or q[0] <= 0: L.append(None); continue
            H = Hl(q, CEN[i]); H = H / H[2, 2]
            L.append([*[round(float(v), 6) for v in H.ravel()], round(b, 2), round(b, 2)])
        fr = {'wl': round(p[-1], 4), 'L': L}
    out['frames'].append(fr)
json.dump(out, open(sys.argv[1], 'w'))
print(out['letters'], [sum(l is not None for l in f['L']) for f in out['frames']])
