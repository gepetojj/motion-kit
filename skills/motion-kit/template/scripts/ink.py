"""Prepares a line drawing to be drawn on along its line by <Ink> (src/kit/hand.tsx).

  python scripts/ink.py drawing.png public/<id>/drawing.png [--scale 3] [--box x0,y0,x1,y1]

Reads a PNG with transparency, or dark lines on a light ground. Writes red = how much ink, green = when the pen passes (0 to 255). Largest line first, each from one end to the other.
Needs: pip install numpy pillow scipy scikit-image. Lines only: a filled area has no line to follow.
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric

a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('out'); a.add_argument('--scale', type=int, default=3); a.add_argument('--box'); a = a.parse_args()
im = Image.open(a.src).convert('RGBA')
if a.box: im = im.crop(tuple(map(int, a.box.split(','))))
px = np.asarray(im).astype(np.float32)
al = px[..., 3] / 255 if px[..., 3].min() < 250 else np.clip(1.08 - px[..., :3].mean(2) / 255 * 1.1, 0, 1)
ys, xs = np.where(al > .2)
if not len(ys): raise SystemExit('ink: no line found; the drawing needs transparency, or dark lines on a light ground')
al = np.pad(al[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 6)
size = (al.shape[1] * a.scale, al.shape[0] * a.scale); grow = lambda m: np.asarray(Image.fromarray(m.astype(np.float32)).resize(size, Image.BICUBIC))
ink = al > .3; lab, _ = nd.label(ink, np.ones((3, 3))); parts = [(s, lab[s] == i + 1) for i, s in enumerate(nd.find_objects(lab))]
parts = sorted([p for p in parts if p[1].sum() >= 6], key=lambda p: -p[1].sum()); when = np.full(al.shape, -1.); t = 0.
for s, m in parts:
    cost = np.where(m, 1., -1); far = lambda q: np.where(m, MCP_Geometric(cost).find_costs([q])[0], -1.); yy, xx = np.where(m); j = np.argmin(yy + .2 * xx)
    d = far((yy[j], xx[j])); d = far(np.unravel_index(np.argmax(d), d.shape))  # from one end to the other
    w = when[s]; w[m] = t + d[m]; t += (d.max() + 4) * .65  # the next line starts before this one ends
idx = nd.distance_transform_edt(when < 0, return_distances=False, return_indices=True); when = when[tuple(idx)] / when.max()
edge = 1 / (1 + np.exp(-(nd.gaussian_filter(grow(al), a.scale * .5) - .5) * 14)); edge[edge < .02] = 0
Image.fromarray(np.dstack([edge * 255, np.clip(grow(when), 0, 1) * 255, np.zeros(edge.shape)]).astype(np.uint8)).save(a.out)
print(f'wrote {a.out}, {size[0]}x{size[1]}, {len(parts)} lines')
