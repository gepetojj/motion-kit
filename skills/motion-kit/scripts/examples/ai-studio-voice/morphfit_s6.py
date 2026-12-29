# [S6] "Replicate voice" bar -> card 2 (1570–1590): per-frame model fitted to the reference at 1/2 resolution, screen coordinates.
#  rounded box (cx, cy, w, h, r)  -> Nelder-Mead outside; inside, linear least squares:
#  interior = bilinear surface NX x NY in the box's coordinates (u, v in 0..1)
#  edge     = band of BW px along the rim, colour by position on the perimeter t (NT hat functions) = conic gradient
#  glow     = the same band (thicker) with its own colours, blurred by sigma (grid), only outside the box; + constant ground
# Cursor and card 1 are left out of the fit. Usage: morphfit_s6.py a b out.json
import sys, json, cv2, numpy as np
from scipy.optimize import minimize
import os
SP = os.environ.get('S6REF', 'work/scratch/s6/ref/')
S6 = json.load(open('../video/src/clone/data/s6.json')); PG = S6['page']; CB = S6['curB']
Q = 2; NX, NY, NT, GW = 9, 4, 24, 6.0
BW = float(os.environ.get('S6BW', '3'))  # edge width; card 2 has ~3.8 px (measured 1586–1616)
X0, X1 = 230, 1690
P = np.float32([[7, 8], [154, 156.5], [67.5, 159], [7, 215]])
def sdf(xx, yy, cx, cy, w, h, r):
    r = min(r, w / 2, h / 2); qx = np.abs(xx - cx) - (w / 2 - r); qy = np.abs(yy - cy) - (h / 2 - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def perim_t(xx, yy, cx, cy, w, h):
    # position on the perimeter (0..1, from the top middle, clockwise) from the nearest point of the rectangle
    dx, dy = xx - cx, yy - cy; a, b = w / 2, h / 2; L = 4 * (a + b)
    tx = np.clip(dx, -a, a); ty = np.clip(dy, -b, b)
    top = (np.abs(dy + b) <= np.abs(dx - a)) & (np.abs(dy + b) <= np.abs(dx + a)) & (np.abs(dy + b) <= np.abs(dy - b))
    bot = (np.abs(dy - b) <= np.abs(dx - a)) & (np.abs(dy - b) <= np.abs(dx + a)) & ~top
    right = (np.abs(dx - a) < np.abs(dx + a)) & ~top & ~bot
    s = np.where(top, tx, np.where(right, a + (ty + b), np.where(bot, a + 2 * b + (a - tx), 3 * a + 2 * b + (b - ty))))
    return (s / L) % 1.0
def hats(t, n):
    k = t * n; i = np.floor(k).astype(int) % n; f = k - np.floor(k); B = np.zeros(t.shape + (n,), np.float32)
    np.put_along_axis(B, i[..., None], (1 - f)[..., None], -1); np.put_along_axis(B, ((i + 1) % n)[..., None], f[..., None], -1); return B
def D2c(n):  # cyclic second difference
    D = np.zeros((n, n), np.float32)
    for i in range(n): D[i, (i - 1) % n] = 1; D[i, i] = -2; D[i, (i + 1) % n] = 1
    return D
def D2g():  # second difference on the interior grid (x and y)
    rows = []
    for j in range(NY):
        for i in range(1, NX - 1): r = np.zeros(NX * NY, np.float32); r[j * NX + i - 1] = 1; r[j * NX + i] = -2; r[j * NX + i + 1] = 1; rows.append(r)
    for j in range(1, NY - 1):
        for i in range(NX): r = np.zeros(NX * NY, np.float32); r[(j - 1) * NX + i] = 1; r[j * NX + i] = -2; r[(j + 1) * NX + i] = 1; rows.append(r)
    return np.array(rows)
DC, DG = D2c(NT), D2g()
def ssim_g(a, b):
    a = a @ np.float32([0.299, 0.587, 0.114]); b = b @ np.float32([0.299, 0.587, 0.114]); bl = lambda z: cv2.GaussianBlur(z, (0, 0), 1.5 / Q)
    m1, m2 = bl(a), bl(b); s1 = bl(a * a) - m1 ** 2; s2 = bl(b * b) - m2 ** 2; s12 = bl(a * b) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
def gwid(sig, h):  # glow ring wider than the blur: the colour that comes out at the rim stays within 0–255 (CSS clips above that)
    return float(min(h / 2 - 1, max(GW, 1.6 * sig))) if os.environ.get('S6GWIDE') else GW
def lsq(B, Y, D, lam):
    # least squares with smoothing (lam * second difference), which holds nodes without data (e.g. under the cursor)
    A = np.vstack([B, lam * D]); T = np.vstack([Y, np.zeros((D.shape[0], Y.shape[1]), np.float32)])
    C, *_ = np.linalg.lstsq(A, T, rcond=None); return C
def bil(u, v):
    U = np.clip(u, 0, 1) * (NX - 1); V = np.clip(v, 0, 1) * (NY - 1)
    i = np.minimum(np.floor(U).astype(int), NX - 2); j = np.minimum(np.floor(V).astype(int), NY - 2); fu = U - i; fv = V - j
    B = np.zeros(u.shape + (NX * NY,), np.float32)
    for di, wi in ((0, 1 - fu), (1, fu)):
        for dj, wj in ((0, 1 - fv), (1, fv)):
            np.put_along_axis(B, ((j + dj) * NX + i + di)[..., None], (wi * wj)[..., None], -1)
    return B
out = json.load(open(sys.argv[3])) if len(sys.argv) > 4 else {}
GFIX = json.load(open(os.environ['S6GEO'])) if os.environ.get('S6GEO') else {}
SLIDE_TITLE = [[1586, 21], [1587, 14], [1588, 10], [1589, 8], [1590, 6], [1591, 4], [1592, 3], [1593, 2.6], [1594, 2], [1595, 1.2], [1596, 0.6], [1597, 0]]
SLIDE_TIME = [[1590, 25.5], [1591, 18.5], [1592, 13.5], [1593, 10.5], [1594, 8.5], [1595, 5.8], [1596, 4.3], [1597, 2.7], [1598, 1.6], [1599, 0.8], [1601, 0]]
SLIDE_ICON = [[1596, 42], [1597, 33], [1598, 27], [1599, 23], [1600, 20], [1601, 17.5], [1602, 15], [1603, 13], [1604, 11.5], [1606, 9.5], [1608, 6.5], [1610, 5], [1612, 3], [1614, 2], [1616, 1.5], [1618, 1], [1622, 0]]
def key(f, pts):
    if f <= pts[0][0]: return pts[0][1]
    for (a0, v0), (a1, v1) in zip(pts, pts[1:]):
        if f <= a1: return v0 + (v1 - v0) * (f - a0) / (a1 - a0)
    return pts[-1][1]
a, b = int(sys.argv[1]), int(sys.argv[2]); prev = None
for R in range(a, b + 1):
    img = cv2.imread(f'{SP}{R}.png').astype(np.float32)[:, :, ::-1]
    dy = PG['v'][R - PG['f0']][2] - 507.5
    Y0 = int(634.5 + dy + 8); Y1 = min(1080, Y0 + 330)
    im = cv2.resize(img[Y0:Y1, X0:X1], ((X1 - X0) // Q, (Y1 - Y0) // Q), interpolation=cv2.INTER_AREA)
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32) * Q + (Q - 1) / 2; xx += X0; yy += Y0
    if R - CB['f0'] < len(CB['v']):  # after 1610 the cursor has left by the bottom edge
        c = CB['v'][R - CB['f0']]; th = np.radians(c[3]); Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
        q = (P * c[2]) @ Rm.T + c[:2]; cm = np.zeros((1080, 1920), np.uint8); cv2.fillPoly(cm, [np.int32(q)], 1)
        cm = cv2.dilate(cm, np.ones((int(64 * c[2] + 14),) * 2, np.uint8))[Y0:Y1, X0:X1]
        valid = cv2.resize(cm, im.shape[1::-1], interpolation=cv2.INTER_NEAREST) == 0
    else:
        valid = np.ones(im.shape[:2], bool)
    # content of card 2 (text and icons, page coordinates) is left out of the interior fit
    # (the entry rises: title from 1586, time from 1590, pause/bin from 1596; measured offsets, the same as in s6.tsx)
    sl = [key(R, SLIDE_TITLE), key(R, SLIDE_TIME), 0, key(R, SLIDE_ICON), key(R, SLIDE_ICON)]
    for k, bx in enumerate(((655, 812, 1012, 862), (838, 878, 928, 914), (352, 815, 420, 905), (1352, 815, 1550, 905), (1490, 812, 1545, 870))):
        if R >= 1586 or bx[0] == 352:
            valid &= ~((xx >= bx[0]) & (xx <= bx[2]) & (yy >= bx[1] + dy + sl[k] - 2) & (yy <= bx[3] + dy + sl[k] + 2))
    if R >= 1587:  # label "Replicated voice" above card 2 (revealed from left to right)
        valid &= ~((xx >= 300) & (xx <= 720) & (yy >= 690 + dy) & (yy <= 750 + dy))
    m = json.load(open('full/s6/morph.json')).get(str(R), {}).get('box', [302.5, 1616.4, 0, 193.6])
    if prev is None and str(R - 1) in out: prev = out[str(R - 1)]['g']
    if prev is None: g0 = [(m[0] + m[1]) / 2, (m[2] + m[3]) / 2, m[1] - m[0], m[3] - m[2], 60]
    else: g0 = prev
    if R == 1578: g0 = [959.3, (m[2] + m[3]) / 2, 1311, 190, 37.5]
    def solve(g, sig, ret=False):
        cx, cy, w, h, r = g
        r = float(np.clip(r, 0, h / 2))
        d = sdf(xx, yy, cx, cy, w, h, r); t = perim_t(xx, yy, cx, cy, w, h)
        inside = (d < -BW) & valid; rim = (d >= -BW) & (d < 0) & valid; outs = (d >= 0) & valid
        err = 0; res = {}
        Bi = bil((xx - (cx - w / 2)) / w, (yy - (cy - h / 2)) / h)
        for nm, msk, B, D in (('in', inside, Bi[inside], DG), ('rim', rim, hats(t[rim], NT), DC)):
            if msk.sum() < 10: return 1e9
            lam = 0.4 * np.sqrt(msk.sum() / D.shape[1])
            C = lsq(B, im[msk], D, lam); err += ((B @ C - im[msk]) ** 2).sum(); res[nm] = C
        sigs = sig if isinstance(sig, tuple) else (sig,); Gbs = []
        for sg in sigs:  # S6TWO: two glow layers (near and far from the edge), each with its own colours
            gw = gwid(sg, h); ring = ((d >= -gw) & (d < 0)).astype(np.float32); Ht = hats(t, NT) * ring[..., None]
            Gbs.append(np.stack([cv2.GaussianBlur(Ht[..., k], (0, 0), sg / Q) for k in range(NT)], -1)[outs])
        Gb = np.concatenate(Gbs + [np.ones((Gbs[0].shape[0], 1), np.float32)], 1)
        Dg = np.zeros((NT * len(sigs), NT * len(sigs) + 1), np.float32)
        for k in range(len(sigs)): Dg[k * NT:(k + 1) * NT, k * NT:(k + 1) * NT] = DC
        if os.environ.get('S6RELW'):
            # relative error (weight 1/(level+10)) as in SSIM's luminance term: faint glow on black weighs as it should
            Yo = im[outs]; wv = 1 / (Yo.mean(1, keepdims=True) + 10); ws = float(wv.mean())
            C = lsq(Gb * wv, Yo * wv, Dg, 0.4 * ws * np.sqrt(outs.sum() / NT / len(sigs)))
            err += ((((Gb @ C - Yo) * wv / ws) ** 2).sum() - ((Gb @ C - Yo) ** 2).sum())  # (only the difference: the common error is added below)
        else:
            C = lsq(Gb, im[outs], Dg, 0.4 * np.sqrt(outs.sum() / NT))
        err += ((Gb @ C - im[outs]) ** 2).sum(); res['glow'] = C
        if ret == 'img':  # predicted image on the grid (outside the fit it stays the reference itself)
            P = im.copy(); P[inside] = Bi[inside] @ res['in']; P[rim] = hats(t[rim], NT) @ res['rim']; P[outs] = Gb @ C
            return P
        if ret: return err / valid.sum() / 3, res
        return err / valid.sum() / 3
    sig = out[str(R - 1)]['sig'] if str(R - 1) in out else 14
    if str(R) in GFIX:
        # geometry measured from the edges (tools: mgeo.json); only the colours are fitted
        gf = GFIX[str(R)]; g = np.array(gf if len(gf) == 5 else [959.45, gf[0], 1313.9, gf[1], 37.5], float)
    elif R >= 1580:
        # from 1580 on the box already has the width of card 2 (x 302.5–1616.4 on the page, measured): only cy and h stay free
        full = lambda v: [959.45, v[0], 1313.9, v[1], 37.5]
        r1 = minimize(lambda v: solve(full(v), sig), [g0[1], g0[3]], method='Nelder-Mead', options={'initial_simplex': np.array([g0[1], g0[3]]) + np.vstack([np.zeros(2), np.diag([3, 6])]), 'maxiter': 80, 'xatol': 0.1, 'fatol': 0.01})
        g = np.array(full(r1.x), float)
    else:
        r1 = minimize(lambda g: solve(g, sig), g0, method='Nelder-Mead', options={'initial_simplex': np.array(g0) + np.vstack([np.zeros(5), np.diag([4, 3, 8, 6, 8])]), 'maxiter': 160, 'xatol': 0.1, 'fatol': 0.01})
        g = r1.x
    best = None
    for s in ([(a, b) for a in (4, 7, 10, 14) for b in (20, 28, 40, 56)] if os.environ.get('S6TWO') else (4, 7, 10, 14, 20, 28, 40, 56)):
        # S6SSIMSEL: sigma chosen by SSIM (grey, on the grid) instead of squared error; in the dark SSIM punishes extra faint glow
        e = -ssim_g(solve(g, s, 'img'), im) if os.environ.get('S6SSIMSEL') else solve(g, s)
        if best is None or e < best[0]: best = (e, s)
    g[4] = float(np.clip(g[4], 0, g[3] / 2)); e, res = solve(g, best[1], True); prev = list(g)
    cl = lambda A: [[round(float(v), 1) for v in row] for row in np.clip(A, -60, 300)]
    out[str(R)] = {'g': [round(float(v), 2) for v in g], 'dy': round(dy, 2), 'bw': BW, 'in': cl(res['in']), 'rim': cl(res['rim']), 'bg': cl(res['glow'][-1:])[0], 'rmse': round(float(np.sqrt(e)), 2)}
    for k, sg in enumerate(best[1] if isinstance(best[1], tuple) else (best[1],)):
        sfx = '' if k == 0 else str(k + 1)
        out[str(R)].update({'sig' + sfx: sg, 'gw' + sfx: round(gwid(sg, g[3]), 2), 'glow' + sfx: cl(res['glow'][k * NT:(k + 1) * NT])})
    print(R, out[str(R)]['g'], 'sig', best[1], 'rmse', out[str(R)]['rmse'], flush=True)
    json.dump(out, open(sys.argv[3], 'w'))
