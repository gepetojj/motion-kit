# S8: measures, per frame, how lit each word of the caption is (0 = grey, 1 = white) and the opacity per line.
# Layout in base frame 2500 (= 2552): Google Sans 500 45.25 px, −0.023 em, x 513.5, baselines 718 + 67 i.
# Position per frame: full/s8/trk_cap.json (reftrack, base 2500, box centre (985, 805)).
import sys, json, cv2, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import s8_textov as tv
F = 'work/marketing/motion/study/full/s8/'
S8 = tv.S8
LINES = ['For a moment, the house was still. Then warm', 'light spilled beneath the door. I reached for the', 'handle. From the other side, a familiar voice', 'laughed, “We’ve been waiting for you!']
SZ, TR, X0, B0, LH = 45.25, -0.023, 513.5, 718.0, 67.0
WP = json.load(open(F + "wordpos.json"))
cap = json.load(open(F + 'trk_cap.json')); C0 = np.array([985.0, 805.0])
# masks per word in the world
words = []
for i, l in enumerate(LINES):
    full, _ = tv.render(l, B0 + LH * i, X0, SZ, 500, TR, 'google-sans')
    # start x of each word: width of the prefix
    pos = 0
    for w in l.split(' '):
        start = l.index(w, pos); pos = start + len(w)
        _, xa = tv.render(l[:start], B0 + LH * i, X0, SZ, 500, TR, 'google-sans') if start else (None, X0)
        _, xb = tv.render(l[:pos], B0 + LH * i, X0, SZ, 500, TR, 'google-sans')
        m = full.copy(); m[:, :int(xa)] = 0; m[:, int(np.ceil(xb)):] = 0; wp = WP[len(words)]; m = cv2.warpAffine(m, np.float32([[1, 0, wp['dx']], [0, 1, wp['dy']]]), (1920, 1080))
        words.append({'t': w, 'line': i, 'x': round(float(xa), 2), 'xe': round(float(xb), 2), 'mask': m})
    print(i, 'ok', flush=True)
def warp(m, R):
    cx, cy, s = cap['v'][R - cap['f0']][:3]
    A = np.float32([[s, 0, cx - s * C0[0]], [0, s, cy - s * C0[1]]])
    return cv2.warpAffine(m, A, (1920, 1080))
Ra, Rb = int(sys.argv[1]), int(sys.argv[2])
SRC = sys.argv[3] if len(sys.argv) > 3 else S8 + '/ref'  # another directory of R.png frames (e.g. a render)
OUTN = sys.argv[4] if len(sys.argv) > 4 else 'karaoke_raw2.json'
out = {'f0': Ra, 'L': []}
for R in range(Ra, Rb + 1):
    g = cv2.imread(f'{SRC}/{R}.png').astype(np.float32).mean(2)
    bgv = cv2.blur(g, (41, 41))
    row = []
    for w in words:
        m = warp(w['mask'], R); core = m > 0.85
        row.append(round(float((g[core]).mean()), 1) if core.any() else 0)
    out['L'].append(row)
    if R % 10 == 0: print(R, flush=True)
out['words'] = [{k: v for k, v in w.items() if k != 'mask'} for w in words]
json.dump(out, open(F + OUTN, 'w'))
