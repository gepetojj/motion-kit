# [S1] Tracks each word of a line frame by frame (x of the origin, baseline), size per frame given by a table.
# Usage: wordtrack_s1.py Ra Rb "words" "entry_frames" sizes.json(f0,v:[[size]]) track x0 base0 out.json [wght] [font] [opsz] [blur]
import sys, io, json, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
Ra, Rb, words, ent = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3].split(), [int(v) for v in sys.argv[4].split(',')]
SZ = json.load(open(sys.argv[5])); track = float(sys.argv[6]); x0, b0 = float(sys.argv[7]), float(sys.argv[8]); out = sys.argv[9]
wg = int(sys.argv[10]) if len(sys.argv) > 10 else 400; fn = sys.argv[11] if len(sys.argv) > 11 else 'google-sans'; OP = float(sys.argv[12]) if len(sys.argv) > 12 else 18
BL = float(sys.argv[13]) if len(sys.argv) > 13 else 0.9
t = TTFont(D + fn + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
face = hb.Face(hb.Blob(data)); hf = hb.Font(face); hf.set_variations({'wght': wg, 'opsz': OP})
def adv(txt, size):
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    return [(txt[gi.cluster], gp.x_advance * k + track * size) for gi, gp in zip(buf.glyph_infos, buf.glyph_positions)]
fonts = {}
def tmpl(txt, size):
    size = round(size, 1); key = (txt, size)
    if key in fonts: return fonts[key]
    pf = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 4)))
    try: pf.set_variation_by_axes([OP, wg][:len(pf.get_variation_axes())] if fn != 'inter' else [OP, wg])
    except Exception: pass
    BY, HC = int(1.15 * size), int(1.6 * size); W = 4 * (int(sum(a for _, a in adv(txt, size))) + 12)
    im = Image.new('L', (W, HC * 4), 0); dr = ImageDraw.Draw(im); xx = 6 * 4
    for ch, a in adv(txt, size): dr.text((xx, BY * 4), ch, font=pf, fill=255, anchor='ls'); xx += a * 4
    T = cv2.GaussianBlur(cv2.resize(np.array(im, np.float32) / 255, (W // 4, HC), interpolation=cv2.INTER_AREA), (0, 0), BL)
    fonts[key] = (T, BY); return fonts[key]
def sub(r, ml, mv, ax):
    i = ml[ax]; n = r.shape[1 - ax]
    if not (0 < i < n - 1): return 0.0
    a = r[ml[1], i - 1] if ax == 0 else r[i - 1, ml[0]]; c = r[ml[1], i + 1] if ax == 0 else r[i + 1, ml[0]]
    return 0.5 * (a - c) / (a - 2 * mv + c + 1e-9)
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, Ra)
pos = {}; rows = []; dlt = 0.0
for n in range(Ra, Rb + 1):
    g = cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    size = SZ['v'][min(len(SZ['v']) - 1, max(0, n - SZ['f0']))][0]
    row = [size]; prevx = None
    for k, wd in enumerate(words):
        if n < ent[k]: row += [None, None, None]; continue
        T, BY = tmpl(wd, size); th, tw = T.shape
        if wd in pos: px, pb, m = pos[wd][0] + (dlt if k else 0), pos[wd][1], (70 if k == 0 else 10)
        else:
            px = (prevx if prevx is not None else x0); pb = rows[-1] and b0 if False else (pos[words[k - 1]][1] if k else b0); m = 60
        X, Y = int(round(px)) - 6, int(round(pb)) - BY
        win = g[Y - 6:Y + th + 6, X - m:X + tw + m]
        r = cv2.matchTemplate(win, T, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        wx = X - m + ml[0] + sub(r, ml, mv, 0) + 6; wb = Y - 6 + ml[1] + sub(r, ml, mv, 1) + BY
        if k == 0: dlt = wx - pos[wd][0] if wd in pos else 0.0
        pos[wd] = (wx, wb); row += [round(float(wx), 2), round(float(wb), 2), round(float(mv), 3)]
        prevx = wx + sum(a for _, a in adv(wd, size)) + sum(a for _, a in adv(' ', size))
    rows.append(row)
    print(n, ' '.join(f'{wd}:{row[1 + 3 * k]:.1f},{row[2 + 3 * k]:.1f}({row[3 + 3 * k]:.2f})' for k, wd in enumerate(words) if row[1 + 3 * k] is not None), flush=True)
json.dump({'f0': Ra, 'words': words, 'v': rows}, open(out, 'w'))
