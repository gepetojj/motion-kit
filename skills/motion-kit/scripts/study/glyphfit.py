# Line geometry (pen, size, tracking, baseline) by matching EACH visible glyph with the reference and a robust regression
# x_i = pen + (size/upem)*advance_i + tracking*size*i. For frames where tracking the whole line fails (tracking growing,
# blurred edges). Usage: glyphfit.py <layout.json> <out.json> <Ra> <Rb> [window_px]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = fonts()
REF = 'work/scratch/s1/ref'
t = TTFont(D + _os.environ.get('GLYPH_FONT', 'inter.woff2')); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue(); face = hb.Face(hb.Blob(data))
L = json.load(open(sys.argv[1])); out = sys.argv[2]; Ra, Rb = int(sys.argv[3]), int(sys.argv[4]); WIN = int(sys.argv[5]) if len(sys.argv) > 5 else 60
def shape(txt, wg):
    hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18}); buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf)
    adv = [0.0]
    for gp in buf.glyph_positions: adv.append(adv[-1] + gp.x_advance)
    return [txt[g.cluster] for g in buf.glyph_infos], np.array(adv[:-1])
res = {}
for n in range(Ra, Rb + 1):
    txt, pen, base, size, wg, tr = L[str(n)][0][:6]
    ch, adv = shape(txt, wg); idx = np.arange(len(ch))
    f = cv2.imread(f'{REF}/{n:03d}.png').max(2).astype(np.float32); f = cv2.GaussianBlur(f, (0, 0), 2)
    for it in range(3):
        pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size))); pf.set_variation_by_axes([18, wg])
        xs = pen + size / face.upem * adv + tr * size * idx
        meas = []
        for i, c in enumerate(ch):
            if c == ' ' or not (30 < xs[i] < 1890): continue
            bb = pf.getbbox(c, anchor='ls'); w, h = bb[2] - bb[0] + 8, bb[3] - bb[1] + 8
            im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((4 - bb[0], 4 - bb[1]), c, font=pf, fill=255, anchor='ls')
            tp = cv2.GaussianBlur(np.array(im, np.float32), (0, 0), 2)
            X0 = int(xs[i] + bb[0] - 4 - WIN); Y0 = int(base + bb[1] - 4 - 25)
            if X0 < 0 or X0 + w + 2 * WIN > 1920 or Y0 < 0 or Y0 + h + 50 > 1080: continue
            reg = f[Y0:Y0 + h + 50, X0:X0 + w + 2 * WIN]
            if reg.std() < 3: continue
            r = cv2.matchTemplate(reg, tp, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
            meas.append((i, X0 + ml[0] - (bb[0] - 4), Y0 + ml[1] - (bb[1] - 4), mv))
        M = np.array(meas); good = M[M[:, 3] > 0.75] if (M[:, 3] > 0.75).sum() >= 4 else M[np.argsort(-M[:, 3])[:4]]
        w_ = good[:, 3] ** 4; A = np.c_[np.ones(len(good)), adv[good[:, 0].astype(int)] / face.upem, good[:, 0]]
        FS = __import__('os').environ.get('FIXSIZE')
        for rr in range(3):  # IRLS: drops outliers
            if FS:  # fixed size (few visible glyphs): pen and tracking only
                y_ = good[:, 1] - A[:, 1] * float(FS); s2 = np.linalg.lstsq(A[:, [0, 2]] * w_[:, None] ** .5, y_ * w_ ** .5, rcond=None)[0]
                sol = np.array([s2[0], float(FS), s2[1]])
            else: sol = np.linalg.lstsq(A * w_[:, None] ** .5, good[:, 1] * w_ ** .5, rcond=None)[0]
            e = good[:, 1] - A @ sol
            w_ = good[:, 3] ** 4 / (1 + (e / 3) ** 2)
        pen, size, tr = sol[0], sol[1], sol[2] / sol[1]; base = float(np.median(good[:, 2]))
    rms = float(np.sqrt(np.average(e ** 2, weights=w_)))
    res[str(n)] = [[txt, round(float(pen), 2), round(base, 2), round(float(size), 3), wg, round(float(tr), 4), L[str(n)][0][6]]]
    print(n, 'caneta %.1f base %.1f tamanho %.2f track %.4f' % (pen, base, size, tr), 'glifos', len(good), 'rms %.2f' % rms, flush=True)
    json.dump(res, open(out, 'w'))
