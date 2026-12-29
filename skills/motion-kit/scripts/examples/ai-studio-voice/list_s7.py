# Measures the list's cards (block B) per frame: segments the vertical profile (x 1200–1300) by valleys, level steps and jumps
# of the left edge; for each card: top/bottom (half height), left edge (half height), level of the interior.
import sys, json, cv2, numpy as np
from scipy.signal import find_peaks
def measure(R):
    g = cv2.GaussianBlur(cv2.imread(f'ref/{R}.png', 0).astype(float), (0, 0), 0.8)
    p = g[:, 1200:1300].mean(1)
    # left edge per row
    xl = np.full(1080, np.nan)
    for y in range(1080):
        row = g[y, 250:700]; bg = row[:40].mean(); lv = np.median(g[y, 650:900])
        if lv - bg < 8: continue
        h = (bg + lv) / 2; idx = np.where(row > h)[0]
        if len(idx) == 0: continue
        i = idx[0]
        xl[y] = 250 + i - 1 + (h - row[i - 1]) / (row[i] - row[i - 1] + 1e-9) if i > 0 else 250
    cuts = set()
    v, _ = find_peaks(-p, prominence=2.5, distance=25); cuts |= set(int(a) for a in v)
    d = np.gradient(p)
    s, _ = find_peaks(np.abs(d), height=12, distance=20); cuts |= set(int(a) for a in s)
    # jumps of xl
    for y in range(2, 1078):
        if np.isfinite(xl[y - 2]) and np.isfinite(xl[y + 2]) and abs(xl[y + 2] - xl[y - 2]) > 18: cuts.add(y)
    cuts = sorted(cuts); merged = []
    for c in cuts:
        if merged and c - merged[-1] < 12: merged[-1] = (merged[-1] + c) // 2
        else: merged.append(c)
    edges = [0] + merged + [1079]; cards = []
    for a, b in zip(edges[:-1], edges[1:]):
        if b - a < 40: continue
        seg = p[a:b + 1]; mid = seg[len(seg) // 4: 3 * len(seg) // 4]
        lvl = float(np.median(mid))
        # top and bottom at half height between the level and the neighbour (valley or darker card)
        lo_t, lo_b = p[a], p[b]
        def cross(rng, lo):
            hh = (lvl + lo) / 2
            for y in rng:
                if (p[y] - hh) * (p[y + 1] - hh) <= 0 and p[y + 1] != p[y]: return y + (hh - p[y]) / (p[y + 1] - p[y])
            return None
        t = cross(range(a, a + (b - a) // 2), lo_t) if lvl > lo_t + 4 else None
        bt = cross(range(b - 1, a + (b - a) // 2, -1), lo_b) if lvl > lo_b + 4 else None
        xs = xl[a + (b - a) // 4: b - (b - a) // 4]; xs = xs[np.isfinite(xs)]
        cards.append(dict(a=a, b=b, top=None if t is None else round(float(t), 1), bot=None if bt is None else round(float(bt), 1),
                          xl=None if len(xs) < 5 else round(float(np.median(xs)), 1), lvl=round(lvl, 1)))
    return cards
if __name__ == '__main__':
    out = {}
    for R in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
        out[R] = measure(R)
        if len(sys.argv) > 3: print(R, ' '.join(f"[{c['top']}-{c['bot']} xl{c['xl']} v{c['lvl']:.0f}]" for c in out[R]), flush=True)
    json.dump(out, open(f'list_{sys.argv[1]}_{sys.argv[2]}.json', 'w'))
