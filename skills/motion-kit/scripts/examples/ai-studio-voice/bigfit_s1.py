# [S1] Font/weight/size of a large text by edge correlation in a sharp window.
# Usage: bigfit_s1.py R "text" x0,y0,x1,y1(sharp window) pen_x base [wghts] [sizes] [track]
import sys, io, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
REF = 'work/scratch/s1/ref'
R, text = int(sys.argv[1]), sys.argv[2]; X0, Y0, X1, Y1 = [int(v) for v in sys.argv[3].split(',')]; px, base = float(sys.argv[4]), float(sys.argv[5])
wg = [int(v) for v in (sys.argv[6] if len(sys.argv) > 6 else '400,450,500,550').split(',')]
sizes = [float(v) for v in (sys.argv[7] if len(sys.argv) > 7 else '700,725,750,775,800').split(',')]
tracks = [float(v) for v in (sys.argv[8] if len(sys.argv) > 8 else '-0.02,-0.01,0').split(',')]
fn = sys.argv[9] if len(sys.argv) > 9 else 'google-sans'
t = TTFont(D + fn + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
g = cv2.cvtColor(cv2.imread(f'{REF}/{R:03d}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
ed = lambda z: cv2.magnitude(cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3))
E = ed(cv2.GaussianBlur(g, (0, 0), 1.0))[Y0:Y1, X0:X1]
res = []
for w in wg:
    face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': w, 'opsz': 18})
    for s in sizes:
        pf = ImageFont.truetype(io.BytesIO(data), size=int(round(s)))
        axes = pf.get_variation_axes(); vals = [18 if 'pt' in str(a.get('name', b'')).lower() or a.get('minimum', 0) >= 1 and a.get('maximum', 0) <= 144 and a.get('default', 0) < 100 else w for a in axes]
        try: pf.set_variation_by_axes([18, w][:len(axes)])
        except Exception: pass
        for tr in tracks:
            buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf); k = s / face.upem
            im = Image.new('L', (1920, 1080), 0); dr = ImageDraw.Draw(im); x = px
            for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
                dr.text((x, base), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * s
            M = cv2.GaussianBlur(np.array(im, np.float32), (0, 0), 1.0); EM = ed(M)
            m = 90; sub = EM[Y0 - m:Y1 + m, X0 - m:X1 + m]
            r = cv2.matchTemplate(sub, E, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
            res.append((mv, w, s, tr, ml[0] - m, ml[1] - m))
res.sort(reverse=True)
for r_ in res[:8]: print('corr %.4f wght %d size %.1f track %.3f  dx %+d dy %+d' % r_)
