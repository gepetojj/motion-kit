# [S1] Blur (global) and colour per word of a line whose word positions are known (output of wordtrack_s1).
# ref ≈ ground(quadratic, per word) + Σ colour_k · blur(mask_k, σ). Usage: lineblur_s1.py sent.json Ra Rb sizes(json f0,v) out.json [track] [wght]
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
S = json.load(open(sys.argv[1])); Ra, Rb = int(sys.argv[2]), int(sys.argv[3]); SZ = json.load(open(sys.argv[4])); out = sys.argv[5]
track = float(sys.argv[6]) if len(sys.argv) > 6 else -0.006; wg = int(sys.argv[7]) if len(sys.argv) > 7 else 400
t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18})
REF = 'work/scratch/s1/ref'
def mask(text, px, base, size):
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 4)))
    pf.set_variation_by_axes([18, wg])
    W = int((sum(g.x_advance for g in buf.glyph_positions) * k + 40) * 4); H = int(size * 1.6 * 4)
    im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im); x = 20 * 4 + (px % 1) * 4; by = int(size * 1.15) * 4 + (base % 1) * 4
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text((x + gp.x_offset * k * 4, by), text[gi.cluster], font=pf, fill=255, anchor='ls'); x += (gp.x_advance * k + track * size) * 4
    m = cv2.resize(np.array(im, np.float32) / 255, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    return m, int(np.floor(px)) - 20, int(np.floor(base)) - int(size * 1.15)
words = S['words']; res = []
for n in range(Ra, Rb + 1):
    r = S['v'][n - S['f0']]; size = SZ['v'][min(len(SZ['v']) - 1, max(0, n - SZ['f0']))][0]
    f = cv2.imread(f'{REF}/{n:03d}.png').astype(np.float32)[:, :, ::-1]
    vis = [k for k in range(len(words)) if r[1 + 3 * k] is not None]
    ms = [mask(words[k], r[1 + 3 * k], r[2 + 3 * k], size) for k in vis]
    pad = 70; xs0 = min(m[1] for m in ms) - pad; xs1 = max(m[1] + m[0].shape[1] for m in ms) + pad
    ys0 = min(m[2] for m in ms) - pad; ys1 = max(m[2] + m[0].shape[0] for m in ms) + pad
    xs0, ys0 = max(0, xs0), max(0, ys0); xs1, ys1 = min(1920, xs1), min(1080, ys1)
    R_ = f[ys0:ys1, xs0:xs1].reshape(-1, 3); hh, ww = ys1 - ys0, xs1 - xs0
    Ms = []
    for m, x0, y0 in ms:
        Z = np.zeros((hh, ww), np.float32); a0, b0 = max(0, y0 - ys0), max(0, x0 - xs0)
        sub = m[max(0, ys0 - y0):, max(0, xs0 - x0):][:hh - a0, :ww - b0]; Z[a0:a0 + sub.shape[0], b0:b0 + sub.shape[1]] = sub; Ms.append(Z)
    yy, xx = np.mgrid[0:hh, 0:ww]; yy = yy / 100.0; xx = xx / 100.0
    bgb = [np.ones(hh * ww), xx.ravel(), yy.ravel(), (xx * yy).ravel(), (xx ** 2).ravel(), (yy ** 2).ravel(), (xx ** 3).ravel(), (xx ** 2 * yy).ravel()]
    best = None
    for sg in [0, 0.5, 0.8, 1.1, 1.5, 2, 2.6, 3.3, 4.2, 5.3, 6.6, 8.2, 10, 12.5, 15, 18, 22]:
        Bs = [(cv2.GaussianBlur(Z, (0, 0), sg) if sg > 0 else Z).ravel() for Z in Ms]
        A = np.stack(Bs + bgb, 1); C, *_ = np.linalg.lstsq(A, R_, rcond=None); e = np.abs(A @ C - R_).mean()
        if best is None or e < best[0]: best = (e, sg, C[:len(Ms)])
    e, sg, C = best; cols = [None] * len(words)
    for i, k in enumerate(vis): cols[k] = [round(float(c), 1) for c in C[i]]
    res.append([sg, cols]); print(n, 'sig', sg, 'error %.2f' % e, ' '.join(f'{words[k][:4]}:{int(C[i].mean())}' for i, k in enumerate(vis)), flush=True)
json.dump({'f0': Ra, 'v': res}, open(out, 'w'))
