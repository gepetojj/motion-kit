# [S6] Reveal of the labels "Original voice" (1457–1474) and "Replicated voice" (1587–1608): ratio per column against the final frame,
# fitted to op * clip((xh - x)/w + 0.5, 0, 1) (linear mask of width w, middle at xh). Usage: reveal_s6.py
import json, cv2, numpy as np
from scipy.optimize import least_squares
PG = json.load(open('../video/src/clone/data/s6.json'))['page']
v = cv2.VideoCapture('work/reference.mp4')
def run(base, Ra, Rb, Rf):
    v.set(1, Ra); fr = {}
    for R in range(Ra, Rf + 1):
        a = v.read()[1].astype(np.float32).mean(2)
        if R not in range(Ra, Rb + 1) and R != Rf: continue
        dy = PG['v'][R - PG['f0']][2] - 507.5 + 0.6
        y0 = int(round(base + dy - 36)); fr[R] = a[y0:y0 + 48, 300:760].sum(0)
    F = fr[Rf]; ok = F > 500; xs = 300 + np.arange(460)
    res = {}
    for R in range(Ra, Rb + 1):
        r = fr[R] / np.maximum(F, 1)
        f = lambda p: (p[0] * np.clip((p[1] - xs[ok]) / p[2] + 0.5, 0, 1) - r[ok])
        best = None
        for xh0 in range(300, 800, 40):
            s = least_squares(f, [0.8, xh0, 150], bounds=([0, 150, 20], [1.2, 1100, 600]))
            if best is None or s.cost < best.cost: best = s
        res[R] = [round(float(x), 3) for x in best.x]; print(R, res[R], round(float(best.cost), 3), flush=True)
    return res
out = {'l1': run(406.36, 1457, 1473, 1478), 'l2': run(732.35, 1587, 1607, 1612)}
json.dump(out, open('full/s6/reveal.json', 'w'))
