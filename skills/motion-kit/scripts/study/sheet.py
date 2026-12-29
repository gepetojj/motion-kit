# Contact sheet of a whole film: one frame every N, labelled with its frame number, so the whole arc reads on one page.
# With --ref, every tile is a pair (reference on top, yours below) at the same film time: the review that catches what
# SSIM hides (a missing light event, a cut a beat late, a scene that goes dead).
# Usage: sheet.py <video.mp4> <out.jpg> [--every 30] [--cols 6] [--width 320] [--ref <reference.mp4> [--offset R0]]
#   --offset: reference frame shown with your frame 0 (default 0). Frames are read in sequence; memory stays small.
import sys, argparse, cv2, numpy as np
p = argparse.ArgumentParser(); p.add_argument('video'); p.add_argument('out'); p.add_argument('--every', type=int, default=30)
p.add_argument('--cols', type=int, default=6); p.add_argument('--width', type=int, default=320); p.add_argument('--ref')
p.add_argument('--offset', type=int, default=0); a = p.parse_args()
def frames(path, start, step):
    c = cv2.VideoCapture(path); c.set(cv2.CAP_PROP_POS_FRAMES, start); n = start
    while True:
        ok, f = c.read()
        if not ok: return
        if (n - start) % step == 0: yield n, f
        n += 1
def tile(f, label, w):
    h = w * f.shape[0] // f.shape[1]; t = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA)
    cv2.putText(t, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 3, cv2.LINE_AA)
    cv2.putText(t, label, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA)
    return t
tiles = []
mine = frames(a.video, 0, a.every); ref = frames(a.ref, a.offset, a.every) if a.ref else None
for n, f in mine:
    t = tile(f, f'{n}', a.width)
    if ref is not None:
        r = next(ref, None)
        if r is None: break
        t = np.vstack([tile(r[1], f'ref {r[0]}', a.width), t, np.zeros((6, a.width, 3), np.uint8)])
    tiles.append(t)
if not tiles: sys.exit('no frames read')
th, tw = tiles[0].shape[:2]; rows = (len(tiles) + a.cols - 1) // a.cols
sheet = np.zeros((rows * (th + 4), a.cols * (tw + 4), 3), np.uint8)
for i, t in enumerate(tiles):
    y, x = (i // a.cols) * (th + 4), (i % a.cols) * (tw + 4); sheet[y:y + t.shape[0], x:x + t.shape[1]] = t
cv2.imwrite(a.out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88]); print(f'wrote {a.out}: {len(tiles)} tiles, {rows} rows')
