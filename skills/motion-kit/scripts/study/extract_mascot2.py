"""(Origin: ref4 clone, library/dot-assistant; works for any flat-ground 3D character, set GROUND and the key.) Alpha sprites of the mascot over a NON-flat ground (S5: window pink gradient, sidebar, ...).
usage: extract_mascot2.py R0 R1 outdir prefix seed_x,seed_y
Core = B/R < 0.5 (orange), component nearest the previous centroid (seed for the first frame), black eyes/monocle joined (DARKEDGE logic of
extract_mascot.py) and holes filled. Ground under/around it = cv2.inpaint of a crop (Telea) with the body dilated out. Then, as in
extract_mascot.py, d = (R-B) - K_g*R with K_g=(R_g-B_g)/R_g taken from that ground: linear in the mascot's weight over any ground that is a
pink/white/black mix; alpha = d / d_mascot (nearest interior pixel); rgb un-premultiplied against the local ground."""
import sys, json, os
import numpy as np, cv2
from scipy import ndimage as ndi
R0, R1 = int(sys.argv[1]), int(sys.argv[2]); out = sys.argv[3]; pre = sys.argv[4]
seed = np.array([float(v) for v in sys.argv[5].split(',')])
os.makedirs(out, exist_ok=True)
cap = cv2.VideoCapture(os.environ['MOTION_REF']); cap.set(cv2.CAP_PROP_POS_FRAMES, R0)
boxes = {}; prev = seed
for R in range(R0, R1 + 1):
    ok, bgr = cap.read()
    if not ok: break
    a = bgr[:, :, ::-1].astype(np.float32)
    core = (a[:, :, 2] < 0.5 * a[:, :, 0]) & (a[:, :, 0] > 150) & (a[:, :, 1] < a[:, :, 0])
    core = ndi.binary_opening(core, iterations=2)
    lab, n = ndi.label(core)
    if n == 0: continue
    best, bd = None, 1e9
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < 1500: continue
        c = np.array([xs.mean(), ys.mean()]); d = np.hypot(*(c - prev))
        if d < bd: best, bd = i, d
    if best is None: continue
    core = lab == best
    ys, xs = np.where(core); prev = np.array([xs.mean(), ys.mean()])
    if os.environ.get('DARKEDGE'):  # only for profile views; on a UI ground it would glue the UI's dark glyphs to the sprite
        dark = (a[:, :, 0] < 90) & ndi.binary_dilation(core, iterations=40)
        lab2, n2 = ndi.label(dark); hit = np.unique(lab2[ndi.binary_dilation(core, iterations=3) & dark]); hit = hit[hit > 0]
        core = core | np.isin(lab2, hit)
    pc = np.pad(core, 3, mode='edge'); filled = ndi.binary_fill_holes(pc)[3:-3, 3:-3]
    ys, xs = np.where(filled)
    y0, y1, x0, x1 = max(ys.min() - 70, 0), min(ys.max() + 71, 1080), max(xs.min() - 70, 0), min(xs.max() + 71, 1920)
    A = a[y0:y1, x0:x1]; F = filled[y0:y1, x0:x1]
    mask = ndi.binary_dilation(F, iterations=14).astype(np.uint8) * 255
    G = cv2.inpaint(np.clip(A, 0, 255).astype(np.uint8), mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
    G = cv2.GaussianBlur(G, (0, 0), 3)
    K = (G[:, :, 0] - G[:, :, 2]) / np.maximum(G[:, :, 0], 1)
    d = (A[:, :, 0] - A[:, :, 2]) - K * A[:, :, 0]
    sure = ndi.binary_erosion(F, iterations=5)
    idx = ndi.distance_transform_edt(~sure, return_distances=False, return_indices=True)
    nearest = A[idx[0], idx[1]]
    dm = (nearest[:, :, 0] - nearest[:, :, 2]) - K * nearest[:, :, 0]
    alpha = np.clip(d / np.maximum(dm, 30), 0, 1)
    alpha[sure] = 1
    alpha[~ndi.binary_dilation(F, iterations=8)] = 0
    alpha[F & ~core[y0:y1, x0:x1] & ndi.binary_erosion(F, iterations=2)] = 1
    al = np.maximum(alpha, 1e-3)[:, :, None]
    rgb = np.clip((A - (1 - al) * G) / al, 0, 255)
    rgb = np.where(alpha[:, :, None] > 0.02, rgb, nearest)
    yy, xx = np.where(alpha > 0.01); by0, by1, bx0, bx1 = max(yy.min() - 2, 0), min(yy.max() + 3, A.shape[0]), max(xx.min() - 2, 0), min(xx.max() + 3, A.shape[1])
    rgba = np.dstack([rgb, alpha[:, :, None] * 255])[by0:by1, bx0:bx1].astype(np.uint8)
    cv2.imwrite(f'{out}/{pre}{R:04d}.png', rgba[:, :, [2, 1, 0, 3]], [cv2.IMWRITE_PNG_COMPRESSION, 9])
    boxes[R] = [int(x0 + bx0), int(y0 + by0), int(bx1 - bx0), int(by1 - by0)]
json.dump(boxes, open(f'{out}/{pre}boxes.json', 'w')); print(len(boxes), 'frames')
