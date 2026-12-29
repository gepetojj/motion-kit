# Fine registration (scale, dx, dy) and two-scale model (sharp + halo) of the giant letters.
import sys, json, cv2, numpy as np
v, mdir, R0, Rs, tops, cap = sys.argv[1], sys.argv[2], int(sys.argv[3]), [int(x) for x in sys.argv[4].split(',')], json.loads(sys.argv[5]), float(sys.argv[6])
cp = cv2.VideoCapture(v)
for R in Rs:
    cp.set(cv2.CAP_PROP_POS_FRAMES, R); ref = cv2.cvtColor(cp.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    m = cv2.imread(f'{mdir}/element-{R - R0:03d}.png', cv2.IMREAD_UNCHANGED)[:, :, 3].astype(np.float32) / 255
    top = tops[str(R)]; y0, y1 = max(0, int(top - 0.15 * cap)), int(top + 0.3 * cap)
    r = ref[y0:y1, 20:1900].ravel()
    def fit(mm, s1, s2):
        b1 = cv2.GaussianBlur(mm, (0, 0), s1)[y0:y1, 20:1900].ravel(); b2 = cv2.GaussianBlur(mm, (0, 0), s2)[y0:y1, 20:1900].ravel()
        A = np.stack([b1, b2, np.ones_like(b1)], 1); c = np.linalg.lstsq(A, r, rcond=None)[0]
        return np.sqrt(((A @ c - r) ** 2).mean()), c
    best = None
    for sc in np.arange(1.0, 1.0226, 0.0025):
        for dx in np.arange(-10, 4.1, 1):
            for dy in np.arange(-2, 6.1, 1):
                M = np.float32([[sc, 0, dx + (1 - sc) * 960], [0, sc, dy + (1 - sc) * (top + cap / 2)]])
                mm = cv2.warpAffine(m, M, (1920, 1080))
                e, c = fit(mm, 3, 16)
                if best is None or e < best[0]: best = (e, sc, dx, dy)
    _, sc, dx, dy = best
    M = np.float32([[sc, 0, dx + (1 - sc) * 960], [0, sc, dy + (1 - sc) * (top + cap / 2)]]); mm = cv2.warpAffine(m, M, (1920, 1080))
    bb = None
    for s1 in [1, 2, 3, 4, 5, 6]:
        for s2 in [8, 12, 16, 22, 30, 40]:
            e, c = fit(mm, s1, s2)
            if bb is None or e < bb[0]: bb = (e, s1, s2, c)
    print(R, 'scale %.4f dx %.1f dy %.1f | rmse %.1f s1 %d s2 %d gains %s' % (sc, dx, dy, bb[0], bb[1], bb[2], bb[3].round(0)))
