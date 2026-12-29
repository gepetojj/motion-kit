# Which font/axes match the giant title: size from the cap height, tracking and x0 by search; correlation on the top band.
import io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
tops = json.load(open('/tmp/claude-501/tops.json')); R = 497; CAPH = 0.716 * 381.5 * 1.0075; top = tops[str(R)] + 1; base = top + CAPH
cp = cv2.VideoCapture('work/reference.mp4'); cp.set(cv2.CAP_PROP_POS_FRAMES, R)
ref = cv2.cvtColor(cp.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
y0, y1 = int(top - 0.1 * CAPH), int(top + 0.38 * CAPH); RB = ref[y0:y1, 10:1910]
cache = {}
def data(n):
    if n not in cache:
        t = TTFont(D + n + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); cache[n] = b.getvalue()
    return cache[n]
def render(n, var, size, track, x0, text='Describe it'):
    d = data(n); face = hb.Face(hb.Blob(d)); f = hb.Font(face); f.set_variations(var)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf); k = size / face.upem
    pf = ImageFont.truetype(io.BytesIO(d), size=int(round(size * 2)))
    axes = pf.get_variation_axes(); nm = lambda a: (a['name'].decode() if isinstance(a['name'], bytes) else a['name']).lower()
    pf.set_variation_by_axes([var.get('wght' if 'weight' in nm(a) else 'opsz', a['default']) for a in axes])
    im = Image.new('L', (3840, 2160), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2, base * 2), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + track * size
    return cv2.resize(np.array(im, np.float32) / 255, (1920, 1080), interpolation=cv2.INTER_AREA)
def capratio(n, var):
    a = render(n, var, 400, 0, 100, 'H'); ys = (a > 0.5).any(1).nonzero()[0]; return (ys.max() - ys.min() + 1) / 400
import sys
for n, var in [('google-sans', {'opsz': 18, 'wght': w}) for w in [500, 525, 550, 600]]:
    size = CAPH / capratio(n, var); best = None
    for tr in np.arange(-0.008, 0.0081, 0.002):
        for x0 in np.arange(-12, -3, 1):
            a = cv2.GaussianBlur(render(n, var, size, tr, x0), (0, 0), 4)[y0:y1, 10:1910]
            c = np.corrcoef(a.ravel(), RB.ravel())[0, 1]
            if best is None or c > best[0]: best = (c, tr, x0)
    print(n, var, 'size %.1f corr %.4f track %.4f x0 %.0f' % (size, *best), flush=True)
