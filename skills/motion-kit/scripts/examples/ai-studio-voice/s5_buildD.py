# S5 block D: builds data/s5d.json from the tracks (trackD*.json) and the gradient (gradD.json).
import json, numpy as np
from scipy.signal import savgol_filter
T = json.load(open('full/s5/trackD.json')); T.update(json.load(open('full/s5/trackD2.json')))
G = json.load(open('full/s5/gradD.json'))
REG, BOLD = 445, 520
MB = 0.25  # fraction of the per-frame displacement that becomes horizontal blur (sigma)
# Refit by SSIM sweep (1296–1373): the words enter and leave sharp; only the entry blur of 'you' (1298–1305) stays, at 0.6×.
def mb_fac(w, R): return 0.6 if (w == 'you' and R <= 1305) else 0.0
# word (track id) per frame, in reading order
def words(R):
    if R < 1298: return []
    if R <= 1325: return ['you'] + (['can'] if R >= 1303 else []) + (['also'] if R >= 1302 else [])
    if R <= 1327: return ['yo', 'crn', 'also']
    if R <= 1329: return ['y', 'cre', 'also']
    if R <= 1331: return ['crea', 'also']
    if R == 1332: return ['creat', 'also']
    if R == 1333: return ['creat', 'alsB']
    if R <= 1335: return ['create', 'als', 'voice']
    if R <= 1338: return ['create', 'al', 'voice']
    if R <= 1355: return ['create', 'a', 'voice']
    if R <= 1358: return ['from']
    return ['from', 'your']
TXT = {'alsB': 'als'}
# constant corrections per word (dx px, +tracking em), measured by s5_wordbb.py (the display font differs a little from Flex)
CORR = {'you': (-2.5, 0.016), 'yo': (-2.5, 0.016), 'y': (-2.5, 0), 'create': (0, 0.009), 'voice': (-3, 0.0098), 'from': (-16, 0.009), 'your': (-3.5, 0.0105)}
# light smoothing per word (x, base, size) on the long stretches
S = {}
for w, d in T.items():
    ks = sorted(int(k) for k in d); arr = np.array([d[str(k)][:3] for k in ks], float)
    if len(ks) >= 7: arr = savgol_filter(arr, 5, 2, axis=0)
    S[w] = {k: arr[i] for i, k in enumerate(ks)}
frames = []
for R in range(1296, 1374):
    out = []
    for w in words(R):
        if R not in S[w]: continue
        x, b, s = S[w][R]; raw = T[w][str(R)]
        col = [raw[7], raw[6], raw[5]]  # BGR -> RGB
        if raw[3] < 0.3: col = None
        wg = BOLD if w in ('from', 'your') else REG
        tr = 0.011 if wg == BOLD else 0.0
        cdx, ctr = CORR.get(w, (0, 0)); x = x + cdx; tr += ctr
        prev = S[w].get(R - 1); nxt = S[w].get(R + 1)
        v = 0.0
        if prev is not None and nxt is not None: v = abs(nxt[0] - prev[0]) / 2
        elif prev is not None: v = abs(x - prev[0])
        elif nxt is not None: v = abs(nxt[0] - x)
        out.append([TXT.get(w, w if w not in ('alsB',) else 'als'), round(float(x), 2), round(float(b), 2), round(float(s), 2), wg, tr] + [int(round(c)) for c in (col or [235, 235, 230])] + [1, round(MB * v * mb_fac(w, R), 2)])
    frames.append(out)
# the text's real name (ids such as 'yo' are already the text)
for fr in frames:
    for wd in fr:
        if wd[0] == 'alsB': wd[0] = 'als'
json.dump({'f0': 1296, 'frames': frames, 'grad': {'theta': G['theta'], 'w': G['w'], 'p': {k: v for k, v in G['p'].items() if int(k) <= 1355}}},
          open('../video/src/clone/data/s5d.json', 'w'))
print('ok', sum(len(f) for f in frames))
