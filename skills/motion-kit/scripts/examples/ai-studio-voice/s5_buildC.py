# S5 block C: builds data/s5c.json (bars, wave camera, captions and karaoke).
import json, numpy as np
H = json.load(open('full/s5/barh2.json')); P = json.load(open('full/s5/barpos.json')); poly = np.array(P['poly']); XC = 959.15
K = {int(k): v for k, v in P['k'].items()}; K.update({1119: 10.0, 1120: 22.6, 1121: 35.7, 1122: 46.0})
KT = json.load(open('full/s5/karaoke_t.json')); KW = json.load(open('full/s5/karaoke.json'))['words']
FIX = {'I': (1126.5, 1127.8), 'stepped': (1129, 1132), 'into': (1131.5, 1136.9), 'a': (1233, 1242.5)}
DY = {1118: 93, 1119: 89, 1120: 85, 1121: 79, 1122: 72, 1123: 64, 1124: 56, 1125: 48, 1126: 40, 1127: 34, 1128: 29, 1129: 25, 1130: 21, 1131: 18, 1132: 15, 1133: 13, 1134: 11, 1135: 9, 1136: 7, 1137: 6, 1138: 5, 1139: 4, 1140: 3, 1141: 2, 1142: 2, 1143: 1, 1144: 1}
TY = {1280: -1, 1281: -4, 1282: -8, 1283: -14, 1284: -23, 1285: -34, 1286: -48.5, 1287: -67, 1288: -91, 1289: -121, 1290: -160, 1291: -211, 1292: -282, 1293: -380, 1294: -510, 1295: -645, 1296: -752, 1297: -832, 1298: -891, 1299: -940}
N0, N1 = -13, 13
COL = json.load(open('full/s5/barcol.json'))  # n = -13..13: [x, r, g, b]
col = [c[1:] for c in COL]
for n in (-13, -12, -11): col[n - N0] = [31, 216, 65]
for n in (11, 12, 13): col[n - N0] = [248, 205, 25]
frames = []
last = None
for R in range(1118, 1300):
    sc = 1.0 if R >= 1150 else (K.get(R, 5.0) / 57.4)
    row = H.get(str(R)); hs = []
    for n in range(N0, N1 + 1):
        v = row[n + 17] if row else None
        h = (v[2] - v[1]) if (v and v[1] > 0) else 27.6
        hs.append(round(max(27.6, h), 1))
    if R >= 1292 and last: hs = last
    last = hs
    frames.append([round(sc, 4), TY.get(R, 0), DY.get(R, 0) + TY.get(R, 0), hs])
words = []
for (w, xa, xb, base, size), (w2, t0, t1, hi) in zip(KW, KT):
    t0, t1 = FIX.get(w, (t0, t1)); words.append([w, round(xa, 1), base, size, round(t0, 2), round(t1, 2)])
json.dump({'f0': 1118, 'n0': N0, 'xc': XC, 'poly': poly.tolist(), 'col': col, 'frames': frames, 'words': words}, open('../video/src/clone/data/s5c.json', 'w'))
print('ok', len(frames))
