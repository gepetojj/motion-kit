# Comparison of one frame: ref | render | 50% overlay (and difference). Usage: ov.py ref_video render.png ref_frame out.png [x0,y0,x1,y1]
import sys, cv2, numpy as np
c = cv2.VideoCapture(sys.argv[1]); c.set(cv2.CAP_PROP_POS_FRAMES, int(sys.argv[3])); A = c.read()[1]; B = cv2.imread(sys.argv[2])
if len(sys.argv) > 5: x0, y0, x1, y1 = [int(v) for v in sys.argv[5].split(',')]; A = A[y0:y1, x0:x1]; B = B[y0:y1, x0:x1]
O = cv2.addWeighted(A, 0.5, B, 0.5, 0)
D = cv2.applyColorMap(cv2.convertScaleAbs(cv2.absdiff(A, B).mean(axis=2), alpha=3), cv2.COLORMAP_INFERNO)
top = np.hstack([A, B]); bot = np.hstack([O, D]); out = np.vstack([top, bot])
s = 1920 / out.shape[1]; cv2.imwrite(sys.argv[4], cv2.resize(out, None, fx=s, fy=s, interpolation=cv2.INTER_AREA))
