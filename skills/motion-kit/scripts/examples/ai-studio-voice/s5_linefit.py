# S5: quick fit of a line of text in an image: for each font/weight/size, matches the template (subpixel matchTemplate)
# in a window around the guess. Usage: s5_linefit.py image "text" x0 base size [fonts=inter,google-sans-text] [weights=400,500] [rad=12]
import sys, io, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
D = 'work/marketing/motion/video/public/clone/'
_data = {}
def data(name):
    if name not in _data:
        t = TTFont(D + name + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); _data[name] = b.getvalue()
    return _data[name]
_pf = {}
def pfont(name, size, wght, opsz):
    k = (name, round(size * 3), wght, opsz)
    if k not in _pf:
        p = ImageFont.truetype(io.BytesIO(data(name)), size=int(round(size * 3)))
        try:
            ax = p.get_variation_axes(); vals = []
            for a in ax:
                n = a['name'] if isinstance(a['name'], str) else a['name'].decode()
                vals.append(wght if 'eight' in n.lower() else (opsz if opsz else a['default']))
            p.set_variation_by_axes(vals)
        except Exception: pass
        _pf[k] = p
    return _pf[k]
def render(text, name, size, wght, track=0.0, opsz=None):
    p = pfont(name, size, wght, opsz); SS = 3
    W = int(size * (0.62 * len(text) + 1)) + 40; H = int(size * 1.5) + 20; ox, oy = 10, int(size * 1.1) + 10
    im = Image.new('L', (W * SS, H * SS), 0); dr = ImageDraw.Draw(im)
    if track == 0: dr.text((ox * SS, oy * SS), text, font=p, fill=255, anchor='ls')
    else:
        x = ox * SS
        for ch in text: dr.text((x, oy * SS), ch, font=p, fill=255, anchor='ls'); x += p.getlength(ch) + track * size * SS
    a = cv2.resize(np.array(im, np.float32) / 255, (W, H), interpolation=cv2.INTER_AREA)
    ys, xs = np.nonzero(a > 0.02)
    if len(xs) == 0: return None
    y0, y1, x0, x1 = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
    return a[y0:y1, x0:x1], ox - x0, oy - y0
def hp(a, s=5): return a - cv2.GaussianBlur(a, (0, 0), s)
def peak(res):
    _, mv, _, ml = cv2.minMaxLoc(res); x, y = ml; dx = dy = 0.0
    if 0 < x < res.shape[1] - 1:
        l, c, r = res[y, x - 1], res[y, x], res[y, x + 1]; d = l - 2 * c + r; dx = 0.5 * (l - r) / d if d else 0
    if 0 < y < res.shape[0] - 1:
        u, c, dn = res[y - 1, x], res[y, x], res[y + 1, x]; d = u - 2 * c + dn; dy = 0.5 * (u - dn) / d if d else 0
    return mv, x + dx, y + dy
def fit(img, text, x0, base, size, fonts=('inter', 'google-sans-text'), wghts=(400, 500), rad=12, srel=0.12, tracks=(0,)):
    G = img if img.ndim == 2 else img.max(2); G = hp(G.astype(np.float32))
    best = None
    for name in fonts:
        for w in (wghts if name != 'google-sans-text' else (400,)):
            for s in size * (1 + np.arange(-srel, srel + 1e-9, 0.01)):
                for tr in tracks:
                    r = render(text, name, s, w, tr)
                    if r is None: continue
                    tm, ox, oy = r; X0, Y0 = int(x0 - ox - rad), int(base - oy - rad)
                    reg = G[max(Y0, 0):Y0 + tm.shape[0] + 2 * rad, max(X0, 0):X0 + tm.shape[1] + 2 * rad]
                    if reg.shape[0] < tm.shape[0] or reg.shape[1] < tm.shape[1]: continue
                    mv, px, py = peak(cv2.matchTemplate(reg, hp(tm), cv2.TM_CCOEFF_NORMED))
                    if best is None or mv > best[0]: best = (mv, name, w, s, tr, max(X0, 0) + px + ox, max(Y0, 0) + py + oy)
    # size refinement in steps of 0.25%
    mv, name, w, s0, tr, X, B = best
    for s in s0 * (1 + np.arange(-0.01, 0.0101, 0.0025)):
        for tr2 in (tr - 0.01, tr - 0.005, tr, tr + 0.005, tr + 0.01):
            r = render(text, name, s, w, tr2); tm, ox, oy = r; X0, Y0 = int(X - ox - 4), int(B - oy - 4)
            reg = G[max(Y0, 0):Y0 + tm.shape[0] + 8, max(X0, 0):X0 + tm.shape[1] + 8]
            if reg.shape[0] < tm.shape[0] or reg.shape[1] < tm.shape[1]: continue
            m2, px, py = peak(cv2.matchTemplate(reg, hp(tm), cv2.TM_CCOEFF_NORMED))
            if m2 > best[0]: best = (m2, name, w, s, tr2, max(X0, 0) + px + ox, max(Y0, 0) + py + oy)
    return best
if __name__ == '__main__':
    img = cv2.imread(sys.argv[1]); text = sys.argv[2]; x0, base, size = map(float, sys.argv[3:6])
    fonts = sys.argv[6].split(',') if len(sys.argv) > 6 else ('inter', 'google-sans-text')
    w = tuple(int(v) for v in sys.argv[7].split(',')) if len(sys.argv) > 7 else (400, 500)
    rad = int(sys.argv[8]) if len(sys.argv) > 8 else 12
    b = fit(img, text, x0, base, size, fonts, w, rad)
    print('corr %.4f %s w%d size %.2f track %.3f x0 %.2f base %.2f' % b)
