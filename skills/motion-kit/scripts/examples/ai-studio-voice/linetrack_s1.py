# [S1] Tracks the pen (x, base) and the scale of a long line of text: the central window of the reference (edges) is searched
# in the rendered line (harfbuzz/PIL) at several scales. Usage: linetrack_s1.py "text" size wght track Ra Rb x0,y0,x1,y1 out.json [scales]
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
REF = 'work/scratch/s1/ref'
text, size, wg, tr = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); Ra, Rb = int(sys.argv[5]), int(sys.argv[6])
X0, Y0, X1, Y1 = [int(v) for v in sys.argv[7].split(',')]; out = sys.argv[8]
scales = [float(v) for v in (sys.argv[9] if len(sys.argv) > 9 else '1').split(',')]
t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18})
ed = lambda z: cv2.magnitude(cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3))
PAD = 400
def line(sz, tr=tr):
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf); k = sz / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(sz * 2))); pf.set_variation_by_axes([18, wg])
    Wd = int(sum(g.x_advance for g in buf.glyph_positions) * k + 2 * PAD); Hh = int(sz * 1.6) + 2 * 60; by = int(sz * 1.15) + 60
    im = Image.new('L', (Wd * 2, Hh * 2), 0); dr = ImageDraw.Draw(im); x = PAD
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2, by * 2), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * sz
    m = cv2.resize(np.array(im, np.float32), (Wd, Hh), interpolation=cv2.INTER_AREA)
    return ed(cv2.GaussianBlur(m, (0, 0), 1.0)), by
import os
TRK = os.environ.get('TRK')  # "dt,steps": also search the tracking around the previous one (same scale, step 0.01)
L = {s: line(size * s) for s in scales} if not TRK else None
def sub(r, ml, mv):
    x, y = ml; dx = dy = 0.0
    if 0 < x < r.shape[1] - 1: a, c = r[y, x - 1], r[y, x + 1]; dx = 0.5 * (a - c) / (a - 2 * mv + c + 1e-9)
    if 0 < y < r.shape[0] - 1: a, c = r[y - 1, x], r[y + 1, x]; dy = 0.5 * (a - c) / (a - 2 * mv + c + 1e-9)
    return dx, dy
res = []
for n in range(Ra, Rb + 1):
    g = cv2.cvtColor(cv2.imread(f'{REF}/{n:03d}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
    E = ed(cv2.GaussianBlur(g, (0, 0), 1.0))[Y0:Y1, X0:X1]
    best = None
    if TRK:
        dt, ns = [float(v) for v in TRK.split(',')]; ns = int(ns)
        if not res: cs, ct = scales[0], tr
        else: cs, ct = res[-1][2], res[-1][4]
        ss = float(os.environ.get('SSTEP', 0.01)); cand = [(cs + i * ss, ct + j * dt) for i in range(-ns, ns + 1) for j in range(-ns, ns + 1)]
        # tracking only grows (step 0) or stays: asymmetric search
        cand = [(a, b_) for a, b_ in cand if b_ >= ct - dt]
    else: cand = [(s_, tr) for s_ in scales]
    for s_, t_ in cand:
        EL, by = line(size * s_, t_) if TRK else L[s_]
        r = cv2.matchTemplate(EL, E, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        if best is None or mv > best[0]: dx, dy = sub(r, ml, mv); best = (mv, s_, X0 - (ml[0] + dx - PAD), Y0 - (ml[1] + dy) + by, t_)
    mv, s, pen, base, tt = best; res.append([round(float(pen), 2), round(float(base), 2), round(s, 4), round(float(mv), 3), round(tt, 4)]); print(n, 'pen %.1f base %.1f scale %.3f track %.3f corr %.3f' % (pen, base, s, tt, mv), flush=True)
json.dump({'f0': Ra, 'v': res}, open(out, 'w'))
