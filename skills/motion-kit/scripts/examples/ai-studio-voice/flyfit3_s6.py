# [S6] "own" flying (1374–1425), model 3: each letter is a plane of its own (homography s, tx, ty, px, py about the centre of the
# letter in the world of frame 1390) with its own gaussian blur; optional zoom blur per letter; common white wl.
# Usage: flyfit3_s6.py Ra Rb out.json [init.json]
import io, sys, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, __import__('os').path.dirname(__file__))
from flyfit_s6 import refimg, lm, SP, D, WG, SIZE, TR, X0, BASE, WS, WX0, WY0, WW, WH
Q = 4; SW, SH = 1920 // Q, 1080 // Q
def glyphs():
    t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
    face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': WG, 'opsz': 18})
    buf = hb.Buffer(); buf.add_str('own'); buf.guess_segment_properties(); hb.shape(f, buf); k = SIZE / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(SIZE * WS)))
    nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
    pf.set_variation_by_axes([WG if 'weight' in nm(a) else 18 for a in pf.get_variation_axes()])
    x = X0; out = []
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        im = Image.new('L', (WW * WS, WH * WS), 0); ImageDraw.Draw(im).text(((x + gp.x_offset * k - WX0) * WS, (BASE - WY0) * WS), 'own'[gi.cluster], font=pf, fill=255, anchor='ls')
        a = np.array(im, np.float32) / 255; ys, xs = np.nonzero(a > 0.5)
        out.append((cv2.GaussianBlur(a, (0, 0), 1.0), (xs.mean() / WS + WX0, ys.mean() / WS + WY0), x)); x += gp.x_advance * k + TR * SIZE
    return out
G = glyphs()
CEN = [c for _, c, _ in G]
NL = 8  # per letter: s, tx, ty, px, py, b, z, ay (relative vertical scale)
def Hl(q, c):
    s, tx, ty, px, py = q[:5]
    A = np.array([[1, 0, -c[0]], [0, 1, -c[1]], [0, 0, 1]], float)
    P = np.array([[1, 0, 0], [0, 1, 0], [px / 1000, py / 1000, 1]], float)
    B = np.array([[s, 0, c[0] + tx], [0, s * q[7], c[1] + ty], [0, 0, 1]], float)
    return B @ P @ A
Wm = np.array([[WS, 0, -WX0 * WS], [0, WS, -WY0 * WS], [0, 0, 1]], float)
Sq = np.diag([1 / Q, 1 / Q, 1.0]) @ np.array([[1, 0, -(Q - 1) / 2], [0, 1, -(Q - 1) / 2], [0, 0, 1]])
def render(p, K=8):
    acc = np.zeros((SH, SW), np.float32)
    for i, (img, c, _) in enumerate(G):
        q = p[i * NL:(i + 1) * NL]; Hs = Hl(q, c); b, z = max(q[5], 0), max(q[6], 0)
        if z > 1e-4:
            # zoom blur about the letter's centre on screen
            sc = Hs @ np.array([c[0], c[1], 1.0]); sc = sc[:2] / sc[2]; a = np.zeros((SH, SW), np.float32)
            for k in range(K):
                lam = 1 - z * (k + 0.5) / K
                C = np.array([[lam, 0, (1 - lam) * sc[0]], [0, lam, (1 - lam) * sc[1]], [0, 0, 1]])
                a += cv2.warpPerspective(img, Wm @ np.linalg.inv(Sq @ C @ Hs), (SW, SH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
            a /= K
        else:
            a = cv2.warpPerspective(img, Wm @ np.linalg.inv(Sq @ Hs), (SW, SH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
        if b > 0.3: a = cv2.GaussianBlur(a, (0, 0), b / Q)
        acc = np.maximum(acc, a) if False else acc + a
    return np.clip(acc, 0, 1) * p[-1]
def init_from_global(s=1.0, cx=972.5, cy=562.5):
    p = []
    for _, c, _ in G: p += [s, (c[0] - 972.5) * (s - 1) + cx - 972.5, (c[1] - 562.5) * (s - 1) + cy - 562.5, 0, 0, 1.5, 0, 1]
    return np.array(p + [0.965])
if __name__ == '__main__':
    Ra, Rb, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    res = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
    p = np.array(res[str(Ra)]) if str(Ra) in res else init_from_global()
    useZ = 'z' in sys.argv[5:]
    step = 1 if Rb >= Ra else -1
    for R in range(Ra, Rb + step, step):
        g = refimg(R); bg = 0.045; mask = np.ones_like(g)
        c = cv2.imread(f'{SP}{R}.png').astype(int); bl = (c[..., 0] - c[..., 2] > 50) & (c[..., 0] > 120)
        if bl.sum() > 30:
            yy, xx = np.nonzero(bl); x0, x1, y0, y1 = np.percentile(xx, 1), np.percentile(xx, 99), np.percentile(yy, 1), np.percentile(yy, 99)
            mask[max(0, int(y0 - 70)) // Q:int(y1 + 90) // Q, max(0, int(x0 - 70)) // Q:int(x1 + 90) // Q] = 0
        if len(p) == 22: p = np.array([*p[0:7], 1, *p[7:14], 1, *p[14:21], 1, p[21]])
        sc = np.array([0.01, 4, 4, 0.05, 0.05, 0.5, 0.01, 0.01] * 3 + [0.01])
        for free in ([i * NL + j for i in range(3) for j in [0, 1, 2, 3, 4, 7]], [i * NL + j for i in range(3) for j in ([0, 1, 2, 3, 4, 5, 7] + ([6] if useZ else []))] + [3 * NL]):
            p0 = p.copy()
            def resid(v):
                q = p0.copy(); q[free] = p0[free] + v * sc[free]
                o = bg + render(q) * (1 - bg)
                return ((o - g) * mask).ravel() * 100
            v = lm(resid, np.zeros(len(free)), iters=30)
            p[free] = p0[free] + v * sc[free]
        res[str(R)] = [round(float(x), 5) for x in p]
        print(R, ' | '.join(' '.join(f'{x:.3f}' for x in p[i * NL:(i + 1) * NL]) for i in range(3)), f'{p[-1]:.3f}', round(float((resid(v) ** 2).mean()), 3), flush=True)
        json.dump(res, open(out, 'w'))
