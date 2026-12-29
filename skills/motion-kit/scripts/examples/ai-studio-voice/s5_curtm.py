# [S5] Copy of curtm_s6.py that reads the video directly, with a wide grid of rotation/scale and a blurred template (cursor blurred at the entry of A).
# Usage: s5_curtm.py a b table.json out.json  (table {f0, v:[[x,y,s,rot]]} gives the search window)
import sys, json, cv2, numpy as np
a, b = int(sys.argv[1]), int(sys.argv[2]); tab = json.load(open(sys.argv[3]))
P = np.float32([[7, 8], [154, 156.5], [67.5, 159], [7, 215]]); O = 110; N = 260
def tmpl(s, rot, sig):
    th = np.radians(rot); Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    q = (P * s) @ Rm.T + O; S = 2
    inner = np.zeros((N * S, N * S), np.uint8); cv2.fillPoly(inner, [np.round(q * S).astype(np.int32)], 255, lineType=cv2.LINE_AA)
    k = int(round(2 * 32 * s * S)) | 1; outer = cv2.dilate(inner, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    inner = cv2.resize(inner, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; outer = cv2.resize(outer, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    if sig > 0.3: inner = cv2.GaussianBlur(inner, (0, 0), sig); outer = cv2.GaussianBlur(outer, (0, 0), sig)
    img = outer[..., None] * np.float32([248, 129, 62]) * (1 - inner[..., None]) + inner[..., None] * 254
    m = cv2.dilate((outer > 0.05).astype(np.uint8), np.ones((5, 5), np.uint8))
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return img[y0:y1, x0:x1].astype(np.float32), m[y0:y1, x0:x1].astype(np.float32), x0, y0
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(1, a); out = {}
for R in range(a, b + 1):
    f = cap.read()[1].astype(np.float32); x, y = tab['v'][R - tab['f0']][:2]
    X0, Y0 = int(max(0, x - 260)), int(max(0, y - 260)); X1, Y1 = int(min(1920, x + 260)), int(min(1080, y + 260))
    reg = f[Y0:Y1, X0:X1]; best = None
    for sig in (0, 2, 4):
        for s in np.arange(0.36, 0.74, 0.04):
            for rot in np.arange(-180, 180, 10):
                T, M, ox, oy = tmpl(s, rot, sig)
                if T.shape[0] >= reg.shape[0] or T.shape[1] >= reg.shape[1]: continue
                res = cv2.matchTemplate(reg, T, cv2.TM_CCOEFF_NORMED, mask=np.repeat(M[..., None], 3, 2)); res[~np.isfinite(res)] = -1
                _, mv, _, ml = cv2.minMaxLoc(res)
                if best is None or mv > best[0]: best = (mv, s, rot, sig, ml[0] - ox + O, ml[1] - oy + O)
    mv, s, rot, sig, u, v = best
    out[R] = [round(float(X0 + u), 1), round(float(Y0 + v), 1), round(float(s), 3), float(rot), sig, round(float(mv), 3)]
    print(R, out[R], flush=True)
json.dump(out, open(sys.argv[4], 'w'))
