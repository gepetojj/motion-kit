# S5: fits the bar model (24 px rounded core with a colour per bar, depth blur by |x-xf|, additive glow)
# against the reference, with the ground estimated by inpainting outside the bars. Output: parameters.
import cv2, numpy as np, json
from scipy.optimize import minimize
H = json.load(open('full/s5/barh.json')); n0 = H['n0']; XC = 960.1 + 9.0 - 9.0; K = 57.66
cap = cv2.VideoCapture('work/reference.mp4')
Rs = [1200, 1256, 1285]; y0, y1 = 300, 780
refs, bgs, geos = [], [], []
for R in Rs:
    cap.set(1, R); f = cap.read()[1].astype(np.float32)[y0:y1]
    rows = H['f'][str(R)]; m = np.zeros(f.shape[:2], np.uint8); g = []
    for i, (t, b, p) in enumerate(rows):
        n = n0 + i; x = 960.1 + K * n
        if t == 0 and b == 0: t, b = 539 - 12, 539 + 12
        g.append((n, x, t, b)); cv2.rectangle(m, (int(x - 45), int(t - y0 - 45)), (int(x + 45), int(b - y0 + 45)), 255, -1)
    bg = cv2.inpaint(np.clip(f, 0, 255).astype(np.uint8), m, 12, cv2.INPAINT_TELEA).astype(np.float32); bg = cv2.GaussianBlur(bg, (0, 0), 20)
    refs.append(f); bgs.append(bg); geos.append(g)
# colour measured per bar (median of the interior, 1256), interpolated in x
COL = json.load(open('full/s5/barcol.json')) if False else None
def color(x):
    pts = [(95, (15, 162, 66)), (384, (29, 217, 67)), (614, (32, 215, 64)), (729, (62, 213, 52)), (845, (111, 216, 38)), (960, (155, 219, 28)), (1075, (194, 222, 17)), (1133, (213, 223, 10)), (1248, (227, 210, 10)), (1421, (242, 201, 11)), (1594, (250, 206, 30)), (1825, (250, 206, 30))]
    xs = [p[0] for p in pts]; return np.array([np.interp(x, xs, [p[1][c] for p in pts]) for c in range(3)])
W = 1920; Y, X = np.mgrid[0:y1 - y0, 0:W].astype(np.float32)
def core(x, t, b, w=24):
    r = w / 2; yy = np.clip(Y + y0, t + r, b - r); d = np.sqrt((X - x) ** 2 + (Y + y0 - yy) ** 2)
    return np.clip(r + 0.5 - d, 0, 1)
CORES = [[(n, x, core(x, t, b)) for (n, x, t, b) in g] for g in geos]
def model(p, k):
    s0, sa, xf, d, gs, ga, gain = p
    img = np.zeros((y1 - y0, W, 3), np.float32); glow = np.zeros_like(img)
    for n, x, cm in CORES[k]:
        s = s0 + sa * max(0.0, abs(x - xf) - d) / 100
        cc = cv2.GaussianBlur(cm, (0, 0), max(0.3, s)); img += cc[:, :, None] * (color(x)[::-1] * gain)[None, None, :]
    glow = cv2.GaussianBlur(img, (0, 0), max(1, gs)) * ga
    return bgs[k] + img + glow
def loss(p):
    e = 0
    for k in range(len(Rs)): e += np.abs(np.clip(model(p, k), 0, 255) - refs[k]).mean()
    return e / len(Rs)
p0 = [1.5, 4.0, 960, 250, 12, 0.3, 1.0]
r = minimize(loss, p0, method='Nelder-Mead', options={'maxiter': 300, 'xatol': 0.05, 'fatol': 0.01})
print('params s0 sa xf d gs ga gain', np.round(r.x, 3).tolist(), 'loss', round(r.fun, 3), 'loss0', round(loss(p0), 3))
json.dump(r.x.tolist(), open('full/s5/barfit.json', 'w'))
