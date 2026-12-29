"""(Origin: ref4 clone, library/dot-assistant; works for any flat-ground 3D character, set GROUND and the key.) Alpha sprites of the fuzzy mascot from the ref4 reference, against a flat ground.
usage: extract_mascot.py R0 R1 outdir prefix [dmin=40] [box=x0,y0,x1,y1]
Per frame: d = (R-B) - k*R is linear in the mixture weight of the mascot against the flat ground AND against black text
(a pink/black mix keeps (R-B)/R = k, so d = 0), so alpha = d / d_mascot, with d_mascot taken from the nearest sure-interior pixel.
Interior = d > dmin, largest component, holes filled (eyes, monocle). Writes <prefix>NNNN.png (RGBA, cropped) + <prefix>boxes.json."""
import sys, json, os
import numpy as np, cv2
from scipy import ndimage as ndi
R0, R1 = int(sys.argv[1]), int(sys.argv[2]); out = sys.argv[3]; pre = sys.argv[4]
dmin = float(sys.argv[5]) if len(sys.argv) > 5 else 40
box = [int(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
os.makedirs(out, exist_ok=True)
G = np.array([float(v) for v in os.environ.get('GROUND', '247,182,175').split(',')]); K = (G[0] - G[2]) / G[0]  # env GROUND='r,g,b' (S7 white: 254,254,254)
cap = cv2.VideoCapture(os.environ['MOTION_REF']); cap.set(cv2.CAP_PROP_POS_FRAMES, R0)
boxes = {}
for R in range(R0, R1 + 1):
    ok, bgr = cap.read()
    if not ok: break
    a = bgr[:, :, ::-1].astype(np.float32)
    if box:
        m = np.zeros(a.shape[:2], bool); m[box[1]:box[3], box[0]:box[2]] = True
    else: m = np.ones(a.shape[:2], bool)
    d = (a[:, :, 0] - a[:, :, 2]) - K * a[:, :, 0]
    core = (d > dmin) & m
    lab, n = ndi.label(core)
    if n == 0: continue
    sizes = ndi.sum(core, lab, range(1, n + 1)); core = lab == (1 + int(np.argmax(sizes)))
    if core.sum() < 400: continue
    if os.environ.get('DARKEDGE'):  # black eyes / monocle poking out of the body: dark components touching it join the sprite (never for text-overlap frames)
        dark = (a[:, :, 0] < 0.45 * G[0]) & m
        lab2, n2 = ndi.label(dark); touch = ndi.binary_dilation(core, iterations=3)
        hit = np.unique(lab2[touch & dark]); hit = hit[hit > 0]
        darkc = np.isin(lab2, hit)
        core = core | darkc
    pc = np.pad(core, 3, mode='edge'); filled = ndi.binary_fill_holes(pc)[3:-3, 3:-3]  # edge-padded: a body cut by the frame edge keeps its holes closed
    sure = ndi.binary_erosion(filled, iterations=5)
    idx = ndi.distance_transform_edt(~sure, return_distances=False, return_indices=True)
    Mc = ndi.uniform_filter(a * sure[:, :, None], size=1)  # nearest interior colour
    nearest = a[idx[0], idx[1]]
    dm = (nearest[:, :, 0] - nearest[:, :, 2]) - K * nearest[:, :, 0]
    alpha = np.clip(d / np.maximum(dm, 30), 0, 1)
    alpha[sure] = 1
    if os.environ.get('DARKEDGE'):
        da = np.clip(1 - a[:, :, 0] / G[0], 0, 1); region = ndi.binary_dilation(darkc, iterations=3) & ~ndi.binary_erosion(filled, iterations=1)
        alpha = np.where(region, np.maximum(alpha, da), alpha)
    near = ndi.binary_dilation(filled, iterations=8)
    alpha[~near] = 0
    alpha[filled & ~ndi.binary_erosion(filled, iterations=5) & (alpha < 0.999)] = np.maximum(alpha, 0)[filled & ~ndi.binary_erosion(filled, iterations=5) & (alpha < 0.999)]
    # holes (eyes etc.) fully opaque
    alpha[filled & ~core & ndi.binary_erosion(filled, iterations=2)] = 1
    # un-premultiply against the flat ground
    al = np.maximum(alpha, 1e-3)[:, :, None]
    rgb = np.clip((a - (1 - al) * G) / al, 0, 255)
    rgb = np.where(alpha[:, :, None] > 0.02, rgb, nearest)
    ys, xs = np.where(alpha > 0.01); y0, y1, x0, x1 = max(ys.min() - 2, 0), min(ys.max() + 3, a.shape[0]), max(xs.min() - 2, 0), min(xs.max() + 3, a.shape[1])
    rgba = np.dstack([rgb, alpha[:, :, None] * 255])[y0:y1, x0:x1].astype(np.uint8)
    cv2.imwrite(f'{out}/{pre}{R:04d}.png', rgba[:, :, [2, 1, 0, 3]], [cv2.IMWRITE_PNG_COMPRESSION, 9])
    boxes[R] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
json.dump(boxes, open(f'{out}/{pre}boxes.json', 'w'))
print(len(boxes), 'frames')
