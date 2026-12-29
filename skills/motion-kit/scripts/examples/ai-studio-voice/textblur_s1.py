# [S1] Blur and colour of a text of known position: ref ≈ ground(affine plane) + colour * blur(mask, σ) per frame.
# Usage: textblur_s1.py pos.json "text" out.json [font] [wght] [track]
#   pos.json: {f0, v: [[pen_x, baseline, size], ...]}
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
P = json.load(open(sys.argv[1])); text = sys.argv[2]; out = sys.argv[3]
fn = sys.argv[4] if len(sys.argv) > 4 else 'google-sans'; wg = int(sys.argv[5]) if len(sys.argv) > 5 else 400; track = float(sys.argv[6]) if len(sys.argv) > 6 else -0.006
t = TTFont(D + fn + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18})
def mask(px, base, size):
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 2)))
    try: pf.set_variation_by_axes([18, wg])
    except Exception: pass
    im = Image.new('L', (3840, 2160), 0); dr = ImageDraw.Draw(im); x = px
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2, base * 2), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + track * size
    return cv2.resize(np.array(im, np.float32) / 255, (1920, 1080), interpolation=cv2.INTER_AREA)
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, P['f0']); res = []
for i, (px, base, size) in enumerate(P['v']):
    n = P['f0'] + i; f = cap.read()[1].astype(np.float32)
    M = mask(px, base, size); ys, xs = np.nonzero(M > 0.5)
    pad = int(60 + size * 0.3); y0, y1, x0, x1 = max(0, ys.min() - pad), min(1080, ys.max() + pad), max(0, xs.min() - pad), min(1920, xs.max() + pad)
    Rr = f[y0:y1, x0:x1]; Mm = M[y0:y1, x0:x1]; hh, ww = Mm.shape; yy, xx = np.mgrid[0:hh, 0:ww] / 100.0
    best = None
    for sg in [0, 0.7, 1.2, 2, 3, 4, 5.5, 7, 9, 11, 14, 18, 23, 30, 38]:
        B = cv2.GaussianBlur(Mm, (0, 0), sg) if sg > 0 else Mm
        A = np.stack([B.ravel(), np.ones(B.size), xx.ravel(), yy.ravel(), (xx * yy).ravel(), (xx ** 2).ravel(), (yy ** 2).ravel()], 1)
        C, *_ = np.linalg.lstsq(A, Rr.reshape(-1, 3), rcond=None); e = np.abs(A @ C - Rr.reshape(-1, 3)).mean()
        if best is None or e < best[0]: best = (e, sg, C[0])
    e, sg, col = best
    res.append([sg] + [round(float(c), 1) for c in col[::-1]])
    print(n, 'sig', sg, 'rgb', [round(float(c)) for c in col[::-1]], 'error %.2f' % e, flush=True)
json.dump({'f0': P['f0'], 'v': res}, open(out, 'w'))
