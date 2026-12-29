# [S6] Fit of the "own" that flies at the camera (1374–1425): text on a curved plane (depth quadratic in X) seen in
# perspective, blur that grows with magnification (depth of field), vertical smear on entry.
# Usage: flyfit_s6.py Ra Rb out.json [init.json]
import io, sys, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import minimize, least_squares
D = 'work/marketing/motion/video/public/clone/'
SP = 'work/scratch/s6/ref/'
# world = frame 1390: Google Sans 500, 530.7 px, tracking -0.021, x0 462.9, baseline 700.7 (ownfit_s6.py)
WG, SIZE, TR, X0, BASE = 500, 530.7, -0.021, 462.9, 700.7
WS = 2; WX0, WY0, WW, WH = -200, -200, 2400, 1500   # world sampled at 2x
def world():
    t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
    face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': WG, 'opsz': 18})
    buf = hb.Buffer(); buf.add_str('own'); buf.guess_segment_properties(); hb.shape(f, buf); k = SIZE / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(SIZE * WS)))
    nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
    pf.set_variation_by_axes([WG if 'weight' in nm(a) else 18 for a in pf.get_variation_axes()])
    im = Image.new('L', (WW * WS, WH * WS), 0); dr = ImageDraw.Draw(im); x = X0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k - WX0) * WS, (BASE - WY0) * WS), 'own'[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + TR * SIZE
    return np.array(im, np.float32) / 255
W0 = world()
Q = 4; SW, SH = 1920 // Q, 1080 // Q
xs = (np.arange(SW) + 0.5) * Q - 0.5; ys = (np.arange(SH) + 0.5) * Q - 0.5
Xg = np.linspace(-1500, 3500, 20001)
def warp(p):
    s, cx, cy, a1, a2, xe, ye = p[:7]
    u = (Xg - xe) / 1000; d = 1 - a1 * u - a2 * u * u
    ok = d > 0.02
    xsf = cx + (Xg - xe) * s / np.where(ok, d, 0.02)
    # valid monotonic part
    v = ok & np.concatenate([[True], np.diff(xsf) > 0])
    Xv, xv = Xg[v], xsf[v]
    if len(Xv) < 2 or np.any(np.diff(xv) <= 0): return None
    X = np.interp(xs, xv, Xv, left=np.nan, right=np.nan)
    uu = (X - xe) / 1000; dd = 1 - a1 * uu - a2 * uu * uu; m = s / dd
    Y = ye + (ys[:, None] - cy) / m[None, :]
    mx = ((X - WX0) * WS)[None, :].repeat(SH, 0).astype(np.float32); my = ((Y - WY0) * WS).astype(np.float32)
    mx = np.nan_to_num(mx, nan=-10); my = np.nan_to_num(my, nan=-10)
    # sample the pre-reduced world (avoids aliasing at small scale)
    return mx, my, np.nan_to_num(m / s, nan=1.0)[None, :].repeat(SH, 0)
Wsm = cv2.GaussianBlur(W0, (0, 0), 1.0)
def render(p):
    w = warp(p)
    if w is None: return np.full((SH, SW), 5, np.float32)
    mx, my, rel = w
    a = cv2.remap(Wsm, mx, my, cv2.INTER_LINEAR, borderValue=0)
    b0, b1, mb, wl = p[7], p[8], p[9], p[10]
    sig = np.clip(b0 + b1 * (rel - 1), 0.0, 400) / Q   # sigma in screen px (by relative magnification)
    if mb > 0.5:
        k = int(max(1, round(mb / Q))); a = cv2.blur(a, (1, 2 * k + 1))
    levels = [0, 0.5, 1, 2, 4, 8, 16, 32, 64]
    mx_ = float(sig.max()); levels = [l for l in levels if l <= mx_ * 2 + 0.6] or [0, 0.5]
    if len(levels) < 2: levels = [0, 0.5]
    stack = [a if l == 0 else cv2.GaussianBlur(a, (0, 0), l) for l in levels]
    li = np.interp(sig, levels, np.arange(len(levels)))
    i0 = np.clip(np.floor(li).astype(int), 0, len(levels) - 2); t = li - i0
    S = np.stack(stack); out = np.take_along_axis(S, i0[None], 0)[0] * (1 - t) + np.take_along_axis(S, (i0 + 1)[None], 0)[0] * t
    return out * wl
def lm(f, v, iters=25, h=0.05):
    """Simple Levenberg-Marquardt with finite differences."""
    r = f(v).astype(np.float64); e = (r ** 2).sum(); lam = 1e-3
    for it in range(iters):
        J = np.zeros((len(r), len(v)))
        for i in range(len(v)):
            dv = v.copy(); dv[i] += h; J[:, i] = (f(dv).astype(np.float64) - r) / h
        A = J.T @ J; b = -J.T @ r; ok = False
        for k in range(8):
            st = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), b)
            v2 = v + st; r2 = f(v2).astype(np.float64); e2 = (r2 ** 2).sum()
            if e2 < e: v, r, lam = v2, r2, lam * 0.3; ok = e - e2 > 1e-5 * e; e = e2; break
            lam *= 10
        if not ok: break
    return v
def refimg(R):
    g = cv2.cvtColor(cv2.imread(f'{SP}{R}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    return cv2.resize(g, (SW, SH), interpolation=cv2.INTER_AREA)
def bgest(g):
    return np.minimum(cv2.GaussianBlur(g, (0, 0), 25), 0.08)
if __name__ == '__main__':
    Ra, Rb, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    res = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
    p = np.array(res.get(str(Ra), [1, 972.5 - 0, 562.5, 0, 0, 972.5, 562.5, 0.8, 0, 0, 0.97]), float)
    excl = json.load(open(sys.argv[5])) if len(sys.argv) > 5 else {}
    step = 1 if Rb >= Ra else -1
    for R in range(Ra, Rb + step, step):
        g = refimg(R); bg = 0.045
        mask = np.ones_like(g)
        for (x0, y0, x1, y1) in excl.get(str(R), []): mask[y0 // Q:y1 // Q, x0 // Q:x1 // Q] = 0
        c = cv2.imread(f'{SP}{R}.png').astype(int); bl = (c[..., 0] - c[..., 2] > 50) & (c[..., 0] > 120)
        if bl.sum() > 30:
            yy, xx = np.nonzero(bl); x0, x1, y0, y1 = np.percentile(xx, 1), np.percentile(xx, 99), np.percentile(yy, 1), np.percentile(yy, 99)
            mask[max(0, int(y0 - 70)) // Q:int(y1 + 90) // Q, max(0, int(x0 - 70)) // Q:int(x1 + 90) // Q] = 0
        free = [0, 1, 2, 3, 4, 7, 8, 9, 10]
        if 'xe' in sys.argv: free += [5, 6]
        if R < 1388: free = [0, 1, 2, 7, 9, 10]
        sc = np.array([0.01, 5, 5, 0.02, 0.02, 5, 5, 0.3, 2, 2, 0.01])
        def resid(v):
            q = p.copy(); q[free] = p0[free] + v * sc[free]
            o = bg + render(q) * (1 - bg)
            return ((o - g) * mask).ravel() * 100
        p0 = p.copy()
        v = lm(resid, np.zeros(len(free)))
        p[free] = p0[free] + v * sc[free]
        class r: fun = resid(v)
        res[str(R)] = [round(float(v), 5) for v in p]
        print(R, res[str(R)], round(float((r.fun ** 2).mean()), 3), flush=True)
        json.dump(res, open(out, 'w'))
