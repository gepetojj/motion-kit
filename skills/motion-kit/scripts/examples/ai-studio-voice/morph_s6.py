# [S6] "Replicate voice" button -> gradient bar -> card 2 (1554–1604): box (edges at the middle of the transition), interior colours at
# 9 points on the middle row and edge colours (top) at 9 points, per frame, in screen coordinates.
# Usage: morph_s6.py a b out.json
import sys, json, cv2, numpy as np
SP = 'work/scratch/s6/ref/'
a, b = int(sys.argv[1]), int(sys.argv[2]); pg = json.load(open('../video/src/clone/data/s6.json'))['page']
out = {}
for R in range(a, b + 1):
    c = cv2.imread(f'{SP}{R}.png').astype(np.float32)[:, :, ::-1]; mx = c.max(2)
    dy = pg['v'][R - pg['f0']][2] - 507.5
    y_lo = int(634.5 + dy + 25)
    act = mx > 45
    A = act[:, 250:1700]; L = A[:, :560].any(1); Rt = A[:, -560:].any(1)  # active left of 810 and right of 1140 (outside the cursor)
    rows = np.nonzero((L & Rt)[y_lo:1000])[0] + y_lo
    if len(rows) == 0: print(R, 'none'); continue
    # largest contiguous block of rows
    blocks = np.split(rows, np.nonzero(np.diff(rows) > 2)[0] + 1); blk = max(blocks, key=len); y0, y1 = blk[0], blk[-1]
    ym = (y0 + y1) // 2
    cols = np.nonzero(act[y0:y1 + 1, 200:1720].any(0))[0] + 200
    x0, x1 = cols[0], cols[-1]
    xs = np.linspace(x0 + 10, x1 - 10, 9).astype(int)
    band = c[max(y0, ym - 30):ym - 12]  # above the text
    fill = [band[:, x - 3:x + 4].reshape(-1, 3).mean(0).round(0).tolist() for x in xs]
    top = [c[y0 - 3:y0 + 4, x - 3:x + 4].reshape(-1, 3).max(0).round(0).tolist() for x in xs]
    out[R] = {'box': [int(x0), int(x1), int(y0), int(y1)], 'pbox': [int(x0), int(x1), round(float(y0 - dy), 1), round(float(y1 - dy), 1)], 'fill': fill, 'top': top}
    print(R, out[R]['pbox'], 'fill', [tuple(int(v) for v in f) for f in fill[::2]], 'top', [tuple(int(v) for v in f) for f in top[::4]])
json.dump(out, open(sys.argv[3], 'w'))
