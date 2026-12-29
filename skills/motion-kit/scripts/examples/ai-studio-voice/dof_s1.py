# [S1] Depth of field of a text: blur σ per screen band (a grid of bilinear "hats") and colour per piece of the text.
# Model (premultiplied): ref = ground·(1 − Σ_k w_k·blur(A, σ_k)) + Σ_k w_k·blur(Σ_j c_j·M_j, σ_k); ground = polynomial of degree 3 in x,y.
# Usage: dof_s1.py layout.json out.json [--scale 0.5] [--bx 0,240,...] [--by 540] [--sig 0,1,...] [--frames a-b]
#   layout.json: {"R": [[text, pen_x, base, size, wght, track, piece_px], ...], ...}
#   piece_px > 0 cuts the item's mask into vertical slices of that width (each slice its own colour); 0 = one colour per item.
import sys, io, json, argparse, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); ap.add_argument('layout'); ap.add_argument('out')
ap.add_argument('--scale', type=float, default=0.5); ap.add_argument('--bx', default='0,320,640,960,1280,1600,1920'); ap.add_argument('--by', default='540')
ap.add_argument('--sig', default='0,0.7,1.2,2,3,4.5,6,8,11,15,20,27,36,48'); ap.add_argument('--frames', default=''); ap.add_argument('--pad', type=int, default=80)
ap.add_argument('--roi', default='')
o = ap.parse_args()
D = 'work/marketing/motion/video/public/clone/'
REF = 'work/scratch/s1/ref'
t = TTFont(D + 'google-sans.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue(); face = hb.Face(hb.Blob(data))
S = o.scale; W, H = int(1920 * S), int(1080 * S)
BX = [float(v) for v in o.bx.split(',')]; BY = [float(v) for v in o.by.split(',')]; SIG = [float(v) for v in o.sig.split(',')]
def hat(cs, n, sc):
    p = (np.arange(n) + 0.5) / sc; out = []
    for i, c in enumerate(cs):
        w = np.interp(p, cs, [1.0 if j == i else 0.0 for j in range(len(cs))]); out.append(w)
    return out
WX, WY = hat(BX, W, S), hat(BY, H, S); WB = [(wy[:, None] * wx[None, :]).astype(np.float32) for wy in WY for wx in WX]
fonts = {}
def render(item):
    txt, px, base, size, wg, tr = item[:6]
    hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': 18})
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    key = (round(size * 2 / S * S, 1), wg)
    if key not in fonts:
        pf = ImageFont.truetype(io.BytesIO(data), size=max(1, int(round(size * 2 * S)))); pf.set_variation_by_axes([18, wg]); fonts[key] = pf
    pf = fonts[key]; im = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(im); x = px
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 2 * S, base * 2 * S), txt[gi.cluster], font=pf, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    return cv2.resize(np.array(im, np.float32) / 255, (W, H), interpolation=cv2.INTER_AREA), px, x
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx /= W; yy /= H
POLY = [np.ones((H, W), np.float32), xx, yy, xx * yy, xx ** 2, yy ** 2, xx ** 3, yy ** 3, xx ** 2 * yy, xx * yy ** 2]
L = json.load(open(o.layout)); res = {}
fr = sorted(int(k) for k in L)
if o.frames: a, b_ = [int(v) for v in o.frames.split('-')]; fr = [n for n in fr if a <= n <= b_]
for n in fr:
    ref = cv2.resize(cv2.imread(f'{REF}/{n:03d}.png')[:, :, ::-1].astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    comps, desc = [], []
    for ii, item in enumerate(L[str(n)]):
        M, x0, x1 = render(item); ch = item[6] if len(item) > 6 else 0
        if ch and ch > 0:
            edges = np.arange(x0, x1 + ch, ch)
            for a, b_ in zip(edges[:-1], edges[1:]):
                Z = M.copy(); Z[:, :max(0, int(a * S))] = 0; Z[:, max(0, int(b_ * S)):] = 0
                if Z.sum() > 2: comps.append(Z); desc.append([ii, round(float(a), 1), round(float(b_), 1)])
        else: comps.append(M); desc.append([ii, round(float(x0), 1), round(float(x1), 1)])
    A = np.clip(sum(comps), 0, 1)
    ys, xs = np.nonzero(cv2.dilate((A > 0.02).astype(np.uint8), np.ones((int(o.pad * S) * 2 + 1,) * 2, np.uint8)))
    roi = np.zeros((H, W), bool); roi[ys, xs] = True
    if o.roi: X0, Y0, X1, Y1 = [int(int(v) * S) for v in o.roi.split(',')]; r2 = np.zeros_like(roi); r2[Y0:Y1, X0:X1] = True; roi &= r2
    R_ = ref[roi]
    cache = {}
    def blurred(j, s):
        if (j, s) not in cache:
            src = comps[j] if j >= 0 else A
            cache[(j, s)] = (cv2.GaussianBlur(src, (0, 0), s * S) if s > 0 else src)[roi]
        return cache[(j, s)]
    WR = [w[roi] for w in WB]; PR = [p[roi] for p in POLY]; J = list(range(len(comps))) + [-1]
    def lsq(T):
        cols = [T[j] for j in range(len(comps))] + [p * (1 - T[-1]) for p in PR]
        Mx = np.stack(cols, 1); C, *_ = np.linalg.lstsq(Mx, R_, rcond=None); return float(np.abs(Mx @ C - R_).mean()), C
    sig = [SIG[len(SIG) // 3]] * len(WB)
    T = {j: sum(WR[k] * blurred(j, sig[k]) for k in range(len(WB))) for j in J}
    e, C = lsq(T)
    for it in range(2):
        for k in range(len(WB)):
            if WR[k].max() < 0.05: continue
            best = (e, sig[k], C)
            for s_ in SIG:
                if s_ == sig[k]: continue
                T2 = {j: T[j] + WR[k] * (blurred(j, s_) - blurred(j, sig[k])) for j in J}
                e2, C2 = lsq(T2)
                if e2 < best[0]: best = (e2, s_, C2)
            if best[1] != sig[k]:
                T = {j: T[j] + WR[k] * (blurred(j, best[1]) - blurred(j, sig[k])) for j in J}; sig[k] = best[1]
            e, C = best[0], best[2]
    cols = [[round(float(v), 1) for v in C[j]] for j in range(len(comps))]
    res[n] = {'sig': sig, 'err': round(e, 2), 'comps': desc, 'col': cols}
    print(n, 'error %.2f' % e, 'sig', sig, flush=True)
    json.dump({'bx': BX, 'by': BY, 'frames': res}, open(o.out, 'w'))  # partial save at every frame (resumable)
json.dump({'bx': BX, 'by': BY, 'frames': res}, open(o.out, 'w'))
