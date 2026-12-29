# S8: builds video/src/clone/data/s8-cap.json (karaoke caption) from wordpos.json, kar.json, capin/capout (s8_capfit2) and dotfit.
# Entry (2368–2426): dy = 47·0.92^(R−2377) (fit of the lines in 2377–2392 and of trk_cap up to 2426), blur and opacity by table.
# Exit (2549–2584): per line, tables read from capout.json (lines 1–2) and extrapolated where the line is already too faint (3–4).
import json, os, numpy as np
F = 'work/marketing/motion/study/full/s8/'
OUT = 'work/marketing/motion/video/src/clone/data/s8-cap.json'
key = lambda R, tab: float(np.interp(R, [a for a, _ in tab], [b for _, b in tab]))
WP = json.load(open(F + 'wordpos.json')); kar = json.load(open(F + 'kar.json'))
words = [{'t': w['t'], 'line': w['line'], 'x': round(w['x'] + w['dx'], 2), 'y': round(718 + 67 * w['line'] + w['dy'], 2)} for w in WP]
R0, R1 = 2368, 2596
K = np.array(kar['k']); kf0 = kar['f0']
kv = []
for R in range(R0, R1 + 1):
    if R < kf0: k = np.zeros(len(WP)); k[0] = 0
    elif R - kf0 < len(K): k = K[R - kf0].copy()
    else: k = K[-1].copy(); k[12] = min(1, k[12] + 0.18 * (R - 2555)); k[13] = np.clip((R - 2557) / 7, 0, 1)  # "the" ends and "door." lights up under the blur (seen in 2562)
    kv.append([int(round(100 * x)) for x in k])
# entry
SIG_IN = [(2368, 6.5), (2377, 5), (2381, 4.5), (2385, 3.6), (2388, 3), (2391, 2.3), (2394, 1.7), (2398, 1.0), (2402, 0.5), (2406, 0)]
OP_IN = [(2370, 0), (2374, 0.05), (2377, 0.15), (2380, 0.30), (2383, 0.43), (2386, 0.53), (2389, 0.58), (2392, 0.62), (2395, 0.66), (2398, 0.72), (2402, 0.80), (2406, 0.88), (2410, 0.94), (2414, 0.97), (2418, 0.985), (2426, 1)]
# exit (per line): common dy, blur and opacity
DY_OUT = [(2568, 0), (2569, 1.5), (2570, 4), (2571, 8), (2572, 13.5), (2573, 20.5), (2574, 30), (2575, 41.5), (2576, 56), (2577, 74), (2578, 90), (2580, 125), (2584, 190)]
SIG_OUT = [[(2557, 0), (2558, 0.7), (2560, 1.2), (2561, 1.8), (2563, 2.5), (2565, 3.2), (2567, 4), (2570, 5), (2573, 6), (2575, 7), (2577, 8.5), (2578, 10), (2582, 20)],
           [(2555, 0), (2556, 0.7), (2557, 1.2), (2558, 1.8), (2560, 2.5), (2562, 3.2), (2565, 4), (2569, 5), (2573, 6), (2575, 7), (2577, 10), (2578, 14), (2582, 22)],
           [(2552, 0), (2554, 0.7), (2556, 1.2), (2558, 2.5), (2560, 3.5), (2563, 4.5), (2566, 5.5), (2570, 6.5), (2575, 9), (2580, 16)],
           [(2548, 0), (2549, 0.7), (2552, 1.2), (2554, 1.8), (2555, 2.5), (2556, 3.2), (2557, 4), (2559, 5), (2562, 6), (2566, 7.5), (2570, 9), (2576, 14)]]
OP_OUT = [[(2555, 1), (2556, 0.965), (2557, 0.93), (2559, 0.86), (2561, 0.88), (2563, 0.87), (2565, 0.84), (2567, 0.80), (2569, 0.75), (2571, 0.72), (2573, 0.69), (2574, 0.63), (2575, 0.60), (2576, 0.52), (2577, 0.46), (2578, 0.37), (2580, 0.15), (2582, 0)],
          [(2553, 1), (2554, 0.985), (2555, 0.95), (2556, 0.9), (2557, 0.88), (2559, 0.84), (2561, 0.82), (2563, 0.8), (2565, 0.78), (2567, 0.7), (2569, 0.64), (2571, 0.55), (2573, 0.48), (2575, 0.42), (2578, 0.25), (2581, 0)],
          [(2548, 1), (2550, 0.97), (2552, 0.92), (2554, 0.85), (2556, 0.76), (2558, 0.66), (2560, 0.56), (2564, 0.46), (2570, 0.32), (2578, 0)],
          [(2548, 1), (2550, 0.93), (2552, 0.85), (2554, 0.8), (2556, 0.77), (2558, 0.73), (2560, 0.68), (2563, 0.6), (2566, 0.5), (2570, 0.34), (2578, 0)]]
lines = []
for R in range(R0, R1 + 1):
    row = []
    for li in range(4):
        if R < 2500:
            dy = 47 * 0.92 ** (R - 2377); sg = key(R, SIG_IN); op = key(R, OP_IN)
        else:
            dy = key(R, DY_OUT); sg = key(R, SIG_OUT[li]); op = key(R, OP_OUT[li])
        row += [round(dy, 2), round(sg, 2), round(op, 3)]
    lines.append(row)
# small ball: tables from s8_dotfit (dy, sigma, a/a_at_rest); where missing, it follows line 1
dot = [[r[0], r[1], r[2]] if not (2401 <= R0 + i <= 2549) else [r[0], 0, 1] for i, r in enumerate(lines)]
for fn in ['dotfit_2370_2400.json', 'dotfit_2550_2590.json']:
    if os.path.exists(F + fn):
        d = json.load(open(F + fn))
        for R, (dy, sg, a, e) in d.items():
            R = int(R)
            if a > 0.02 and -6 < dy < 99 and R <= 2578: dot[R - R0] = [round(dy, 2), sg, round(min(1, a), 3)]
for R in range(2579, R1 + 1): dot[R - R0] = [lines[R - R0][0], 22, round(max(0, 0.33 * (2581 - R) / 3), 3)]
json.dump({'words': words, 'k': {'f0': R0, 'v': kv}, 'lines': {'f0': R0, 'v': lines}, 'dot': {'f0': R0, 'v': dot}}, open(OUT, 'w'), separators=(',', ':'))
print('ok', len(words), 'words', os.path.getsize(OUT), 'bytes')
