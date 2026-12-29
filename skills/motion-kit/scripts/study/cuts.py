# Find the hard cuts, flashes and fades of a video: the first pass of studying a reference (sections live between cuts).
# Usage: cuts.py <video.mp4> [--ratio 3] [--floor 1]
#   A cut: the change into frame i is >= ratio x the median change of the 8 frames on each side, and >= floor (0-255).
#   Works on near-black too (a cut from 10 to 2 luma is small in absolute terms but huge against still neighbours).
#   A flash: luma peaking above 180 (a white flash builds over a few frames, so it is reported at its peak).
# Candidates include one-frame designed changes (a card appearing, a number landing): note which are cuts and which are steps.
# Prints one line per event: frame, kind (cut | flash | to-black | from-black), mean luma before/after and the change.
# A "cut" is a one-frame change much larger than the frames around it; review each candidate by eye (a fast whip or a
# zoom through can look like a cut, and a dissolve will not show here).
import argparse, cv2, numpy as np
p = argparse.ArgumentParser(); p.add_argument('video'); p.add_argument('--ratio', type=float, default=3.0); p.add_argument('--floor', type=float, default=1.0); a = p.parse_args()
c = cv2.VideoCapture(a.video); prev = None; n = 0; diffs = []; lum = []
while True:
    ok, f = c.read()
    if not ok: break
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (192, 108), interpolation=cv2.INTER_AREA).astype(np.float32)
    lum.append(float(g.mean())); diffs.append(0.0 if prev is None else float(np.abs(g - prev).mean())); prev = g; n += 1
d = np.array(diffs); L = np.array(lum)
for i in range(1, n):
    nb = np.concatenate([d[max(1, i - 8):i], d[i + 1:i + 9]])
    local = float(np.median(nb)) if len(nb) else 0.0
    if d[i] >= a.floor and d[i] >= a.ratio * max(local, 0.3):
        kind = 'to-black' if L[i] < 6 else 'from-black' if L[i - 1] < 6 else 'cut'
        print(f'{i:6d}  {kind:10s}  luma {L[i-1]:6.1f} -> {L[i]:6.1f}  change {d[i]:5.1f} (neighbours {local:4.1f})')
    if L[i] > 180 and L[i] > L[max(0, i - 1)] and L[i] >= L[min(n - 1, i + 1)] and L[i] == L[max(0, i - 6):i + 7].max():
        print(f'{i:6d}  flash       luma peak {L[i]:6.1f}')
print(f'{n} frames read')
