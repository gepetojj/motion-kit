# Your stills beside the reference frames they answer to, one pair per row: the check for every still before motion.
# Usage: pairsheet.py <out.jpg> <pair> [<pair> ...] [--width 640]
#   pair = <your still.png>=<reference>, where <reference> is an image file (a library frame, e.g.
#   references/library/ai-studio-voice/frames/0450.jpg) or @<frame> to read that frame from $MOTION_REF.
# Example: pairsheet.py pairs.jpg out/demo/stills/0120.png=<skill>/references/library/ai-studio-voice/frames/0450.jpg
import os, sys, argparse, cv2, numpy as np
p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('pairs', nargs='+'); p.add_argument('--width', type=int, default=640); a = p.parse_args()
def load(spec):
    if spec.startswith('@'):
        c = cv2.VideoCapture(os.environ['MOTION_REF']); c.set(cv2.CAP_PROP_POS_FRAMES, int(spec[1:])); ok, f = c.read()
        if not ok: sys.exit(f'cannot read frame {spec}')
        return f
    f = cv2.imread(os.path.expanduser(spec))
    if f is None: sys.exit(f'cannot read {spec}')
    return f
def fit(f, label):
    h = a.width * 9 // 16; t = cv2.resize(f, (a.width, h), interpolation=cv2.INTER_AREA)
    cv2.putText(t, label, (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 3, cv2.LINE_AA)
    cv2.putText(t, label, (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
    return t
rows = []
for pr in a.pairs:
    mine, ref = pr.split('=', 1)
    rows.append(np.hstack([fit(load(mine), os.path.basename(mine)), np.zeros((a.width * 9 // 16, 8, 3), np.uint8), fit(load(ref), 'ref ' + os.path.basename(ref))]))
    rows.append(np.zeros((8, rows[-1].shape[1], 3), np.uint8))
cv2.imwrite(a.out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(f'wrote {a.out}: {len(a.pairs)} pairs (yours left, reference right)')
