# S5 block D: tracks each word by template matching (Google Sans Flex, opsz 144) frame by frame.
# Usage: s5_wordtrack.py sched.json out.json   — sched: {"words": [{"id","text","wght","frames":[a,b],"seed":[R,x0,base,size]}]}
# Output per word and frame: [x0 (pen), base, size, corr, lum (median of the ink), b, g, r]
import sys, io, json, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
D = 'work/marketing/motion/video/public/clone/'
t = TTFont(D + 'google-sans-flex.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); DATA = b.getvalue()
AX = None
_pf = {}
def pfont(size, wght):
    k = (round(size * 4), wght)
    if k not in _pf:
        p = ImageFont.truetype(io.BytesIO(DATA), size=int(round(size * 4)))
        names = [a['name'] for a in p.get_variation_axes()]
        p.set_variation_by_axes([wght if (n if isinstance(n, str) else n.decode()).lower().startswith('weight') else 144 for n in names]); _pf[k] = p
    return _pf[k]
def render(text, size, wght):
    """template (float 0..1) and position of the pen/baseline inside it"""
    p = pfont(size, wght); W = int(size * (0.62 * len(text) + 0.6)) + 40; H = int(size * 1.3) + 40
    ox, oy = 20, int(size * 1.0) + 20
    im = Image.new('L', (W * 4, H * 4), 0); ImageDraw.Draw(im).text((ox * 4, oy * 4), text, font=p, fill=255, anchor='ls')
    a = cv2.resize(np.array(im, np.float32) / 255, (W, H), interpolation=cv2.INTER_AREA)
    ys, xs = np.nonzero(a > 0.02); y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7
    return a[y0:y1, x0:x1], ox - x0, oy - y0
def hp(a, s=10): return a - cv2.GaussianBlur(a, (0, 0), s)
cap = cv2.VideoCapture('work/reference.mp4')
FR = {}
def frame(R):
    if R not in FR: cap.set(1, R); FR[R] = cap.read()[1].astype(np.float32)
    return FR[R]
def peak(res):
    _, mv, _, ml = cv2.minMaxLoc(res); x, y = ml; dx = dy = 0.0
    if 0 < x < res.shape[1] - 1:
        l, c, r = res[y, x - 1], res[y, x], res[y, x + 1]; d = l - 2 * c + r; dx = 0.5 * (l - r) / d if d else 0
    if 0 < y < res.shape[0] - 1:
        u, c, dn = res[y - 1, x], res[y, x], res[y + 1, x]; d = u - 2 * c + dn; dy = 0.5 * (u - dn) / d if d else 0
    return mv, x + dx, y + dy
def fit(R, text, wght, x0, bl, size, rad=60, srange=0.04):
    g = frame(R); L = g.max(2); Hh = hp(L)
    best = None
    for s in size * (1 + np.arange(-srange, srange + 1e-9, 0.005)):
        tm, ox, oy = render(text, s, wght)
        X0, Y0 = int(x0 - ox - rad), int(bl - oy - rad); X1, Y1 = X0 + tm.shape[1] + 2 * rad, Y0 + tm.shape[0] + 2 * rad
        cx0, cy0 = max(X0, 0), max(Y0, 0); cx1, cy1 = min(X1, 1920), min(Y1, 1080)
        reg = Hh[cy0:cy1, cx0:cx1]
        if reg.shape[0] < tm.shape[0] or reg.shape[1] < tm.shape[1]: continue
        res = cv2.matchTemplate(reg, hp(tm).astype(np.float32), cv2.TM_CCOEFF_NORMED)
        mv, px, py = peak(res)
        if best is None or mv > best[0]: best = (mv, s, cx0 + px + ox, cy0 + py + oy, tm, ox, oy)
    mv, s, X, B, tm, ox, oy = best
    # size refinement by parabola
    sl = []
    for s2 in (s * 0.997, s, s * 1.003):
        t2, ox2, oy2 = render(text, s2, wght); X0, Y0 = int(X - ox2 - 4), int(B - oy2 - 4)
        reg = Hh[max(Y0, 0):Y0 + t2.shape[0] + 8, max(X0, 0):X0 + t2.shape[1] + 8]
        if reg.shape[0] < t2.shape[0] or reg.shape[1] < t2.shape[1]: sl.append((-1, s2, X, B)); continue
        r2 = cv2.matchTemplate(reg, hp(t2).astype(np.float32), cv2.TM_CCOEFF_NORMED); m2, px, py = peak(r2)
        sl.append((m2, s2, max(X0, 0) + px + ox2, max(Y0, 0) + py + oy2))
    mv, s, X, B = max(sl)
    # colour: median of the strong ink pixels
    tm, ox, oy = render(text, s, wght); X0, Y0 = int(round(X - ox)), int(round(B - oy))
    msk = tm > 0.9; reg = g[Y0:Y0 + tm.shape[0], X0:X0 + tm.shape[1]]
    if reg.shape[:2] == msk.shape and msk.sum() > 20: col = np.median(reg[msk], 0); lum = float(np.median(L[Y0:Y0 + tm.shape[0], X0:X0 + tm.shape[1]][msk]))
    else: col = np.zeros(3); lum = 0
    return [round(float(X), 2), round(float(B), 2), round(float(s), 2), round(float(mv), 4), round(lum, 1)] + [round(float(c), 1) for c in col]
if __name__ == '__main__':
    sch = json.load(open(sys.argv[1])); out = {}
    for w in sch['words']:
        a, bb = w['frames']; R0, x0, bl, size = w['seed']; res = {}
        cur = (x0, bl, size)
        for R in range(R0, bb + 1):
            r = fit(R, w['text'], w['wght'], *cur, rad=w.get('rad', 60)); res[R] = r; cur = (r[0], r[1], r[2])
        cur = (res[R0][0], res[R0][1], res[R0][2])
        for R in range(R0 - 1, a - 1, -1):
            r = fit(R, w['text'], w['wght'], *cur, rad=w.get('rad', 60)); res[R] = r; cur = (r[0], r[1], r[2])
        out[w['id']] = {str(k): res[k] for k in sorted(res)}
        print(w['id'], 'corr min', min(v[3] for v in res.values()), flush=True)
    json.dump(out, open(sys.argv[2], 'w'))
