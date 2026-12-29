# Camera with perspective: direct homography of each frame to the base frame (ORB + RANSAC + refinement), without the cursor,
# smoothed over time through the 4 corners. [S5 copy: tolerates a null H2; also writes the raw one (_raw)] Usage: homog.py base a b cursor_tab.json out.json [smooth]
import sys, json, cv2, numpy as np
from scipy.signal import savgol_filter
base, a, b = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); cur = json.load(open(sys.argv[4])); out = sys.argv[5]
win = int(sys.argv[6]) if len(sys.argv) > 6 else 7
# optional: world rectangles (base frame) to ignore, carried to the screen by the previous homography (e.g. the card being pressed)
excl = json.load(open(sys.argv[7])) if len(sys.argv) > 7 else None
c = cv2.VideoCapture('work/reference.mp4')
def fr(n): c.set(cv2.CAP_PROP_POS_FRAMES, n); return cv2.cvtColor(c.read()[1], cv2.COLOR_BGR2GRAY)
def cmask(n, shape):
    m = np.full(shape, 255, np.uint8)
    if excl and excl.get('a', -1e9) <= n <= excl.get('b', 1e9):
        H0 = excl['hom']; k = min(max(n - H0['f0'], 0), len(H0['v']) - 1); Hp = np.array(H0['v'][k]).reshape(3, 3)
        for x0, y0, x1, y1 in excl['rects']:
            q = cv2.perspectiveTransform(np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).reshape(-1, 1, 2), Hp).reshape(-1, 2)
            cv2.fillConvexPoly(m, q.astype(np.int32), 0)
    i = n - cur['f0']
    if 0 <= i < len(cur['v']):
        x, y, s = cur['v'][i][:3]; cv2.rectangle(m, (int(x - 40), int(y - 40)), (int(x + 200 * s + 40), int(y + 260 * s + 40)), 0, -1)
    return m
orb = cv2.ORB_create(12000, scaleFactor=1.15, nlevels=12); bf = cv2.BFMatcher(cv2.NORM_HAMMING)
B = fr(base); kb, db = orb.detectAndCompute(B, cmask(base, B.shape)); pb = np.float32([k.pt for k in kb])
C0 = np.float32([[0, 0], [1920, 0], [1920, 1080], [0, 1080]]).reshape(-1, 1, 2)
corners = {}; info = {}
for n in range(a, b + 1):
    N = fr(n); kn, dn = orb.detectAndCompute(N, cmask(n, N.shape))
    if dn is None or len(kn) < 20: continue
    mm = [m for m, q in (p for p in bf.knnMatch(db, dn, k=2) if len(p) == 2) if m.distance < 0.8 * q.distance]
    if len(mm) < 30: continue
    src = pb[[m.queryIdx for m in mm]]; dst = np.float32([kn[m.trainIdx].pt for m in mm])
    Hm, inl = cv2.findHomography(src, dst, cv2.RANSAC, 1.5, maxIters=20000, confidence=0.999)
    if Hm is None or inl.sum() < 40: continue
    inl = inl.ravel().astype(bool); H2, _ = cv2.findHomography(src[inl], dst[inl], 0)
    if H2 is None: H2 = Hm
    corners[n] = cv2.perspectiveTransform(C0, H2).reshape(-1); info[n] = int(inl.sum())
ks = sorted(corners); fr_ = np.arange(min(ks), max(ks) + 1)
arr = np.array([corners[k] for k in ks]); full = np.stack([np.interp(fr_, ks, arr[:, j]) for j in range(8)], 1)
sm = savgol_filter(full, win, 2, axis=0) if len(fr_) > win else full
res = {}
for i, n in enumerate(fr_):
    Hm = cv2.getPerspectiveTransform(C0.reshape(-1, 2), sm[i].reshape(4, 2).astype(np.float32)); Hm = Hm / Hm[2, 2]
    res[int(n)] = [round(float(v), 9) for v in Hm.ravel()]
json.dump({'f0': int(fr_[0]), 'v': [res[int(n)] for n in fr_]}, open(out, 'w'))
json.dump({str(k): [float(x) for x in corners[k]] + [info[k]] for k in ks}, open(out.replace('.json', '_raw.json'), 'w'))
print('frames', len(ks), 'of', len(fr_), 'inliers min/med', min(info.values()), int(np.median(list(info.values()))))
missing = [n for n in fr_ if n not in corners]; print('not measured:', missing[:40])
