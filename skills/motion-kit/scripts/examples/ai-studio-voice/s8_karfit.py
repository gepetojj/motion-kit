# S8: from karaoke_raw2.json (luminance of each word's interior per frame) to k_j(R) ∈ [0,1] (0 = grey, 1 = lit).
# Normalises by the line's effective opacity (words of the same line still unlit) to discount the caption's entry.
import json, numpy as np
F = 'work/marketing/motion/study/full/s8/'
d = json.load(open(F + 'karaoke_raw2.json')); L = np.array(d['L'], float); f0 = d['f0']; W = d['words']; n = len(W)
b = 8.0
R = np.arange(f0, f0 + len(L))
# levels: unlit = median in 2425–2432 (words not lit), lit = median of the 10 highest
U = np.array([np.median(L[(R >= 2418) & (R <= 2426), j]) for j in range(n)])
H = np.array([np.median(np.sort(L[R <= 2555, j])[-10:]) for j in range(n)])
lit_early = {0, 1, 2}  # acendem durante a entrada
for j in lit_early: U[j] = np.median([U[i] for i in range(3, 9)])
lights = [L[R <= 2555, j].max() > U[j] + 40 for j in range(n)]
# a word that lights only at the end of the window (e.g. the "the" of line 2 in 2551–2555): typical lit level
for j in range(n):
    if lights[j] and H[j] < U[j] + 100: H[j] = 218.0
K = np.zeros_like(L); alpha = np.ones((len(L), 4))
for t in range(len(L)):
    for li in range(4):
        # effective opacity of the line = words still unlit (only before 2428; after that the entry is over: 1)
        ref = [j for j in range(n) if W[j]['line'] == li and j >= 3 and j != 8]
        if R[t] < 2428: alpha[t, li] = np.median([(L[t, j] - b) / (U[j] - b) for j in ref])
    for j in range(n):
        if not lights[j]: continue
        a = max(alpha[t, W[j]['line']], 0.05)
        K[t, j] = ((L[t, j] - b) / a - (U[j] - b)) / (H[j] - U[j]) if (j < 3 or R[t] >= 2426) else 0
K = np.clip(K, 0, 1)
# once lit it does not go out (up to 2555); before 2386 everything is 0; zero small noise
for j in range(n):
    K[:, j] = np.where(K[:, j] < 0.04, 0, K[:, j]); K[:, j] = np.maximum.accumulate(K[:, j])
cut = R <= 2555
out = {'f0': int(f0), 'k': [[round(float(x), 3) for x in K[t]] for t in range(len(L)) if cut[t]], 'alpha': [[round(float(x), 3) for x in alpha[t]] for t in range(len(L))],
       'U': U.round(1).tolist(), 'H': H.round(1).tolist()}
json.dump(out, open(F + 'kar.json', 'w'))
for j in range(n):
    k = K[cut, j]; on = np.where(k > 0.05)[0]; full = np.where(k > 0.95)[0]
    print(j, W[j]['t'].ljust(9), 'U', U[j], 'H', H[j], 'start', (f0 + on[0]) if len(on) else '-', 'full', (f0 + full[0]) if len(full) else '-', 'end', round(float(k[-1]), 2))
print('line alpha', [(int(R[t]), alpha[t].round(2).tolist()) for t in range(0, 60, 4)])
