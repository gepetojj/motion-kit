# Which font/weight reproduces a crop of reference text? Tries every candidate in $MOTION_FONTS.
# Usage: fontmatch.py <ref.png> <x0,y0,x1,y1> "<text>" [threshold]     (one line of text; crop two lines separately)
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, io, cv2, numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = fonts()
# every .woff2 in $MOTION_FONTS; variable fonts with an opsz axis are tried at a small and a display optical size
CANDS = []
for fn in sorted(_os.listdir(D)):
    if not fn.endswith('.woff2'): continue
    nm = fn[:-6]; axes = [a.axisTag for a in TTFont(D + fn)['fvar'].axes] if 'fvar' in TTFont(D + fn) else []
    CANDS += [(nm, {'opsz': 14}), (nm, {'opsz': 24})] if 'opsz' in axes else [(nm, {} if axes else None)]
ref = cv2.imread(sys.argv[1], 0).astype(np.float32); x0, y0, x1, y1 = [int(v) for v in sys.argv[2].split(',')]; text = sys.argv[3]
thr = float(sys.argv[4]) if len(sys.argv) > 4 else 90
crop = ref[y0:y1, x0:x1]; m = crop > thr; yy, xx = m.nonzero()
if not len(yy): sys.exit('fontmatch: nothing brighter than the threshold in the crop (dark text on light: invert the frame first)')
rows = m.any(1)[yy.min():yy.max() + 1]; gap = max((len(g) for g in ''.join('1' if r else '0' for r in rows).split('1')), default=0)
if gap > 0.25 * len(rows): sys.exit('fontmatch: the crop holds more than one line of text; crop one line')
R = crop[yy.min() - 2:yy.max() + 3, xx.min() - 2:xx.max() + 3]
W, H = xx.max() - xx.min() + 1, yy.max() - yy.min() + 1
ttf = {}
def font(name, size, var, wght):
    if name not in ttf:
        t = TTFont(D + name + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); ttf[name] = b.getvalue()
    f = ImageFont.truetype(io.BytesIO(ttf[name]), size=int(size * 16) / 16 if False else size)
    if var is not None:
        try:
            axes = {a['name'] if isinstance(a['name'], str) else a['name'].decode(): a for a in f.get_variation_axes()}
            vals = []
            for a in f.get_variation_axes():
                nm = a['name'].decode() if isinstance(a['name'], bytes) else a['name']
                tag = {'Weight': 'wght', 'Optical size': 'opsz', 'Optical Size': 'opsz'}.get(nm, nm)
                v = wght if tag == 'wght' else (var or {}).get(tag, a['default'])
                vals.append(max(a['minimum'], min(a['maximum'], v)))
            f.set_variation_by_axes(vals)
        except Exception: pass
    return f
def render(name, var, wght, size):
    f = font(name, size, var, wght); im = Image.new('L', (int(W * 2 + 200), int(H * 4 + 100)), 0); d = ImageDraw.Draw(im)
    d.text((50, 50), text, font=f, fill=255); a = np.array(im, np.float32); yy, xx = (a > 60).nonzero()
    return a, xx.min(), xx.max(), yy.min(), yy.max()
res = []
for name, var in CANDS:
    for wght in ((400, 500) if var is not None else (400,)):
        s = 30.0
        for _ in range(4):
            a, l, r, t, b = render(name, var, wght, s); s *= W / (r - l + 1)
        a, l, r, t, b = render(name, var, wght, s)
        C = a[t - 2:b + 3, l - 2:r + 3]
        C = cv2.resize(C, (R.shape[1], R.shape[0]), interpolation=cv2.INTER_AREA)
        ncc = float(np.corrcoef(C.ravel(), R.ravel())[0, 1])
        res.append((ncc, name, var, wght, round(s, 2), b - t + 1, H))
for r in sorted(res, key=lambda q: -q[0])[:6]: print(r)
