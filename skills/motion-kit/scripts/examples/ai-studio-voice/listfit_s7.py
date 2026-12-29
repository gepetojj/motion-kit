# Per-frame fit of the list's vertical profile (band x 1255–1305, no cursor) with a model of cards painted in order:
# each card = box [c - 74s, c + 74s], white (W = 246) with opacity a, blurred by sigma, over a smooth ground (linear spline).
# Parameters per card: [c, s, a, k(ignored), sigma].
# Usage: listfit_s7.py init.json Ra Rb out.json   (init: {R: [[c, s, L, k, sig], ...]} of a starting frame)
import sys, json, cv2, numpy as np
from scipy.optimize import least_squares
from scipy.special import erf
init, Ra, Rb, out = json.load(open(sys.argv[1])), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
HALF = 74.0
Y = np.arange(1080, dtype=float)
def profile(R):
    im = cv2.imread(f'ref/{R}.png').astype(float); b = im[:, 1255:1305]
    cur = (b[:, :, 0] - b[:, :, 2]) > 40
    cur = cv2.dilate(cur.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
    g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(float)[:, 1255:1305]
    p = np.full(1080, np.nan)
    for y in range(1080):
        v = g[y][~cur[y]]
        if len(v) >= 15: p[y] = v.mean()
    # left edge per row (half height between the ground on the left and the interior at x 700–900)
    G = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(float)
    G = cv2.GaussianBlur(G, (0, 0), 0.8)
    xl = np.full(1080, np.nan)
    for y in range(1080):
        row = G[y, 280:760]; bg = np.median(G[y, 200:280]); lv = np.median(G[y, 700:900])
        if lv - bg < 6: continue
        h = (bg + lv) / 2; idx = np.where(row > h)[0]
        if len(idx) == 0 or idx[0] == 0: continue
        i = idx[0]; xl[y] = 280 + i - 1 + (h - row[i - 1]) / (row[i] - row[i - 1] + 1e-9)
    return p, xl
KN = np.linspace(0, 1079, 10)
def bgbasis():
    B = np.zeros((1080, len(KN)))
    for j in range(len(KN)):
        e = np.zeros(len(KN)); e[j] = 1; B[:, j] = np.interp(Y, KN, e)
    return B
BB = bgbasis()
def masks(cards):
    ms = []
    for c, s, L, k, sg in cards:
        sg = max(abs(sg), 0.4) * np.sqrt(2)
        a, b = c - HALF * s, c + HALF * s
        m = 0.5 * (erf((Y - a) / sg) - erf((Y - b) / sg))
        ms.append(m)
    return ms
def render(cards, bgc):
    p = BB @ bgc
    order = np.argsort([cd[1] for cd in cards], kind='stable')
    ms = masks(cards)
    for i in order:
        c, s, L, k, sg = cards[i]
        col = L + k * (Y - c) / 100
        p = p * (1 - ms[i]) + col * ms[i]
    return p
W0 = 246.0
def fit(pp, cards):
    p, xl = pp
    n = len(cards); ok = np.isfinite(p)
    def unpack(x): return [[x[4 * i], x[4 * i + 1], x[4 * i + 2], 0.0, x[4 * i + 3]] for i in range(n)]
    def model(cs):
        ms = masks(cs); order = np.argsort([cd[1] + 0.001 * cd[2] for cd in cs], kind='stable')
        keep = np.ones(1080); fg = np.zeros(1080)
        for i in order:
            a = cs[i][2] * ms[i]
            fg = fg * (1 - a) + W0 * a; keep = keep * (1 - a)
        return keep, fg
    def res(x):
        cs = unpack(x); keep, fg = model(cs)
        A = BB * keep[:, None]
        bgc = np.linalg.lstsq(A[ok], (p - fg)[ok], rcond=None)[0]
        r = (A @ bgc + fg - p)[ok]
        # width: left edge measured in the interior of each card where it is the top one
        rw = []
        top = np.full(1080, -1); zs = np.full(1080, -1e9)
        for i, cd in enumerate(cs):
            a0, b0 = int(cd[0] - 74 * cd[1] * 0.6), int(cd[0] + 74 * cd[1] * 0.6)
            z = cd[1] + 0.001 * cd[2]
            for y in range(max(0, a0), min(1080, b0)):
                if z > zs[y]: zs[y] = z; top[y] = i
        for i, cd in enumerate(cs):
            ys = np.where(top == i)[0]; v = xl[ys]; v = v[np.isfinite(v)]
            rw.append(4.0 * (959.5 - 459 * cd[1] - np.median(v)) if (len(v) >= 6 and cd[2] > 0.04) else 0.0)
        return np.concatenate([r, 0.05 * np.diff(bgc, 2), rw])
    x0 = np.array([v for cd in cards for v in (cd[0], cd[1], cd[2], cd[4])], float)
    lo, hi = [], []
    for c, s, a, k, sg in cards:
        lo += [c - 120, 0.85, 0.0, 0.3]; hi += [c + 120, 1.35, 1.0, 40]
    x0 = np.clip(x0, np.array(lo) + 1e-6, np.array(hi) - 1e-6)
    r = least_squares(res, x0, bounds=(lo, hi), x_scale=[30, 0.03, 0.05, 2] * n, max_nfev=150, diff_step=1e-3)
    return unpack(r.x), float(np.sqrt(np.mean(r.fun[:ok.sum()] ** 2)))
start = sorted(init.items())[0]; R0 = int(start[0]); cards0 = start[1]
PITCH = 162.0
res = {}
def visible(c): return -50 < c[0] < 1130
for seq in (range(R0, Rb + 1), range(R0 - 1, Ra - 1, -1)):
    cards = [list(c) for c in cards0]; prev = None
    for R in seq:
        p = profile(R)
        pred = [list(c) for c in cards]
        if prev is not None:
            for i in range(len(cards)): pred[i][0] += cards[i][0] - prev[i][0]
        vis = [i for i in range(len(pred)) if visible(pred[i])]
        fitted, e = fit(p, [pred[i] for i in vis])
        new = [list(c) for c in pred]
        for j, i in enumerate(vis): new[i] = fitted[j]
        # cards off screen: position from the nearest visible neighbour
        for i in range(len(new)):
            if i in vis: continue
            js = sorted(vis, key=lambda j: abs(j - i))
            if js:
                j = js[0]; new[i][0] = new[j][0] + (i - j) * PITCH; new[i][1] = 1.0
        prev = cards; cards = new
        res[R] = dict(cards=[[round(v, 3) for v in c] for c in cards], vis=vis, rmse=round(e, 2))
        print(R, 'rmse %.2f' % e, ' '.join(('%.1f/%.3f/%.3f/%.1f' % (c[0], c[1], c[2], abs(c[4]))) if i in vis else '-' for i, c in enumerate(cards)), flush=True)
json.dump(res, open(out, 'w'))
