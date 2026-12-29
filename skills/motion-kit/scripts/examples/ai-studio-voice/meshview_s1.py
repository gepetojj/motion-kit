# Evaluates a mesh (JSON from meshfit) the way <Mesh> draws it (canvas w×h, enlarged bilinearly) and measures SSIM (luma) against the reference,
# optionally compositing our own layers: final = (mesh + D)(1 − A) + C.
# Usage: meshview_s1.py mesh.json Ra Rb [--w 480 --h 270 --add DIR --over DIR --r0 0 --save DIR]
import sys, json, base64, argparse, cv2, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('mesh'); ap.add_argument('a', type=int); ap.add_argument('b', type=int)
ap.add_argument('--w', type=int, default=480); ap.add_argument('--h', type=int, default=270)
ap.add_argument('--add'); ap.add_argument('--over'); ap.add_argument('--r0', type=int, default=0); ap.add_argument('--save')
ap.add_argument('--ref', default='work/scratch/s1/ref')
o = ap.parse_args(); M = json.load(open(o.mesh)); nx, ny = M['nx'], M['ny']
def bs(t): return np.array([(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6])
def basis(n, N):
    B = np.zeros((n, N + 3))
    for p in range(n):
        t = (p + 0.5) / n * N; i = min(N - 1, int(np.floor(t))); B[p, i:i + 4] = bs(t - i)
    return B
Bx, By = basis(o.w, nx), basis(o.h, ny)
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
vals = []
for n in range(o.a, o.b + 1):
    i = min(max(n - M['f0'], 0), len(M['frames']) - 1)
    c = np.frombuffer(base64.b64decode(M['frames'][i]), '<i2').astype(np.float32).reshape(ny + 3, nx + 3, 3) / 8
    img = np.einsum('yj,jic,xi->yxc', By, c, Bx)
    img = np.clip(np.round(img), 0, 255).astype(np.float32)
    img = cv2.resize(img, (1920, 1080), interpolation=cv2.INTER_LINEAR)
    if o.add:
        d = cv2.imread(f'{o.add}/element-{n - o.r0:03d}.png'); img = img + d[:, :, ::-1]
    if o.over:
        im = cv2.imread(f'{o.over}/element-{n - o.r0:03d}.png', cv2.IMREAD_UNCHANGED); al = im[:, :, 3:4] / 255.0
        img = img * (1 - al) + im[:, :, 2::-1] * al
    img = np.clip(img, 0, 255).astype(np.uint8)
    ref = cv2.imread(f'{o.ref}/{n:03d}.png')
    s = ssim(cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY), cv2.cvtColor(img[:, :, ::-1], cv2.COLOR_BGR2GRAY)); vals.append(s)
    if o.save: cv2.imwrite(f'{o.save}/{n:03d}.png', img[:, :, ::-1])
v = np.array(vals); print(f'mean SSIM {v.mean():.4f} min {v.min():.3f} ({o.a + int(v.argmin())})')
print(' '.join(f'{o.a + k}:{v[k:k + 8].mean():.3f}' for k in range(0, len(v), 8)))
