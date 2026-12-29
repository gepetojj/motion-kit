# S8: runs the dot fit (tools/s8_fit.py) on every frame of a range and saves full/s8/dots/R.npz
# Usage: s8_dotsbatch.py Ra Rb [s1,s2,...]  (with more than one s, picks per frame the one with the least error: blurred frames)
import sys, json, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_dots as sd, s8_fit as sf
OUT = 'work/marketing/motion/study/full/s8/dots'
cur = json.load(open('work/marketing/motion/study/full/s8/cur_ini.json'))
def mask(R):
    m = np.ones((1080, 1920), bool); m[:4] = m[-4:] = False; m[:, :4] = m[:, -4:] = False
    if R <= 2356:
        m[350:740, 470:1450] = False  # button
        c = cur.get(str(min(max(R, 2328), 2348)))
        x, y = (c[0], c[1]) if c else (1300, 850)
        m[int(max(0, y - 80)):int(min(1080, y + 360)), int(max(0, x - 80)):int(min(1920, x + 280))] = False
    if 2370 <= R <= 2590: m[640:965, 430:1540] = False  # caption
    return m
Ra, Rb = int(sys.argv[1]), int(sys.argv[2])
ss = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else [1.4]
import os
for R in range(Ra, Rb + 1):
    if os.path.exists(f"{OUT}/{R}.npz"): continue
    a = sd.load(R); bg = sd.background(a); m = mask(R)
    best = None
    for s in ss:
        D, C, M, res = sf.full(a, m, bg, (0, 1080, 0, 1920), s=s)
        e = float(np.abs(res - M)[m].mean())
        if best is None or e < best[0]: best = (e, s, D, C)
    e, s, D, C = best
    np.savez_compressed(f'{OUT}/{R}.npz', D=D[:, :5], C=C, s=s, e=e)
    print(R, len(D), 's', s, 'error %.2f' % e, flush=True)
