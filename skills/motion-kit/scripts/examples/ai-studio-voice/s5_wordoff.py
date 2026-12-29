# S5 D: deviation (mine - ref) of each word by phase correlation of crops, from the render and data/s5d.json.
import cv2, json, numpy as np, sys
D = json.load(open('../video/src/clone/data/s5d.json'))
a = cv2.VideoCapture('work/reference.mp4'); b = cv2.VideoCapture('../video/out/clone-s5/render.mp4')
def fr(c, n): c.set(1, n); return cv2.cvtColor(c.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
Rs = [int(x) for x in sys.argv[1].split(',')]
for R in Rs:
    A = fr(a, R); B = fr(b, R - 895); out = []
    for w in D['frames'][R - D['f0']]:
        t, x, base, s = w[:4]; x0, x1 = int(x - 0.1 * s), int(x + 0.62 * s * len(t) + 0.2 * s); y0, y1 = int(base - 0.85 * s), int(base + 0.3 * s)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, 1920), min(y1, 1080)
        pa, pb = A[y0:y1, x0:x1], B[y0:y1, x0:x1]
        if pa.size < 100: continue
        win = cv2.createHanningWindow(pa.shape[::-1], cv2.CV_32F)
        (dx, dy), r = cv2.phaseCorrelate(pa, pb, win)
        # size: ink width
        ma, mb = pa > 120, pb > 120
        wa = np.ptp(np.nonzero(ma.any(0))[0]) if ma.any() else 0; wb = np.ptp(np.nonzero(mb.any(0))[0]) if mb.any() else 0
        out.append(f'{t}:({dx:+.1f},{dy:+.1f}) w{wb - wa:+d}')
    print(R, ' '.join(out))
