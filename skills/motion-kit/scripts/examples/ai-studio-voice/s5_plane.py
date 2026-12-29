# S5: 3D model of the panel's camera (plane tilted in X): screen = K [R(θx,θy) | t] (world of frame 931 centred on (960,540)).
# Fits f common to 899–930 (homographies of homA2) and parameters per frame; prints the corner error.
import json, numpy as np, cv2
from scipy.optimize import least_squares
A = json.load(open('full/s5/homA2.json'))
P = np.float32([[171.6, -703], [1750.4, -703], [1750.4, 783], [171.6, 783], [960, 0], [960, 500]])
def proj(f, th, ph, tx, ty, tz, pts):
    c, s = np.cos(th), np.sin(th); cp, sp = np.cos(ph), np.sin(ph)
    X = pts[:, 0] - 960; Y = pts[:, 1] - 540
    # rotation in X (θ) and then in Y (φ) of points (X, Y, 0)
    y1 = Y * c; z1 = Y * s
    x2 = X * cp + z1 * sp; z2 = -X * sp + z1 * cp
    x3, y3, z3 = x2 + tx, y1 + ty, z2 + tz
    return np.stack([960 + f * x3 / z3, 540 + f * y3 / z3], 1)
obs = {}
for R in range(899, 931):
    H = np.array(A['v'][R - 899]).reshape(3, 3); obs[R] = cv2.perspectiveTransform(P.reshape(-1, 1, 2), H).reshape(-1, 2)
Rs = sorted(obs)
def res(p):
    f = p[0]; out = []
    for i, R in enumerate(Rs):
        th, ph, tx, ty, tz = p[1 + 5 * i: 6 + 5 * i]; out.append((proj(f, th, ph, tx, ty, tz, P) - obs[R]).ravel())
    return np.concatenate(out)
p0 = [2000] + [0.1, 0, 0, 0, 2000] * len(Rs)
r = least_squares(res, p0, x_scale='jac')
f = r.x[0]; print('f', round(f, 1), 'rms', round(np.sqrt((r.fun ** 2).mean()), 2))
for i, R in enumerate(Rs):
    th, ph, tx, ty, tz = r.x[1 + 5 * i: 6 + 5 * i]; e = np.abs(res(r.x).reshape(len(Rs), -1)[i]).max()
    print(R, 'th %.4f ph %.4f tx %.1f ty %.1f tz %.1f  scale %.4f maxerr %.1f' % (th, ph, tx, ty, tz, f / tz, e))
