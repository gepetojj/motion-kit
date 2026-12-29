# Correct a content homography with tracked anchors (ref x render): affine per frame, smoothed; identity without anchors.
# Usage: homanchor.py <hom.json> <out.json> <track1.txt> <track2.txt> ...
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, re, json, numpy as np
from scipy.signal import savgol_filter
Hj = json.load(open(sys.argv[1])); out = sys.argv[2]
pts = {}
for fn in sys.argv[3:]:
    for line in open(fn):
        m = re.match(r'(\d+) ref ([\d.-]+),([\d.-]+) s[\d.]+ c([\d.]+) \| mine ([\d.-]+),([\d.-]+) s[\d.]+ c([\d.]+)', line)
        if not m: continue
        R, rx, ry, rc, mx, my, mc = int(m[1]), *map(float, m.group(2, 3, 4, 5, 6, 7))
        if rc > 0.8 and mc > 0.8 and abs(rx - mx) < 40 and abs(ry - my) < 40: pts.setdefault(R, []).append((mx, my, rx, ry))
Rs = list(range(Hj['f0'], Hj['f0'] + len(Hj['v']))); P = []
for R in Rs:
    p = pts.get(R, [])
    if len(p) >= 3 and R <= 456:
        # isotropic scale + translation (3 parameters): u = s*x + tx, v = s*y + ty
        M = []; r = []
        for x, y, u, v in p: M += [[x, 1, 0], [y, 0, 1]]; r += [u, v]
        sc_, tx, ty = np.linalg.lstsq(np.array(M), np.array(r), rcond=None)[0]
        P.append(np.array([sc_, 0, tx, 0, sc_, ty]) if abs(sc_ - 1) < 0.05 else np.array([np.nan] * 6))
    else: P.append(np.array([np.nan] * 6))
P = np.array(P); I = np.array([1, 0, 0, 0, 1, 0.])
# no anchors: goes to the identity at the ends; inner gaps: interpolates
ok = ~np.isnan(P[:, 0]); idx = np.arange(len(Rs))
if ok.sum() == 0: sys.exit('no anchors')
for j in range(6):
    P[:, j] = np.interp(idx, idx[ok], P[ok, j], left=I[j], right=P[ok, j][-1])
# after the last measurement: back to the identity in 10 frames
l = idx[ok][-1]
for k in range(l + 1, len(Rs)): t = min(1, (k - l) / 10); P[k] = P[l] + (I - P[l]) * t
# 4-frame ramp from the identity to the first measurement
f = idx[ok][0]
for k in range(max(0, f - 4), f): t = (k - (f - 4)) / 4; P[k] = I + (P[f] - I) * t
Ps = savgol_filter(P, 7, 2, axis=0)
res = []
for i, R in enumerate(Rs):
    a = Ps[i]; C = np.array([[a[0], a[1], a[2]], [a[3], a[4], a[5]], [0, 0, 1]]); H2 = C @ np.array(Hj['v'][i]).reshape(3, 3); H2 /= H2[2, 2]
    res.append([round(float(v), 9) for v in H2.ravel()])
    if R % 3 == 0: print(R, 'n', len(pts.get(R, [])), 'corr', np.round(a, 4).tolist())
json.dump({'f0': Hj['f0'], 'v': res}, open(out, 'w'))
