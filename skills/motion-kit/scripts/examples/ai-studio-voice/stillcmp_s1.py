# [S1] SSIM (as cmp.py) of rendered stills against the reference + a side-by-side image. Usage: stillcmp_s1.py 110,300 [out_dir]
import sys, cv2, numpy as np
REF = 'work/scratch/s1/ref'
OUT = sys.argv[2] if len(sys.argv) > 2 else REF + '/..'
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
for n in [int(v) for v in sys.argv[1].split(',')]:
    a = cv2.imread(f'../video/out/clone-s1/stills/{n}.png'); b = cv2.imread(f'{REF}/{n:03d}.png')
    print(n, 'ssim %.4f' % ssim(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)), 'mean error %.2f' % np.abs(a.astype(float) - b).mean())
    cv2.imwrite(f'{OUT}/cmp{n}.png', cv2.resize(np.vstack([b, a]), (960, 1080)))
