# [S6] Blue-white light that fills the card (1448–1466): colour ramp as a function of intensity (measured from the pixels) and profile per frame
# t(x, y) = peak * Phi((x - xl)/sl) * (1 - Phi((x - xr)/sr)) * (1 - k * ((y - yc)/(h/2))^2), fitted to the rows without text.
# Usage: light_s6.py out.json   (reads the frames in $SP/ref)
import sys, json, cv2, numpy as np
from scipy.optimize import least_squares
from scipy.stats import norm
SP = 'work/scratch/s6/ref/'
# card box per frame (measured): x0, x1, y0, y1
BOX = {1448: (217, 1796, 423, 651.5), 1449: (265, 1701, 435, 642), 1450: (312, 1607, 446, 633), 1451: (315, 1601, 447, 632)}
for R in range(1452, 1467): BOX[R] = (309.3, 1607.2, 444.5, 634.5)
pix = []
for R in range(1448, 1467):
    c = cv2.imread(f'{SP}{R}.png').astype(np.float32)[:, :, ::-1]
    x0, x1, y0, y1 = BOX[R]; pix.append(c[int(y0) + 12:int(y1) - 12:3, int(x0) + 30:int(x1) - 30:3].reshape(-1, 3))
pix = np.concatenate(pix); s = pix.sum(1)
bins = np.linspace(0, 765, 34); ramp = []
for i in range(len(bins) - 1):
    m = (s >= bins[i]) & (s < bins[i + 1])
    ramp.append(np.median(pix[m], 0).tolist() if m.sum() > 20 else None)
# fill the gaps by interpolation
idx = [i for i, r in enumerate(ramp) if r is not None]; R_ = np.array([ramp[i] for i in idx])
ramp = [[float(np.interp(i, idx, R_[:, k])) for k in range(3)] for i in range(len(ramp))]
ramp[0] = [1.5, 1.5, 2.0]
print('ramp', [[round(v) for v in r] for r in ramp[::3]])
def tsum(c): return c.sum(-1) / 765.0
res = {'ramp': [[round(v, 1) for v in r] for r in ramp], 'frames': {}}
prev = None
for R in range(1448, 1467):
    c = cv2.imread(f'{SP}{R}.png').astype(np.float32)[:, :, ::-1]
    x0, x1, y0, y1 = BOX[R]; yc, hh = (y0 + y1) / 2, (y1 - y0) / 2
    ys = np.r_[np.arange(int(y0) + 14, int(y0) + 44, 4), np.arange(int(y1) - 40, int(y1) - 12, 4)]
    xs = np.arange(int(x0) + 6, int(x1) - 6, 4)
    # drop the icon/text columns (pause and bin in the top/bottom rows? text only in the middle): the chosen rows avoid the text
    T = tsum(c[np.ix_(ys, xs)])
    def model(p):
        pk, xl, xr, sl, sr, k = p
        P = pk * norm.cdf((xs - xl) / abs(sl)) * (1 - norm.cdf((xs - xr) / abs(sr)))
        V = 1 - k * ((ys - yc) / hh) ** 2
        return np.clip(V[:, None] * P[None, :], 0, 1.2)
    p0 = prev if prev is not None else [1.0, 450, 1000, 120, 150, 0.4]
    r = least_squares(lambda p: (model(p) - np.clip(T, 0, 1)).ravel(), p0, x_scale=[0.1, 30, 30, 20, 20, 0.05])
    prev = r.x; res['frames'][R] = [round(float(v), 3) for v in r.x]
    print(R, np.round(r.x, 2), round(float(np.abs(r.fun).mean() * 255), 2))
json.dump(res, open(sys.argv[1], 'w'))
