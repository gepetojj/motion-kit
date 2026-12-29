# Unwarp reference frames into the scene's WORLD (the base frame's layout) through a measured camera, so text, borders and
# opacity can be measured flat, as if the camera never moved. Writes $WDIR/<frame>.png (default ./world).
# Usage: unwarp.py <camera.json> <Ra> <Rb>
#   camera.json: {"f0": n, "v": [[s, tx, ty], ...]}  (screen = s*world + t; from reftrack/refcam)  or
#                {"f0": n, "v": [[h0..h8], ...]}     (homography world -> screen, row by row; from homog/homanchor)
import os, sys, json, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _env import ref
cam, Ra, Rb = json.load(open(sys.argv[1])), int(sys.argv[2]), int(sys.argv[3]); out = os.environ.get('WDIR', 'world'); os.makedirs(out, exist_ok=True)
c = cv2.VideoCapture(ref()); c.set(cv2.CAP_PROP_POS_FRAMES, Ra)
for R in range(Ra, Rb + 1):
    ok, f = c.read()
    if not ok: break
    v = cam['v'][min(max(R - cam['f0'], 0), len(cam['v']) - 1)]
    H = np.array([[v[0], 0, v[1]], [0, v[0], v[2]], [0, 0, 1]]) if len(v) == 3 else np.array(v, float).reshape(3, 3)
    w = cv2.warpPerspective(f, np.linalg.inv(H), (f.shape[1], f.shape[0]), flags=cv2.INTER_LINEAR)
    cv2.imwrite(f'{out}/{R}.png', w)
print(f'wrote {out}/{Ra}..{Rb}.png')
