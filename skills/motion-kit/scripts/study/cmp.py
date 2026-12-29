# Compare a render with the reference from a start frame: SSIM (luma, full scale) per frame, block summary, and a
# side-by-side video (ref | render | mix | difference).
# Usage: cmp.py <render.mp4> <ref_start_frame> <out_prefix>
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
rv, r0, pre = sys.argv[1], int(sys.argv[2]), sys.argv[3]
a = cv2.VideoCapture(ref()); a.set(cv2.CAP_PROP_POS_FRAMES, r0); b = cv2.VideoCapture(rv)
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    C1, C2 = 6.5025, 58.5225
    return float((((2 * m1 * m2 + C1) * (2 * s12 + C2)) / ((m1 ** 2 + m2 ** 2 + C1) * (s1 + s2 + C2))).mean())
fw = cv2.VideoWriter(pre + '-side.mp4', cv2.VideoWriter_fourcc(*'avc1'), 30000 / 1001, (1920, 1080 * 2 // 2))
vals = []; i = 0
while True:
    ok1, A = a.read(); ok2, B = b.read()
    if not (ok1 and ok2): break
    vals.append(ssim(cv2.cvtColor(A, cv2.COLOR_BGR2GRAY), cv2.cvtColor(B, cv2.COLOR_BGR2GRAY)))
    side = np.vstack([cv2.resize(A, (960, 540)), cv2.resize(B, (960, 540))]); side = np.hstack([side, np.zeros((1080, 960, 3), np.uint8)])
    side[:540, 960:] = cv2.resize(cv2.addWeighted(A, .5, B, .5, 0), (960, 540))
    d = cv2.convertScaleAbs(cv2.absdiff(A, B).mean(axis=2), alpha=3); side[540:, 960:] = cv2.resize(cv2.applyColorMap(d, cv2.COLORMAP_INFERNO), (960, 540))
    cv2.putText(side, f'ref {r0 + i}  ssim {vals[-1]:.3f}', (10, 30), 0, 0.9, (255, 255, 255), 2); fw.write(side); i += 1
fw.release(); v = np.array(vals)
print(f'mean SSIM {v.mean():.4f}  min {v.min():.3f} (ref {r0 + int(v.argmin())})')
print(' '.join(f'{r0 + k}:{v[k:k + 8].mean():.3f}' for k in range(0, len(v), 8)))
np.save(pre + '-ssim.npy', v)
