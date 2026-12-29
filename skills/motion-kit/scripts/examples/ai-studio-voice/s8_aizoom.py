# S8: scale and centre of "ai.studio" per frame (2655–2740): template = frame 2740 (at rest), scale search + matchTemplate.
import cv2, json, numpy as np
S8 = 'work/scratch/s8'
F = 'work/marketing/motion/study/full/s8/'
g0 = cv2.imread(f'{S8}/ref/2740.png').astype(np.float32).mean(2)
y0, y1, x0, x1 = 490, 600, 800, 1160; T0 = g0[y0:y1, x0:x1]; c0 = ((x0 + x1) / 2, (y0 + y1) / 2)
out = {}
for R in range(2655, 2741):
    g = cv2.imread(f'{S8}/ref/{R}.png').astype(np.float32).mean(2)
    best = None
    for s in np.arange(0.98, 1.5, 0.004):
        T = cv2.resize(T0, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR)
        r = cv2.matchTemplate(g[380:720, 600:1360], T, cv2.TM_CCOEFF_NORMED); _, mx, _, p = cv2.minMaxLoc(r)
        if best is None or mx > best[0]: best = (mx, s, 600 + p[0] + T.shape[1] / 2, 380 + p[1] + T.shape[0] / 2)
    out[R] = [round(best[1], 4), round(best[2], 1), round(best[3], 1), round(best[0], 3)]
    print(R, out[R], flush=True)
json.dump(out, open(F + 'aizoom.json', 'w'))
