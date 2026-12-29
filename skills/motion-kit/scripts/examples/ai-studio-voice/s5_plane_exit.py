# S5: exit of the panel (984–994): fits θ, ty, tz, tx (f = 2739.1) from the dark silhouette: bottom edge at the centre and side edges.
import numpy as np, cv2, json, sys
from scipy.optimize import least_squares
f = 2739.1
def proj(th, ty, tz, tx, pts):
    X = pts[:, 0] - 960; Y = pts[:, 1] - 540; c, s = np.cos(th), np.sin(th)
    return np.stack([960 + f * (X + tx) / (Y * s + tz), 540 + f * (Y * c + ty) / (Y * s + tz)], 1)
def xat(th, ty, tz, tx, wx, sy):
    c, s = np.cos(th), np.sin(th); k = sy - 540; Y = (k * tz - f * ty) / (f * c - k * s)
    return proj(th, ty, tz, tx, np.array([[wx, Y + 540]]))[0, 0]
a, b = int(sys.argv[1]), int(sys.argv[2])
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, a); out = {}; p0 = [0.0, -40, 2740, 0]
for R in range(a, b + 1):
    fr = c.read()[1].astype(float); g = fr.mean(2); ch = fr.max(2) - fr.min(2)
    dark = ((ch < 40) & (g < 40)).astype(float); dark = cv2.GaussianBlur(dark, (0, 0), 2) > 0.5
    xc = int(np.median(np.where(dark[5])[0])) if dark[5].any() else 960
    col = dark[:, xc]; bot = max(y for y in range(1074) if col[y - 6:y].all()) if col[:400].any() else None
    rows = [y for y in (5, 30, bot - 80, bot - 30) if 0 <= y < bot - 20]
    L = [(y, np.where(dark[y])[0].min()) for y in rows]; Rr = [(y, np.where(dark[y])[0].max()) for y in rows]
    def res(p):
        th, ty, tz, tx = p; e = [proj(th, ty, tz, tx, np.array([[xc + 0.0, 783.0]]))[0, 1] - bot]
        e += [xat(th, ty, tz, tx, 171.6, y) - x for y, x in L] + [xat(th, ty, tz, tx, 1750.4, y) - x for y, x in Rr]
        return np.array(e)
    r = least_squares(res, p0); out[R] = r.x.tolist(); p0 = r.x
    print(R, 'bot', bot, 'th %.4f ty %.1f tz %.1f tx %.1f' % tuple(r.x), 'res', np.round(r.fun, 1))
json.dump(out, open('full/s5/plane_exit.json', 'w'))
