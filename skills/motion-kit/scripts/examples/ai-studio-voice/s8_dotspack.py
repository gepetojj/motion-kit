# S8: packs full/s8/dots/R.npz into video/src/clone/data/s8-dots.json ({f0, s[], frames[] base64 of 10 bytes per atom}).
import os, json, base64, numpy as np
D = 'work/marketing/motion/study/full/s8/dots'
OUT = 'work/marketing/motion/video/src/clone/data/s8-dots.json'
Ra, Rb = 2326, 2600
frames, ss = [], []; tot = 0
for R in range(Ra, Rb + 1):
    p = f'{D}/{R}.npz'
    if not os.path.exists(p): frames.append(''); ss.append(1.4); continue
    z = np.load(p); A, C, s = z['D'], z['C'], float(z['s'])
    keep = C.max(1) >= 0.5
    A, C = A[keep], C[keep]
    ra, rb, ang = A[:, 2], A[:, 3], np.mod(A[:, 4], np.pi)
    rec = np.zeros((len(A), 10), np.uint8)
    x = np.clip(np.round(A[:, 0] * 8), 0, 65535).astype(np.uint16); y = np.clip(np.round(A[:, 1] * 8), 0, 65535).astype(np.uint16)
    rec[:, 0], rec[:, 1] = x & 255, x >> 8; rec[:, 2], rec[:, 3] = y & 255, y >> 8
    rec[:, 4] = np.clip(np.round(ra * 16), 1, 255); rec[:, 5] = np.clip(np.round(rb * 16), 1, 255)
    rec[:, 6] = np.clip(np.round(ang / np.pi * 255), 0, 255)
    rec[:, 7:10] = np.clip(np.round(C), 0, 255)
    frames.append(base64.b64encode(rec.tobytes()).decode()); ss.append(s); tot += len(A)
json.dump({'f0': Ra, 's': ss, 'frames': frames}, open(OUT, 'w'))
print('frames', sum(1 for f in frames if f), 'atoms', tot, 'MB', round(os.path.getsize(OUT) / 1e6, 2))
