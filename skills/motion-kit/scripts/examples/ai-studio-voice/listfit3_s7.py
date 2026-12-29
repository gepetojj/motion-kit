# List of block B, version 3 (tracking): starts from a good frame (output of listfit2) and goes frame by frame with a fixed
# identity, guess = previous frame + velocity; cards enter/leave by the edges with the local step. Same profile model as
# listfit2 (imported), with a mask for the cursor and the caption bands. Usage: listfit3_s7.py start.json R0 R1 out.json
import sys, json, numpy as np
src = open(__file__.replace('listfit3_s7', 'listfit2_s7')).read().split('res = {}; prev = None')[0]
sys.argv = [sys.argv[0], '0', '0', '0', '0', 'x'] + sys.argv[1:]
exec(src)
ini, R0, R1, out = sys.argv[6], int(sys.argv[7]), int(sys.argv[8]), sys.argv[9]
step = -1 if R1 < R0 else 1
_profile = profile
CAP = [(905, 980), (1000, 1070)]
def profile(R):
    p, xl = _profile(R)
    for a, b in CAP: p[a:b] = np.nan; xl[a:b] = np.nan
    return p, xl
st = json.load(open(ini))[str(R0)]
cur = {i: c for i, c in zip(st['ids'], st['cards'])}
prev = None; res = {}
R = R0
while (R - R1) * step <= 0:
    pp = profile(R)
    if prev is None: guess = {i: list(c) for i, c in cur.items()}
    else:
        guess = {i: [c[0] + (c[0] - prev[i][0] if i in prev else 0)] + list(c[1:]) for i, c in cur.items()}
    ks = sorted(guess)
    if len(ks) >= 2:
        ptop = guess[ks[1]][0] - guess[ks[0]][0]; pbot = guess[ks[-1]][0] - guess[ks[-2]][0]
        if guess[ks[0]][0] - ptop > -70: guess[ks[0] - 1] = [guess[ks[0]][0] - ptop, 1.0, 0.15, 0, 3.0]
        if guess[ks[-1]][0] + pbot < 1150: guess[ks[-1] + 1] = [guess[ks[-1]][0] + pbot, 1.0, 0.15, 0, 3.0]
    guess = {i: c for i, c in guess.items() if -95 < c[0] < 1175}
    ids = sorted(guess)
    fitted, e = fit(pp, [guess[i] for i in ids])
    new = {i: f for i, f in zip(ids, fitted)}
    prev, cur = cur, new
    res[R] = dict(ids=ids, cards=[[round(v, 3) for v in c] for c in fitted], rmse=round(e, 2))
    print(R, 'rmse %.2f' % e, ' '.join(f'{i}:{c[0]:.0f}/{c[1]:.3f}/{c[2]:.2f}/{abs(c[4]):.1f}' for i, c in zip(ids, fitted)), flush=True)
    R += step
json.dump(res, open(out, 'w'))
