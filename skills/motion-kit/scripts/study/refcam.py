# Reference camera by chaining frame-to-frame flow (ORB + RANSAC similarity), smoothed.
# Usage: refcam.py <video> <a> <b> <base> [mask x0,y0,x1,y1]  -> {frame: [s, tx, ty]} with screen_n = s*screen_base + t
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, json, cv2, numpy as np
from scipy.signal import savgol_filter
v, a, b, base = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
roi = [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
cap = cv2.VideoCapture(v); cap.set(cv2.CAP_PROP_POS_FRAMES, a)
fr = []
for n in range(a, b + 1):
    ok, f = cap.read(); fr.append(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY))
orb = cv2.ORB_create(5000); bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
def kd(g):
    m = None
    if roi: m = np.zeros_like(g); m[roi[1]:roi[3], roi[0]:roi[2]] = 255
    return orb.detectAndCompute(g, m)
K = [kd(g) for g in fr]
def step(i, j):  # transform from i to j
    (ki, di), (kj, dj) = K[i], K[j]
    m = bf.match(di, dj)
    M, inl = cv2.estimateAffinePartial2D(np.float32([ki[x.queryIdx].pt for x in m]), np.float32([kj[x.trainIdx].pt for x in m]), method=cv2.RANSAC, ransacReprojThreshold=1.2, maxIters=5000)
    return np.array([np.hypot(M[0, 0], M[1, 0]), M[0, 2], M[1, 2]]), int(inl.sum())
# velocities as log-scale + translation relative to the centre, to smooth without bias
n = len(fr); vel = np.zeros((n, 3)); inls = [0] * n
for i in range(1, n):
    (s, tx, ty), q = step(i - 1, i); inls[i] = q
    vel[i] = [np.log(s), tx, ty]
bad = [i for i in range(1, n) if inls[i] < 60]
for i in bad:  # interpolate the velocities of bad steps
    good = [j for j in range(1, n) if j not in bad]
    vel[i] = [np.interp(i, good, vel[good, k]) for k in range(3)]
med = vel.copy()
for i in range(2, n - 1): med[i] = np.median(vel[i - 1:i + 2], axis=0)
sm = med.copy()
if n > 7: sm[1:] = savgol_filter(med[1:], 5, 2, axis=0)
# integrate: T_i = F_i ∘ T_{i-1};   F: x -> s x + t
T = [np.array([1.0, 0.0, 0.0])]
for i in range(1, n):
    s, tx, ty = np.exp(sm[i, 0]), sm[i, 1], sm[i, 2]; S, X, Y = T[-1]
    T.append(np.array([s * S, s * X + tx, s * Y + ty]))
T = np.array(T); bi = base - a; S0, X0, Y0 = T[bi]
out = {}
for i in range(n):  # relative to the base frame: screen_i = s * screen_base + t
    S, X, Y = T[i]; s = S / S0
    out[a + i] = [round(s, 6), round(X - s * X0, 3), round(Y - s * Y0, 3), inls[i]]
print(json.dumps(out))
