# S8: real position of each caption word (offset dx, dy from the harfbuzz layout), mean over frames at rest.
# Usage: s8_wordpos.py [ref|png_dir] -> full/s8/wordpos.json (or prints, for a render directory)
import sys, json, cv2, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_textov as tv
F = 'work/marketing/motion/study/full/s8/'
LINES = ['For a moment, the house was still. Then warm', 'light spilled beneath the door. I reached for the', 'handle. From the other side, a familiar voice', 'laughed, “We’ve been waiting for you!']
SZ, TR, X0, B0, LH = 45.25, -0.023, 513.5, 718.0, 67.0
src = sys.argv[1] if len(sys.argv) > 1 else tv.S8 + '/ref'
frames = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else [2440, 2470, 2500, 2530, 2555]
def sub(r, p):
    x, y = p; dx = dy = 0
    if 0 < x < r.shape[1] - 1: a, b, c = r[y, x - 1], r[y, x], r[y, x + 1]; dx = 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
    if 0 < y < r.shape[0] - 1: a, b, c = r[y - 1, x], r[y, x], r[y + 1, x]; dy = 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
    return x + dx, y + dy
gs = [cv2.imread(f'{src}/{R}.png').astype(np.float32).mean(2) for R in frames]
out = []
for i, l in enumerate(LINES):
    bl = B0 + LH * i; pos = 0
    for w in l.split(' '):
        start = l.index(w, pos); pos = start + len(w)
        xa = tv.render(l[:start], bl, X0, SZ, 500, TR, 'google-sans')[1] if start else X0
        m, xb = tv.render(w, bl, xa, SZ, 500, TR, 'google-sans')
        y0, y1, x0, x1 = int(bl - 42), int(bl + 14), int(xa - 3), int(xb + 3)
        t = m[y0:y1, x0:x1]; P = 10; res = []
        for g in gs:
            r = cv2.matchTemplate(g[y0 - P:y1 + P, x0 - P:x1 + P], t, cv2.TM_CCOEFF_NORMED)
            _, mx, _, p = cv2.minMaxLoc(r); sx, sy = sub(r, p); res.append((sx - P, sy - P, mx))
        res = np.array(res); ok = res[:, 2] > 0.6
        dx, dy = (np.median(res[ok, :2], 0) if ok.any() else (np.nan, np.nan))
        out.append({'t': w, 'line': i, 'x': round(float(xa), 2), 'xe': round(float(xb), 2), 'dx': round(float(dx), 2), 'dy': round(float(dy), 2), 'c': round(float(res[:, 2].mean()), 3)})
        print(i, w.ljust(10), out[-1]['dx'], out[-1]['dy'], out[-1]['c'], flush=True)
if src.endswith('/ref'): json.dump(out, open(F + 'wordpos.json', 'w'))
