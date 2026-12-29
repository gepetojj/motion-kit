# [S6] Pose of the lib cursor (white interior, blue outline of 32 units) by masked template matching (TM_CCOEFF_NORMED),
# a grid of scale and rotation, searched in a window around the previous pose. For frames where the blue light confuses curfit.py.
# Usage: curtm_s6.py a b x y out.json [s0 rot0]
import sys, json, cv2, numpy as np
import os
SP = os.environ.get('S6REF', 'work/scratch/s6/ref/')
a, b, x, y = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
s0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0.4; r0 = float(sys.argv[7]) if len(sys.argv) > 7 else 24
P = np.float32([[7, 8], [154, 156.5], [67.5, 159], [7, 215]]); O = 40
def tmpl(s, rot):
    th = np.radians(rot); Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    q = (P * s) @ Rm.T + O; S = 4
    inner = np.zeros((140 * S, 140 * S), np.uint8); cv2.fillPoly(inner, [np.round(q * S).astype(np.int32)], 255, lineType=cv2.LINE_AA)
    k = int(round(2 * 32 * s * S)) | 1; outer = cv2.dilate(inner, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    inner = cv2.resize(inner, (140, 140), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; outer = cv2.resize(outer, (140, 140), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    img = outer[..., None] * np.float32([248, 129, 62]) * (1 - inner[..., None]) + inner[..., None] * 254
    m = cv2.dilate((outer > 0.02).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    return img.astype(np.float32), m
out = {}
for R in (range(a, b + 1) if b >= a else range(a, b - 1, -1)):
    f = cv2.imread(f'{SP}{R}.png').astype(np.float32)
    X0, Y0 = int(max(0, x - 100)), int(max(0, y - 100)); X1, Y1 = int(min(1920, x + 200)), int(min(1080, y + 200))
    reg = f[Y0:Y1, X0:X1]; best = None
    for s in np.arange(s0 - 0.02, s0 + 0.021, 0.02):
        for rot in np.arange(r0 - 4, r0 + 4.1, 2):
            T, M = tmpl(s, rot)
            res = cv2.matchTemplate(reg, T, cv2.TM_CCOEFF_NORMED, mask=np.repeat(M[..., None], 3, 2))
            res[~np.isfinite(res)] = -1
            _, mv, _, ml = cv2.minMaxLoc(res)
            if best is None or mv > best[0]: best = (mv, s, rot, ml)
    mv, s, rot, (u, v) = best; x, y = X0 + u + O, Y0 + v + O; s0, r0 = s, rot
    out[R] = [round(float(x), 1), round(float(y), 1), round(float(s), 3), round(float(rot), 1), round(float(mv), 3)]
    print(R, out[R], flush=True)
json.dump(out, open(sys.argv[5], 'w'))
