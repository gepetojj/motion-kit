# Rebuilds the reference images of a library entry from the film itself. The skill ships the measurements of each film, not its pictures:
# with the video at hand this writes, into the entry's folder, the images that the method files talk about, under the names they use:
#   frames/NNNN.jpg        the key frames listed in frames.json, 960 px wide, named by reference frame
#   sheet.jpg              the whole film, one frame every `every`
#   transitions-<n>.jpg    one strip per scene change listed in frames.json: the frames at -24, -10, -4, -1, 0, +4, +10 and +24 around it
# Usage: refimages.py <entry folder> <video.mp4>        e.g. refimages.py <skill>/references/library/linear-loops ~/Videos/loops.mp4
# The video is read once, in sequence. The pictures belong to the film's owner: study material for this machine, never for a repository or a film.
import sys, os, json, cv2, numpy as np
if len(sys.argv) != 3: sys.exit('Usage: refimages.py <entry folder> <video.mp4>')
entry, video = sys.argv[1], sys.argv[2]
spec = json.load(open(os.path.join(entry, 'frames.json'))); count, every = spec['count'], spec['every']
cap = cv2.VideoCapture(video)
if not cap.isOpened(): sys.exit(f'cannot open {video}')
num, den = map(int, spec['fps'].split('/')); fps = cap.get(cv2.CAP_PROP_FPS)
if abs(fps - num / den) > 0.02: sys.exit(f'{video} has {fps:.3f} fps and the study was made at {num / den:.3f}: frame numbers would not match. Find the original file, or convert it with ffmpeg -r {spec["fps"]}.')
AROUND, W, T, PER = (-24, -10, -4, -1, 0, 4, 10, 24), 960, 240, 12
# a change that lasts from a to b is seen from before it starts to after it ends
def moments(a, b): return [min(max(f, 0), count - 1) for f in ([a + d for d in AROUND] if a == b else [a - 10, a - 1, *(round(a + (b - a) * k / 3) for k in range(4)), b + 4, b + 10])]
strips = [(a, b, moments(a, b)) for a, b in spec['changes']]; keys = set(spec['frames']); small = {f for *_, m in strips for f in m}; tiles, kept, n = [], {}, 0
os.makedirs(os.path.join(entry, 'frames'), exist_ok=True)
fit = lambda f, w: cv2.resize(f, (w, round(w * f.shape[0] / f.shape[1])), interpolation=cv2.INTER_AREA)
def label(t, s):
    for c, k in (((0, 0, 0), 3), ((255, 255, 255), 1)): cv2.putText(t, s, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.45, c, k, cv2.LINE_AA)
    return t
save = lambda name, im, q=88: cv2.imwrite(os.path.join(entry, name), im, [cv2.IMWRITE_JPEG_QUALITY, q])
while True:
    ok, f = cap.read()
    if not ok: break
    if n in keys: save(f'frames/{n:04d}.jpg', fit(f, W), 92)
    if n % every == 0: tiles.append(label(fit(f, 320), str(n)))
    if n in small: kept[n] = fit(f, T)
    n += 1
def grid(ts, cols):
    h, w = ts[0].shape[:2]; out = np.zeros((-(-len(ts) // cols) * (h + 4), cols * (w + 4), 3), np.uint8)
    for i, t in enumerate(ts): y, x = i // cols * (h + 4), i % cols * (w + 4); out[y:y + h, x:x + w] = t
    return out
if not tiles: sys.exit(f'no frames read from {video}')
save('sheet.jpg', grid(tiles, 6))
rows = [np.hstack([label(kept[f].copy(), str(f)) for f in m]) for a, b, m in strips if all(f in kept for f in m)]
for i in range(0, len(rows), PER): save(f'transitions-{i // PER + 1}.jpg', np.vstack(rows[i:i + PER]))
print(f'{entry}: {len([k for k in keys if k < n])} of {len(keys)} key frames, sheet.jpg, {len(rows)} of {len(strips)} scene changes')
if abs(n - count) > 2: print(f'WARNING: {n} frames read, the study counted {count}. This may be another edit of the film: compare a few frames with beats.md before trusting the numbers.')
