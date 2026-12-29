# Sweep a constant input prop over values and pick, per frame, the value with the highest SSIM against the reference.
# Run from the film project. Usage: sweep.py <film_id> <R0> <prop> <v1,v2,...> <f_a> <f_b>   (f = film frame)
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, os, json, subprocess, cv2, numpy as np
comp, R0, prop, vals, fa, fb = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4].split(','), int(sys.argv[5]), int(sys.argv[6])
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
V = _os.getcwd()  # the film project (run from it)
a = cv2.VideoCapture(ref()); a.set(1, R0 + fa); ref = [cv2.cvtColor(a.read()[1], cv2.COLOR_BGR2GRAY) for _ in range(fa, fb + 1)]
frames = ','.join(str(f) for f in range(fa, fb + 1)); S = {}
for v in vals:
    env = dict(os.environ, MOTION_PROPS=json.dumps({prop: v}), MOTION_STILLS=frames)
    subprocess.run(['npm', 'run', 'stills', comp], cwd=V, env=env, capture_output=True, check=True)
    S[v] = [ssim(ref[i], cv2.cvtColor(cv2.imread(f'{V}/out/{comp}/stills/{f:04d}.png'), cv2.COLOR_BGR2GRAY)) for i, f in enumerate(range(fa, fb + 1))]
for i, f in enumerate(range(fa, fb + 1)):
    best = max(vals, key=lambda v: S[v][i]); print(R0 + f, best, ' '.join(f'{v}:{S[v][i]:.4f}' for v in vals))
