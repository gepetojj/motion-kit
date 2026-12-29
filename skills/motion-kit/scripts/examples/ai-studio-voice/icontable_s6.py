# [S6] Table of the icon's affine transform (template = frame 1426) per frame: joins icon_trk (base 1426) and icon_trk2 (base 1412)
# through the link icon_link, interpolates the lost frames (1417–1421, bright) and extrapolates the entry (1393–1395).
# Usage: icontable_s6.py out.json
import sys, json, numpy as np
D = 'full/s6/'
t26 = json.load(open(D + 'icon_trk.json')); t12 = json.load(open(D + 'icon_trk2.json')); L = json.load(open(D + 'icon_link.json'))['M26_to_1412']
L = np.vstack([np.array(L, float).reshape(2, 3), [0, 0, 1]])
M3 = lambda v: np.vstack([np.array(v[:6], float).reshape(2, 3), [0, 0, 1]])
inv12 = np.linalg.inv(M3(t12['1412']))
out = {}
for k, v in t12.items():
    R = int(k)
    if 1396 <= R <= 1416 and v[6] > 0.85: out[R] = (M3(v) @ inv12 @ L)[:2].ravel()
for k, v in t26.items():
    R = int(k)
    if 1422 <= R <= 1447 and v[6] > 0.8: out[R] = np.array(v[:6], float)
Rs = sorted(out)
print('ok:', Rs)
f0, f1 = 1393, 1447
V = np.array([out[r] for r in Rs])
res = []
for R in range(f0, f1 + 1):
    if R in out: res.append(out[R]); continue
    if R < Rs[0]:  # extrapolate constant velocity (mean of 2 frames)
        d = (out[Rs[2]] - out[Rs[0]]) / (Rs[2] - Rs[0]); res.append(out[Rs[0]] + d * (R - Rs[0])); continue
    # cubic interpolation (simplified non-uniform Catmull-Rom: one spline per component)
    from scipy.interpolate import CubicSpline
    res.append(CubicSpline(Rs, V, axis=0)(R))
json.dump({'f0': f0, 'v': [[round(float(x), 4) for x in r] for r in res]}, open(sys.argv[1], 'w'))
for R in range(1414, 1424): print(R, np.round(res[R - f0], 3))
