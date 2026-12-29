# [S6] SSIM per frame (luma, same as cmp.py) over a range, read in sequence. Usage: ssimr_s6.py render.mp4 R0 Ra Rb
import sys, cv2, numpy as np
rv, r0, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
A = cv2.VideoCapture('work/reference.mp4'); A.set(1, a); B = cv2.VideoCapture(rv); B.set(1, a - r0); v = []
for R in range(a, b + 1):
    x = cv2.cvtColor(A.read()[1], cv2.COLOR_BGR2GRAY); y = cv2.cvtColor(B.read()[1], cv2.COLOR_BGR2GRAY); v.append(ssim(x, y))
print(' '.join(f'{a + i}:{s:.3f}' for i, s in enumerate(v)), '| mean %.4f min %.3f' % (np.mean(v), np.min(v)))
