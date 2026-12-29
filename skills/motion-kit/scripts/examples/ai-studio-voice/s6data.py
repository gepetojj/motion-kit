# [S6] Joins the measurements of full/s6 into one JSON for Remotion (video/src/clone/data/s6.json).
import json, numpy as np
D = 'full/s6/'
J = lambda n: json.load(open(D + n))
out = {}
out['icon'] = J('icon_tab.json')
try:
    ca = J('curfitA.json'); ks = sorted(int(k) for k in ca)
    out['curA'] = {'f0': ks[0], 'v': [ca[str(k)][:4] if str(k) in ca else None for k in range(ks[0], ks[-1] + 1)]}
except Exception: pass
# page cursor: template matching (curtm_s6.py, 1448–1601) + curfit T=32 (1600/1604) + interpolation and exit at the bottom
def curB():
    pts = {}
    for n in ('tm_test.json', 'curtm_b.json', 'curtm_f.json', 'curtm_g.json'):  # curtm_g: 1586–1601 (the cursor goes down slowly over the bar)
        try:
            for k, v in J(n).items():
                if v[4] > 0.6: pts[int(k)] = v[:4]
        except Exception: pass
    for k, v in J('curfitC.json').items():
        if int(k) >= 1596 and v[4] > 0.8: pts[int(k)] = v[:4]
    pts[1610] = [pts[1604][0] + (pts[1604][0] - pts[1600][0]) * 1.5, pts[1604][1] + (pts[1604][1] - pts[1600][1]) * 1.5, pts[1604][2], pts[1604][3]]
    ks = sorted(pts); A = np.array([pts[k] for k in ks], float)
    Rs = np.arange(ks[0], 1611); V = np.stack([np.interp(Rs, ks, A[:, j]) for j in range(4)], 1)
    # smooth scale and rotation (the matching moves in steps of 0.02 and 2 degrees)
    for j in (2, 3):
        k5 = np.convolve(np.pad(V[:, j], 2, mode='edge'), np.ones(5) / 5, mode='valid'); V[:, j] = k5
    return {'f0': int(ks[0]), 'v': [[round(float(x), 3) for x in r] for r in V]}
try: out['curB'] = curB()
except Exception as e: print('curB', e)
out['light'] = J('light.json')
# page: [s, cx, cy, blur] per frame, 1448–1683 (centre of the track = (960, 507.5) in the page's world)
ct = J('card_trk.json'); pg = {}
for i, v in enumerate(ct['v']):
    R = ct['f0'] + i
    if R <= 1676: pg[R] = [v[2] if R < 1458 else 1.0, v[0] if R < 1458 else 960.0, v[1]]
for R in (1448, 1449, 1450, 1451): pg[R] = [0.989, 957.6, 507.9]
# 1677–1683: top edge of card 2 (page 768.13) measured together with the blur
TOP2 = {1680: 328.3, 1681: 301.8, 1682: 268.7, 1683: 224.0}
for R, t in TOP2.items(): pg[R] = [1.0, 960.0, 507.5 + (t - 768.13)]
# 1677–1679: the transitions found belonged to card 2 (ground); recompute from the bottom edge of card 1 = 634.5+dy
B1 = {1677: 251.5, 1678: 235.2, 1679: 216.3}
for R, b in B1.items(): pg[R] = [1.0, 960.0, 507.5 + (b - 633.5)]
BL = {1662: 0.3, 1664: 0.7, 1666: 1.15, 1668: 1.3, 1670: 1.45, 1672: 1.95, 1674: 2.43, 1676: 3.15, 1678: 4.1, 1680: 5.37, 1682: 7.15, 1683: 8.7}
bk = sorted(BL)
out['page'] = {'f0': 1448, 'v': [[round(x, 3) for x in pg[R]] + [round(float(np.interp(R, bk, [BL[k] for k in bk])) if R >= 1662 else 0, 3)] for R in range(1448, 1684)]}
kt = J('kar_trk.json'); out['kar'] = {'f0': kt['f0'], 'v': [[round(v[1], 2)] for v in kt['v']]}
bt = J('btn_trk.json'); out['btn'] = {'f0': bt['f0'], 'v': [[round(v[1], 2)] for v in bt['v']]}
json.dump(out, open('../video/src/clone/data/s6.json', 'w'))
print({k: (len(v['v']) if isinstance(v, dict) and 'v' in v else '') for k, v in out.items()})
print([out['page']['v'][R - 1448] for R in (1448, 1452, 1458, 1545, 1600, 1656, 1676, 1677, 1680, 1683)])
