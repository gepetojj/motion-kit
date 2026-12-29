# S5: offset (subpixel) of crops of the render from the reference, by high-pass phase correlation.
# Usage: s5_patchoff.py stills_dir R0 R x0,y0,x1,y1[:name] ...   (boxes in screen coordinates)
import sys, cv2, numpy as np
d, R0, R = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
c = cv2.VideoCapture('work/reference.mp4'); c.set(1, R); A = cv2.cvtColor(c.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
B = cv2.cvtColor(cv2.imread(f'{d}/{R - R0}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
hp = lambda g: g - cv2.GaussianBlur(g, (0, 0), 5)
for arg in sys.argv[4:]:
    box, _, name = arg.partition(':'); x0, y0, x1, y1 = map(int, box.split(','))
    a, b = hp(A[y0:y1, x0:x1]), hp(B[y0:y1, x0:x1]); w = cv2.createHanningWindow(a.shape[::-1], cv2.CV_32F)
    (dx, dy), resp = cv2.phaseCorrelate(a, b, w)
    amp = float((a * b).sum() / max(1e-6, (a * a).sum()))
    print(f'{name or box}: mine-ref dx {dx:+.2f} dy {dy:+.2f} resp {resp:.2f} amp {amp:.2f} meanref {A[y0:y1, x0:x1].mean():.1f} meanmine {B[y0:y1, x0:x1].mean():.1f}')
