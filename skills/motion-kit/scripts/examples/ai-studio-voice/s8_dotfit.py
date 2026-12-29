# S8: the caption's small ball: fits per frame (dx, dy, sigma, a) with template = the ball of frame 2500 (minus the ground).
# ref ≈ plane + a·blur_sigma(shifted template). Usage: s8_dotfit.py Ra Rb
import sys, json, cv2, numpy as np
S8 = 'work/scratch/s8'
F = 'work/marketing/motion/study/full/s8/'
g0 = cv2.imread(f'{S8}/ref/2500.png').astype(np.float32)
T = g0[670:730, 447:507].mean(2); T = T - np.median(np.r_[T[:6].ravel(), T[-6:].ravel()]); T[T < 0] = 0
big = np.zeros((400, 200), np.float32); big[170:230, 70:130] = T  # template in a large field, centre (100, 200) = (477, 700)
out = {}
for R in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
    g = cv2.imread(f'{S8}/ref/{R}.png').astype(np.float32).mean(2)
    best = None
    for s in [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22]:
        b = cv2.GaussianBlur(big, (0, 0), s) if s else big
        for dy in np.arange(-6, 100, 1.0):
            # fixed window y 620–900 (the error has to be comparable between dy): template placed with its centre at 700 + dy
            sub = g[620:900, 417:507].ravel()
            M = np.zeros((280, 90), np.float32); c0 = int(700 + dy) - 620
            src = b[200 - 60:200 + 60, 40:130]; lo, hi = max(0, c0 - 60), min(280, c0 + 60)
            M[lo:hi] = src[lo - (c0 - 60):hi - (c0 - 60)]; M = M.ravel()
            yy, xx = np.mgrid[0:280, 0:90]; X = np.column_stack([np.ones(M.size), xx.ravel(), yy.ravel(), M])
            c, *_ = np.linalg.lstsq(X, sub, rcond=None); e = float(np.mean((X @ c - sub) ** 2))
            if best is None or e < best[0]: best = (e, dy, s, float(c[3]))
    out[R] = [best[1], best[2], round(best[3], 3), round(best[0], 1)]; print(R, out[R], flush=True)
json.dump(out, open(F + f'dotfit_{sys.argv[1]}_{sys.argv[2]}.json', 'w'))
