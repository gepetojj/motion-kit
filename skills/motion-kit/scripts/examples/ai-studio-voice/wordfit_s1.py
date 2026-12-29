# [S1] x (and y) position of each word of a line by correlation. Usage: wordfit_s1.py R "words" size track baseline x_initial [wght] [font]
import sys, io, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
R, words, size, track, base, x0 = int(sys.argv[1]), sys.argv[2].split(), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
wg = int(sys.argv[7]) if len(sys.argv) > 7 else 400; fn = sys.argv[8] if len(sys.argv) > 8 else 'google-sans'
OP = float(sys.argv[10]) if len(sys.argv) > 10 else 18
t = TTFont(D + fn + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
def adv(txt):
    face = hb.Face(hb.Blob(data)); f = hb.Font(face); f.set_variations({'wght': wg, 'opsz': OP}); buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(f, buf)
    k = size / face.upem; return [(txt[gi.cluster], gp.x_advance * k + track * size) for gi, gp in zip(buf.glyph_infos, buf.glyph_positions)]
pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 4)))
try: pf.set_variation_by_axes([OP, wg][:len(pf.get_variation_axes())])
except Exception: pass
BY = int(1.15 * size); HC = int(1.6 * size)
def render(txt):
    W = 4 * (int(sum(a for _, a in adv(txt))) + 26); im = Image.new('L', (W, HC * 4), 0); dr = ImageDraw.Draw(im); xx = 20 * 4
    for ch, a in adv(txt): dr.text((xx, BY * 4), ch, font=pf, fill=255, anchor='ls'); xx += a * 4
    return cv2.resize(np.array(im, np.float32) / 255, (W // 4, HC), interpolation=cv2.INTER_AREA)  # origin x=20, baseline BY
cp = cv2.VideoCapture('work/reference.mp4'); cp.set(1, R); ref = cv2.cvtColor(cp.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
x = x0; sp = sum(a for _, a in adv(' ')); BL = float(sys.argv[9]) if len(sys.argv) > 9 else 0.8
for wd in words:
    T = cv2.GaussianBlur(render(wd), (0, 0), BL); th, tw = T.shape; best = None
    for dy in range(-5, 6):
        y0 = int(round(base)) + dy - BY; X = int(round(x)) - 20
        win = ref[y0:y0 + HC, X - 40:X + tw + 40]
        r = cv2.matchTemplate(win, T, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        dx = 0.0
        if 0 < ml[0] < r.shape[1] - 1: a, b_, c = r[0, ml[0] - 1], mv, r[0, ml[0] + 1]; dx = 0.5 * (a - c) / (a - 2 * b_ + c + 1e-9)
        if best is None or mv > best[0]: best = (mv, X - 40 + ml[0] + dx + 20, y0 + BY)
    mv, wx, wy = best
    print(f'{wd:10s} x {wx:7.1f}  base {wy:6.1f}  corr {mv:.3f}  adv {sum(a for _, a in adv(wd)):.1f}')
    x = wx + sum(a for _, a in adv(wd)) + sp
