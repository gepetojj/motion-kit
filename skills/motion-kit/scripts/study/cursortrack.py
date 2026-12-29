# Initial cursor track: outer contour (blue + white core) -> 4 vertices -> similarity with the template.
# Usage: cursortrack.py <video> <a> <b> [template.json] > initial.json   (then interpolate the good frames and run curfit.py)
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
v, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
def mask(f):
    B, G, R = [f[:, :, i].astype(int) for i in range(3)]
    blue = ((B > 170) & (R < 120) & (G > 70) & (G < 180) & (B - R > 100)).astype(np.uint8)
    wh = ((B > 225) & (G > 225) & (R > 225)).astype(np.uint8)
    near = cv2.dilate(wh, np.ones((15, 15), np.uint8)); blue = blue & near
    k = cv2.connectedComponentsWithStats(blue, 8)
    if k[0] < 2: return None
    i = 1 + int(np.argmax(k[2][1:, 4]))
    if k[2][i][4] < 200: return None
    bl = (k[1] == i).astype(np.uint8)
    # fill the interior: everything inside the outer contour of the blue
    cs, _ = cv2.findContours(bl, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea); return c, bl
def quad(c):
    per = cv2.arcLength(c, True)
    for eps in np.linspace(0.02, 0.12, 30):
        p = cv2.approxPolyDP(c, eps * per, True)
        if len(p) == 4: return p.reshape(4, 2).astype(np.float32)
    return None
def order(p):
    # tip = vertex with the smallest interior angle; then follow the direction of the contour
    ang = []
    for i in range(4):
        u = p[i - 1] - p[i]; w = p[(i + 1) % 4] - p[i]
        ang.append(np.degrees(np.arccos(np.dot(u, w) / np.linalg.norm(u) / np.linalg.norm(w))))
    t = (int(np.argmax(ang)) + 2) % 4; q = np.roll(p, -t, axis=0)
    # force a fixed orientation (clockwise on screen)
    u, w = q[1] - q[0], q[3] - q[0]
    if u[0] * w[1] - u[1] * w[0] < 0: q = np.array([q[0], q[3], q[2], q[1]])
    return q, sorted(ang)
cap = cv2.VideoCapture(v); cap.set(cv2.CAP_PROP_POS_FRAMES, a); out = {}
for n in range(a, b + 1):
    ok, f = cap.read(); r = mask(f)
    if r is None: continue
    c, bl = r; x, y, w, h = cv2.boundingRect(c)
    if x <= 0 or y <= 0 or x + w >= f.shape[1] or y + h >= f.shape[0]: continue  # cut by the edge
    p = quad(c)
    if p is None: continue
    q, ang = order(p)
    out[n] = {'q': q.round(1).tolist(), 'area': float(cv2.contourArea(c)), 'ang': [round(float(x), 1) for x in ang]}
T = np.float32([[0, 0], [160, 164], [76, 164], [0, 222]])  # template (frame 425): tip, right corner, notch, bottom corner
res = {}
for n, d in out.items():
    q = np.float32(d['q']); M, _ = cv2.estimateAffinePartial2D(T, q, method=cv2.LMEDS)
    if M is None: continue
    s = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
    err = float(np.abs(T @ M[:, :2].T + M[:, 2] - q).max())
    res[n] = [round(float(M[0, 2]), 1), round(float(M[1, 2]), 1), round(s, 4), round(rot, 2), round(err, 1)]
print(json.dumps(res))
