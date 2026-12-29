# Finds the list's cards (vertical bands) in a frame: top, bottom, left, right (edges at half height), level of the interior.
import sys, cv2, numpy as np, json
def bands(R, xs=(1200, 1300)):
    g = cv2.GaussianBlur(cv2.imread(f'ref/{R}.png', 0).astype(float), (0, 0), 1.0)
    col = g[:, xs[0]:xs[1]].mean(1)
    # bands = regions between deep valleys; valley = local minimum below 0.35 of the neighbouring maximum
    res = []
    y = 0
    # adaptive threshold: card interior vs. ground
    from scipy.signal import find_peaks
    pk, _ = find_peaks(-col, prominence=6, distance=40)
    edges = [0] + list(pk) + [1079]
    for a, b in zip(edges[:-1], edges[1:]):
        seg = col[a:b + 1]
        if b - a < 60: continue
        lvl = np.median(seg[len(seg) // 4: 3 * len(seg) // 4])
        bg = max(col[a], col[b])
        half = (lvl + min(col[a], col[b])) / 2
        # top/bottom at half height
        ins = np.where(seg > (lvl + min(col[a], col[b])) / 2)[0]
        if len(ins) == 0: continue
        t, bt = a + ins[0], a + ins[-1]
        yc = (t + bt) // 2
        row = g[max(0, yc - 10):yc + 10].mean(0)
        # left/right at half height between the ground and the card's level
        lv = np.median(row[700:1200])
        inside = np.where(row > (lv + row[:200].mean()) / 2)[0]
        L, Rr = (inside[0], inside[-1]) if len(inside) else (-1, -1)
        res.append(dict(top=int(t), bot=int(bt), L=int(L), R=int(Rr), lvl=round(float(lvl), 1)))
    return res
if __name__ == '__main__':
    for R in range(int(sys.argv[1]), int(sys.argv[2]) + 1, int(sys.argv[3]) if len(sys.argv) > 3 else 1):
        print(R, ' '.join(f"[{c['top']}-{c['bot']} h{c['bot']-c['top']} {c['L']}-{c['R']} w{c['R']-c['L']} v{c['lvl']}]" for c in bands(R)))
