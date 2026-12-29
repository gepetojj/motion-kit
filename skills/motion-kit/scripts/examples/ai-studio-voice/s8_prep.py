# S8: builds video/src/clone/data/s8.json from the measurements in full/s8 (tables {f0, v}).
import json, numpy as np
from scipy.signal import savgol_filter
F = 'work/marketing/motion/study/full/s8/'
OUT = 'work/marketing/motion/video/src/clone/data/s8.json'
def sg(a, w=7, o=2): return savgol_filter(np.asarray(a, float), w, o, axis=0) if len(a) >= w else np.asarray(a, float)
data = {}
# button camera: scale about (960, 550), track of the text (reftrack, base 2340); 2326–2354
t = json.load(open(F + 'trk_text.json')); v = np.array(t['v'])[:29]  # 2326..2354
s = v[:, 2].copy(); s = sg(s, 5, 2)
data['btn'] = {'f0': 2326, 'v': [[round(x, 4)] for x in s]}
# cursor: cursor2 (quadrilateral) 2328–2347 + blue template 2348–2352; 2326–2327 extrapolated from the tip of the blue
c = json.load(open(F + 'cur_ini.json'))
rows = {2326: [1303, 884, 1.065, 9.1], 2327: [1271, 846, 1.095, 9.1]}
for n in range(2328, 2348): rows[n] = c[str(n)][:4]
for n, (x, y) in {2348: (1050.2, 565.1), 2349: (1058.2, 577.1), 2350: (1067.2, 591.1), 2351: (1075.5, 601.5), 2352: (1083.5, 611.5), 2353: (1091, 621), 2354: (1098, 630)}.items():
    rows[n] = [x, y, 1.198, 9.1]
A = np.array([rows[n] for n in range(2326, 2355)])
A[:, 2] = sg(A[:, 2], 7, 1); A[:, 3] = 9.1
data['cursor'] = {'f0': 2326, 'v': A.round(2).tolist()}
# button colours per frame (top/bottom of the edge, fill top/bottom), measured
pc = json.load(open(F + 'pillcol.json'))
data['pill'] = {'f0': 2326, 'v': [pc[str(n)]['st'] + pc[str(n)]['sb'] + pc[str(n)]['ft'] + pc[str(n)]['fb'] for n in range(2326, 2353)]}
# "Find your voice today / in AI Studio": centre and scale (reftrack, base 2640)
t = json.load(open(F + 'trk_find.json')); v = np.array(t['v'])[2:]  # 2602..2654
sm = sg(v[:, :3], 9, 2)
data['find'] = {'f0': 2602, 'v': sm.round(3).tolist()}
try:
    t = json.load(open(F + 'trk_cap.json')); data['cap'] = t
except FileNotFoundError: pass
try: data['kar'] = json.load(open(F + 'karaoke.json'))
except FileNotFoundError: pass
json.dump(data, open(OUT, 'w'))
print('ok', list(data))
