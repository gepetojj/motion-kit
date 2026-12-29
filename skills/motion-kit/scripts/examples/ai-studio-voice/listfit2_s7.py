# List of block B, version 2: per frame, starts the cards from the band detection (not depending on the previous frame),
# links identity by order and continuity, and fits the profile model (white card W with opacity a and blur
# sigma, painted by scale; spline ground; all multiplied by the darkening of the top VIG(y), measured in block D).
# Usage: listfit2_s7.py Ra Rb anchor_idx anchor_c out.json   (anchor: in frame Ra, the card of index idx has its centre at ~c)
import sys, json, cv2, numpy as np
from scipy.optimize import least_squares
from scipy.special import erf
from scipy.signal import find_peaks
sys.path.insert(0, '../../tools')
Ra, Rb, IA, CA, out = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
step = -1 if Rb < Ra else 1
Y = np.arange(1080, dtype=float); W0 = 246.0
VY = [0, 12, 22, 32, 42, 52, 62, 72, 82, 92, 102, 112, 122, 132, 142, 152, 162, 172, 182, 192, 202, 212, 222, 232, 242, 252, 262, 272, 282, 292, 302, 312, 322, 332, 342, 352, 362, 372, 392, 420, 1080]
VF = [52, 52, 58, 64, 70, 77, 84, 90, 98, 104, 111, 119, 126, 133, 140, 147, 154, 161, 168, 175, 180, 186, 192, 197, 203, 207, 211, 215, 219, 222, 226, 229, 232, 234, 236, 238, 239, 241, 242.5, 243, 243]
VIG = np.interp(Y, VY, VF) / 243.0
KN = np.linspace(0, 1079, 10)
BB = np.stack([np.interp(Y, KN, np.eye(len(KN))[j]) for j in range(len(KN))], 1)
def profile(R):
    im = cv2.imread(f'ref/{R}.png'); b = im[:, 1255:1305].astype(int)
    cur = (b[:, :, 0] - b[:, :, 2]) > 40
    cur = cv2.dilate(cur.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
    G = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(float), (0, 0), 0.8)
    g = G[:, 1255:1305]
    p = np.array([g[y][~cur[y]].mean() if (~cur[y]).sum() >= 15 else np.nan for y in range(1080)])
    xl = np.full(1080, np.nan)
    for y in range(1080):
        row = G[y, 280:760]; bg = np.median(G[y, 200:280]); lv = np.median(G[y, 700:900])
        if lv - bg < 6: continue
        h = (bg + lv) / 2; idx = np.where(row > h)[0]
        if len(idx) == 0 or idx[0] == 0: continue
        i = idx[0]; xl[y] = 280 + i - 1 + (h - row[i - 1]) / (row[i] - row[i - 1] + 1e-9)
    return p, xl
def detect(p, xl):
    q = p / VIG
    q = np.where(np.isfinite(q), q, np.nanmedian(q))
    v, _ = find_peaks(-q, prominence=3, distance=30)
    d = np.gradient(q); s, _ = find_peaks(np.abs(d), height=25, distance=20)
    cuts = sorted(set(v) | set(s)); m = []
    for c in cuts:
        if m and c - m[-1] < 12: m[-1] = (m[-1] + c) // 2
        else: m.append(int(c))
    edges = [0] + m + [1079]; bands = []
    for a, b in zip(edges[:-1], edges[1:]):
        if b - a < 60: continue
        seg = q[a:b]; lv = np.median(seg[len(seg) // 4:3 * len(seg) // 4]); lo = min(q[a], q[b])
        if lv - lo < 4: continue
        xs = xl[a + (b - a) // 3: b - (b - a) // 3]; xs = xs[np.isfinite(xs)]
        s = (959.5 - np.median(xs)) / 459 if len(xs) > 4 else 1.0
        bands.append([(a + b) / 2, float(np.clip(s, 0.9, 1.3)), float(np.clip((lv - lo) / (W0 - lo), 0.01, 1)), 0, 2.0])
    return bands
def masks(cs):
    return [0.5 * (erf((Y - (c - 74 * s)) / (max(abs(sg), .4) * 1.4142)) - erf((Y - (c + 74 * s)) / (max(abs(sg), .4) * 1.4142))) for c, s, a, k, sg in cs]
def fit(pp, cards):
    p, xl = pp; n = len(cards); ok = np.isfinite(p)
    def unpack(x): return [[x[4 * i], x[4 * i + 1], x[4 * i + 2], 0.0, x[4 * i + 3]] for i in range(n)]
    def res(x):
        cs = unpack(x); ms = masks(cs); order = np.argsort([cd[1] + 0.001 * cd[2] for cd in cs], kind='stable')
        keep = np.ones(1080); fg = np.zeros(1080)
        for i in order:
            a = cs[i][2] * ms[i]; fg = fg * (1 - a) + W0 * a; keep = keep * (1 - a)
        A = BB * (keep * VIG)[:, None]; f2 = fg * VIG
        bgc = np.linalg.lstsq(A[ok], (p - f2)[ok], rcond=None)[0]
        r = (A @ bgc + f2 - p)[ok]
        top = np.full(1080, -1); zs = np.full(1080, -1e9); rw = []
        for i, cd in enumerate(cs):
            z = cd[1] + 0.001 * cd[2]
            for y in range(max(0, int(cd[0] - 44 * cd[1])), min(1080, int(cd[0] + 44 * cd[1]))):
                if z > zs[y]: zs[y] = z; top[y] = i
        for i, cd in enumerate(cs):
            vv = xl[np.where(top == i)[0]]; vv = vv[np.isfinite(vv)]
            rw.append(4.0 * (959.5 - 459 * cd[1] - np.median(vv)) if (len(vv) >= 6 and cd[2] > 0.04) else 0.0)
        order_pen = [3.0 * min(0, (cs[i + 1][0] - cs[i][0]) - 120) for i in range(n - 1)]
        return np.concatenate([r, 0.05 * np.diff(bgc, 2), rw, order_pen])
    x0 = np.array([v for cd in cards for v in (cd[0], cd[1], cd[2], cd[4])], float)
    lo, hi = [], []
    for c, s, a, k, sg in cards: lo += [c - 90, 0.85, 0.0, 0.3]; hi += [c + 90, 1.35, 1.0, 40]
    x0 = np.clip(x0, np.array(lo) + 1e-6, np.array(hi) - 1e-6)
    r = least_squares(res, x0, bounds=(lo, hi), x_scale=[30, 0.03, 0.05, 2] * n, max_nfev=120, diff_step=1e-3)
    return unpack(r.x), float(np.sqrt(np.mean(r.fun[:ok.sum()] ** 2)))
res = {}; prev = None; prev2 = None
for R in range(Ra, Rb + step, step):
    pp = profile(R); bands = detect(*pp)
    if prev is None:
        j = int(np.argmin([abs(b[0] - CA) for b in bands])); ids = [IA + k - j for k in range(len(bands))]
    else:
        # prediction from velocity; identity = nearest predicted card, keeping the order
        pred = {i: prev[i][0] + ((prev[i][0] - prev2[i][0]) if prev2 and i in prev2 else 0) for i in prev}
        best = None
        for off in range(-4, 5):
            ids_ = [k + off for k in range(len(bands))]
            # identity shift that minimises the distance (only cards with a prediction)
            for base in sorted(pred):
                pass
            break
        # align by the brightest band or by the one with the least error
        cand = []
        for base in range(min(pred) - 3, max(pred) + 4):
            ids_ = [base + k for k in range(len(bands))]
            e = [abs(bands[k][0] - pred[i]) for k, i in enumerate(ids_) if i in pred]
            if e: cand.append((np.mean(np.minimum(e, 200)) + 50 * (len(bands) - len(e)) / max(1, len(bands)), base))
        ids = [min(cand)[1] + k for k in range(len(bands))]
    cards = [list(b) for b in bands]
    if prev is not None:
        for k, i in enumerate(ids):
            if i in prev: cards[k][4] = prev[i][4]
    fitted, e = fit(pp, cards)
    cur = {i: fitted[k] for k, i in enumerate(ids)}
    prev2, prev = prev, cur
    res[R] = dict(ids=ids, cards=[[round(v, 3) for v in c] for c in fitted], rmse=round(e, 2))
    print(R, 'rmse %.2f' % e, ' '.join(f'{i}:{c[0]:.0f}/{c[1]:.3f}/{c[2]:.2f}/{abs(c[4]):.1f}' for i, c in zip(ids, fitted)), flush=True)
json.dump(res, open(out, 'w'))
