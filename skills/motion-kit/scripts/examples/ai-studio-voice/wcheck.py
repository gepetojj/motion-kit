# Deviation (dx, dy) between reference and render inside regions, in the world of a tracked camera (screen = c + k(P − c_base)).
# Usage: wcheck.py render.mp4 R0 track.json base_frame Ra Rb "y0,y1,x0,x1;..."   (track {f0, v:[[cx,cy,s,..]]}, world = screen of base_frame)
import sys, json, cv2, numpy as np
rv, R0, tj, base, Ra, Rb, regs = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
T = json.load(open(tj)); v = np.array(T['v']); f0 = T['f0']; cb = v[base - f0, :2]; sb = v[base - f0, 2]
regs = [[int(x) for x in r.split(',')] for r in regs.split(';')]
a = cv2.VideoCapture('work/reference.mp4'); a.set(1, Ra); b = cv2.VideoCapture(rv); b.set(1, Ra - R0)
def warp(F, R):
    c = v[R - f0, :2]; k = v[R - f0, 2] / sb; M = np.array([[k, 0, c[0] - k * cb[0]], [0, k, c[1] - k * cb[1]]])
    return cv2.warpAffine(F, M, (1920, 1200), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_LINEAR).mean(2).astype(np.float32)
for R in range(Ra, Rb + 1):
    A = warp(a.read()[1], R); B = warp(b.read()[1], R); out = []
    for y0, y1, x0, x1 in regs:
        p, q = A[y0:y1, x0:x1].copy(), B[y0:y1, x0:x1].copy(); p -= cv2.GaussianBlur(p, (0, 0), 6); q -= cv2.GaussianBlur(q, (0, 0), 6)
        (dx, dy), r = cv2.phaseCorrelate(q, p); amp = float((p * q).sum() / max(1e-6, (q * q).sum()))
        out.append(f'{dx:+.1f},{dy:+.1f} r{r:.2f} a{amp:.2f}')
    print(R, ' | '.join(out))
