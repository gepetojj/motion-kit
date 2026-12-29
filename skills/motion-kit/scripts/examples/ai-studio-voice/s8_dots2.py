# S8: dots in passes. Pass 1: smooth ellipses (maximum over dots) from the peaks of the residual; passes 2..n: additive
# corrections (peaks of what was left). Usage: s8_dots2.py R  (writes a validation picture)
import sys, cv2, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_dots as sd
LUM = np.array([0.3, 0.6, 0.1], np.float32)
def passes(a, mask, bg=None, n=3, thr1=5.0, thr2=4.0, s=1.2):
    bg = sd.background(a) if bg is None else bg
    res = np.clip(a - bg, 0, None)
    D1, _ = sd.vectorize(a, mask, thr1, bg)
    M1 = sd.draw(D1, s)
    model = M1.copy(); extra = []
    for k in range(n - 1):
        r = res - model
        rp = np.clip(r, 0, None)
        # pseudo-frame: zero ground, positive residual
        D, _ = sd.vectorize(rp, mask, thr2, np.zeros_like(rp))
        if len(D) == 0: break
        add = sd.draw(D, s)
        model = model + add; extra.append(D)
    return D1, (np.concatenate(extra) if extra else np.zeros((0, 9), np.float32)), model, res
if __name__ == '__main__':
    R = int(sys.argv[1]); a = sd.load(R)
    m = np.zeros(a.shape[:2], bool); m[40:680, 560:1360] = True
    import time; t = time.time()
    D1, DX, M, res = passes(a, m)
    box = (slice(100, 680), slice(640, 1280))
    print(R, len(D1), len(DX), '%.1fs' % (time.time() - t), 'error %.2f' % np.abs(M - res)[box].mean(), 'res %.2f' % res[box].mean())
    cv2.imwrite(f'{sd.S8}/d2_{R}.png', np.clip(np.hstack([res[box], M[box]])[:, :, ::-1], 0, 255).astype(np.uint8))
