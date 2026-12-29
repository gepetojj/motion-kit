"""Measures a product on a shop photograph, so that it can be built (src/kit/solid.ts). The photograph is measured, never shown.

  python scripts/trace.py photo.png [--long 10] [--points 28] [--turn 0] [--box x0,y0,x1,y1]

Needs a photograph from straight above or straight from the side, on a plain ground or with transparency. Prints the outline as [x, z] pairs for `slab`, the longer side `--long` units, the middle at 0, and the
colours that cover most of it; writes photo-traced.png to look at. Needs: pip install numpy pillow scipy.
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('--long', type=float, default=10); p.add_argument('--points', type=int, default=28); p.add_argument('--turn', type=float, default=0); p.add_argument('--box'); a = p.parse_args()
im = Image.open(a.src).convert('RGBA')
if a.box: im = im.crop(tuple(map(int, a.box.split(','))))
if a.turn: im = im.rotate(a.turn, expand=True, resample=Image.BICUBIC)
im.thumbnail((1400, 1400)); px = np.asarray(im).astype(float)
if px[..., 3].min() < 128: m = px[..., 3] > 128
else:
    rim = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])[:, :3]; ground = np.median(rim, 0); far = np.abs(px[..., :3] - ground).max(2)
    m = far > max(22, 4 * np.median(np.abs(rim - ground).max(1)))
m = nd.binary_fill_holes(nd.binary_opening(nd.binary_closing(m, iterations=3), iterations=2)); lab, n = nd.label(m)
if not n: raise SystemExit('trace: nothing stands out from the ground; give a photograph on a plain ground, or cut it with --box')
m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1))); ys, xs = np.where(m)
if m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any(): print('note: the thing touches the edge of the photograph; its outline there is the edge')
# walk round the border (Moore neighbours)
s = (int(ys[0]), int(xs[ys == ys[0]].min())); q = np.pad(m, 1); D = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]; at, d, ring = s, 0, [s]
for _ in range(8 * m.sum()):
    for k in range(8):
        e = (d + 6 + k) % 8; y, x = at[0] + D[e][0], at[1] + D[e][1]
        if q[y + 1, x + 1]: at, d = (y, x), e; break
    if at == s: break
    ring.append(at)
r = np.array(ring, float); r = np.stack([nd.gaussian_filter1d(r[:, i], 4, mode='wrap') for i in (0, 1)], 1) if len(r) > 60 else r
step = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[r, r[:1]], axis=0).T))]; w = np.linspace(0, step[-1], a.points, endpoint=False); c = np.r_[r, r[:1]]; pts = np.stack([np.interp(w, step, c[:, i]) for i in (0, 1)], 1)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; k = a.long / max(y1 - y0, x1 - x0); mid = ((y0 + y1) / 2, (x0 + x1) / 2)
print(f'{(x1 - x0) * k:.2f} wide, {(y1 - y0) * k:.2f} long; it fills {m.sum() / ((y1 - y0) * (x1 - x0)):.0%} of its box')
print('outline = ' + json.dumps([[round((x - mid[1]) * k, 2), round((y - mid[0]) * k, 2)] for y, x in pts]))
inside = Image.fromarray(px[..., :3][m].astype(np.uint8).reshape(1, -1, 3)).quantize(6, kmeans=3); pal = np.array(inside.getpalette()[:18]).reshape(-1, 3); num = np.bincount(np.asarray(inside).ravel(), minlength=6)
print('colours: ' + ', '.join(f'#{pal[i][0]:02x}{pal[i][1]:02x}{pal[i][2]:02x} {num[i] / num.sum():.0%}' for i in np.argsort(-num) if num[i] > 0.03 * num.sum()) + ' (lit by the shop: the matter itself is a little darker)')
draw = im.convert('RGB'); g = ImageDraw.Draw(draw); g.line([(x, y) for y, x in np.r_[pts, pts[:1]]], fill=(255, 0, 80), width=3); [g.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(255, 0, 80)) for y, x in pts]
o = os.path.splitext(a.src)[0] + '-traced.png'; draw.save(o); print('look at ' + o)
