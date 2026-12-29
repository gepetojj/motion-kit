# [S1] Horizontal offset of crops of the reference from frame to frame (chained), per word: the word's crop in
# frame n (known position) is searched in frame n∓1. Usage: patchtrack_s1.py Ra Rb y0,y1 "x:w,x:w,..." out.json [search=160]
import sys, json, cv2, numpy as np
REF = 'work/scratch/s1/ref'
Ra, Rb = int(sys.argv[1]), int(sys.argv[2]); y0, y1 = [int(v) for v in sys.argv[3].split(',')]
items = [[float(a) for a in s.split(':')] for s in sys.argv[4].split(',')]; out = sys.argv[5]; SR = int(sys.argv[6]) if len(sys.argv) > 6 else 160
rd = lambda n: cv2.cvtColor(cv2.imread(f'{REF}/{n:03d}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
step = 1 if Rb >= Ra else -1; xs = [it[0] for it in items]; res = {Ra: [[round(x, 2), 1.0] for x in xs]}
g = rd(Ra)
for n in range(Ra + step, Rb + step, step):
    g2 = rd(n); row = []
    for i, (x, w) in enumerate(zip(xs, [it[1] for it in items])):
        a, b = int(round(x)), int(round(x + w))
        a2, b2 = max(0, a), min(1920, b)
        if b2 - a2 < 30: row.append([round(x, 2), 0.0]); continue
        T = g[y0:y1, a2:b2]
        sa, sb = max(0, a2 - SR), min(1920, b2 + SR)
        if sb - sa <= T.shape[1] + 2: row.append([round(x, 2), 0.0]); continue
        r = cv2.matchTemplate(g2[y0 - 6:y1 + 6, sa:sb], T, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        dx = 0.0
        if 0 < ml[0] < r.shape[1] - 1: p, q = r[ml[1], ml[0] - 1], r[ml[1], ml[0] + 1]; dx = 0.5 * (p - q) / (p - 2 * mv + q + 1e-9)
        nx = x + (sa + ml[0] + dx - a2)
        xs[i] = float(nx); row.append([round(float(nx), 2), round(float(mv), 3)])
    res[n] = row; g = g2
    print(n, ' '.join(f'{r[0]:.1f}({r[1]:.2f})' for r in row), flush=True)
json.dump({str(k): v for k, v in res.items()}, open(out, 'w'))
