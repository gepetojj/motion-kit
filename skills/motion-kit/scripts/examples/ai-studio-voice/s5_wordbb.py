# S5 D: ink box of each word (ref x mine) in clean frames -> corrections per word (dx, dy, scale by height, width).
import cv2, json, numpy as np, sys
D = json.load(open('../video/src/clone/data/s5d.json'))
a = cv2.VideoCapture('work/reference.mp4'); b = cv2.VideoCapture('../video/out/clone-s5/render.mp4')
def fr(c, n): c.set(1, n); return c.read()[1].max(2).astype(np.float32)
def bb(P, thr):
    m = P > thr
    if not m.any(): return None
    ys, xs = np.nonzero(m)
    # subpixel edges from the coverage sum of the extreme rows/columns
    return np.array([xs.min(), xs.max() + 1, ys.min(), ys.max() + 1], float)
for R in [int(x) for x in sys.argv[1].split(',')]:
    A = fr(a, R); B = fr(b, R - 895); out = []
    ws = D['frames'][R - D['f0']]
    for k, w in enumerate(ws):
        t, x, base, s = w[:4]; x0, x1 = int(x - 0.05 * s), int(x + 0.62 * s * len(t) + 0.15 * s); y0, y1 = int(base - 0.8 * s), int(base + 0.25 * s)
        # crop without touching the neighbours: limited by the neighbours on the same line
        for j, v in enumerate(ws):
            if j != k and abs(v[2] - base) < 0.3 * s:
                if v[1] > x: x1 = min(x1, int(v[1] - 0.02 * s))
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, 1920), min(y1, 1080)
        thr = 0.5 * max(A[y0:y1, x0:x1].max(), 1)
        ra, rb = bb(A[y0:y1, x0:x1], thr), bb(B[y0:y1, x0:x1], thr)
        if ra is None or rb is None: continue
        d = rb - ra
        out.append(f"{t}:L{d[0]:+.0f} R{d[1]:+.0f} T{d[2]:+.0f} B{d[3]:+.0f} (w{ra[1]-ra[0]:.0f} h{ra[3]-ra[2]:.0f})")
    print(R, ' | '.join(out))
