# Direct registration of each frame against the base frame (ORB+RANSAC, similarity), refined with the previous pair.
# Usage: direct.py video base a b [roi x0,y0,x1,y1 in the base]  -> JSON {frame: [s, tx, ty, inliers, error]}
import sys, json, cv2, numpy as np
v, base, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
roi = [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
cap = cv2.VideoCapture(v); lo = min(a, base); cap.set(cv2.CAP_PROP_POS_FRAMES, lo); F = {}
for n in range(lo, max(b, base) + 1):
    ok, f = cap.read(); F[n] = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
orb = cv2.ORB_create(10000, scaleFactor=1.15, nlevels=12); bf = cv2.BFMatcher(cv2.NORM_HAMMING)
m0 = None
if roi: m0 = np.zeros_like(F[base]); m0[roi[1]:roi[3], roi[0]:roi[2]] = 255
kb, db = orb.detectAndCompute(F[base], m0); pb = np.float32([k.pt for k in kb])
out = {}
for n in range(a, b + 1):
    k, d = orb.detectAndCompute(F[n], None)
    if d is None or len(k) < 10: continue
    mm = bf.knnMatch(db, d, k=2); good = [m for m, nn in (p for p in mm if len(p) == 2) if m.distance < 0.8 * nn.distance]
    if len(good) < 12: continue
    src = pb[[m.queryIdx for m in good]]; dst = np.float32([k[m.trainIdx].pt for m in good])
    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=1.5, maxIters=20000, confidence=0.999)
    if M is None: continue
    inl = inl.ravel().astype(bool)
    # least-squares refinement on the inliers only
    M2, _ = cv2.estimateAffinePartial2D(src[inl], dst[inl], method=cv2.LMEDS)
    if M2 is not None: M = M2
    s = float(np.hypot(M[0, 0], M[1, 0]))
    err = float(np.median(np.linalg.norm((src[inl] @ M[:, :2].T + M[:, 2]) - dst[inl], axis=1)))
    out[n] = [round(s, 6), round(float(M[0, 2]), 3), round(float(M[1, 2]), 3), int(inl.sum()), round(err, 3)]
print(json.dumps(out))
