# S5: fits θ, ty, tz (f = 2739.1) of the panel in frames 895–900 from the dark silhouette (top at the centre and side edges).
import numpy as np, cv2, json
from scipy.optimize import least_squares
f = 2739.1
def proj(th, ty, tz, pts, tx=0):
    X = pts[:, 0] - 960; Y = pts[:, 1] - 540; c, s = np.cos(th), np.sin(th)
    return np.stack([960 + f * (X + tx) / (Y * s + tz), 540 + f * (Y * c + ty) / (Y * s + tz)], 1)
def inv_y(th, ty, tz, wx, sy):
    # point of the vertical edge x=wx on screen row sy: solves Y
    c, s = np.cos(th), np.sin(th)  # sy-540 = f*(Y c + ty)/(Y s + tz)
    k = sy - 540; Y = (k * tz - f * ty) / (f * c - k * s)
    return proj(th, ty, tz, np.array([[wx, Y + 540]]))[0, 0]
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, 895); out = {}
for R in range(895, 901):
    fr = c.read()[1].astype(float); g = fr.mean(2); ch = fr.max(2) - fr.min(2)
    dark = ((ch < 40) & (g < 60)).astype(float); dark = cv2.GaussianBlur(dark, (0, 0), 2) > 0.5
    col = dark[:, 960]; top = next(y for y in range(1080) if col[y:y + 6].all())
    rows = [y for y in (top + 60, top + 200, 800, 900, 1000, 1060) if y < 1075]
    L = [(y, np.where(dark[y])[0].min()) for y in rows]; Rr = [(y, np.where(dark[y])[0].max()) for y in rows]
    def res(p):
        th, ty, tz = p
        e = [proj(th, ty, tz, np.array([[960, -703.0]]))[0, 1] - top]
        e += [inv_y(th, ty, tz, 171.6, y) - x for y, x in L] + [inv_y(th, ty, tz, 1750.4, y) - x for y, x in Rr]
        return np.array(e)
    r = least_squares(res, [-0.4, 800, 2550]); out[R] = r.x.tolist()
    print(R, 'th %.4f ty %.1f tz %.1f' % tuple(r.x), 'res', np.round(r.fun, 1))
json.dump(out, open('full/s5/plane_sil.json', 'w'))
