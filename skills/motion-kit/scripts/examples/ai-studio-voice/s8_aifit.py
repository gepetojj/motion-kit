# S8: "ai.studio" (2655–2758): per frame, scale s, centre (cx, cy) and contrast a against the template of frame 2720 (at rest).
# ref ≈ ground + a·warp(template, s, centre). Coarse search in s and refinement by correlation. Usage: s8_aifit.py Ra Rb [video]
import sys, json, cv2, numpy as np
V = sys.argv[3] if len(sys.argv) > 3 else 'work/reference.mp4'
R0 = 2326 if len(sys.argv) > 3 else 0  # the render starts at frame 0 = 2326
Ra, Rb = int(sys.argv[1]), int(sys.argv[2])
cap = cv2.VideoCapture('work/reference.mp4'); cap.set(cv2.CAP_PROP_POS_FRAMES, 2720)
T = cap.read()[1][:, :, 1].astype(np.float32); T = T - 1.5; T[T < 0] = 0
ys, xs = np.where(T > 60); C0 = np.array([(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2])
cap = cv2.VideoCapture(V); cap.set(cv2.CAP_PROP_POS_FRAMES, Ra - R0)
Y0, Y1, X0, X1 = 380, 700, 600, 1340
out = {}
for R in range(Ra, Rb + 1):
    g = cap.read()[1][:, :, 1].astype(np.float32)[Y0:Y1, X0:X1] - 1.5
    def model(s, cx, cy):
        A = np.float32([[s, 0, cx - s * C0[0]], [0, s, cy - s * C0[1]]])
        return cv2.warpAffine(T, A, (1920, 1080))[Y0:Y1, X0:X1]
    def err(p):
        M = model(*p); a = float((M * g).sum() / max((M * M).sum(), 1e-6)); return float(((a * M - g) ** 2).mean()), a
    best = min(((err((s, C0[0], C0[1]))[0], s) for s in np.arange(0.95, 1.6, 0.01)))
    p = np.array([best[1], C0[0], C0[1]])
    steps = np.array([0.004, 0.5, 0.5])
    for it in range(40):  # simple coordinate descent
        e0 = err(p)[0]; moved = False
        for k in range(3):
            for d in (-1, 1):
                q = p.copy(); q[k] += d * steps[k]
                if err(q)[0] < e0: p, e0, moved = q, err(q)[0], True
        if not moved: steps /= 2
        if steps[0] < 2e-4: break
    e, a = err(p)
    out[R] = [round(float(p[0]), 4), round(float(p[1]), 2), round(float(p[2]), 2), round(a, 3), round(e, 2)]
    print(R, out[R], flush=True)
json.dump({'C0': C0.tolist(), 'v': out}, open('work/marketing/motion/study/full/s8/' + ('aifit.json' if R0 == 0 else 'aifit_render.json'), 'w'))
