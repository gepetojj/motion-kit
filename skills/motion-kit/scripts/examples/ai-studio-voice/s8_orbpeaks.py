# S8: peaks (dot centres) of the orb in a reference frame. Usage: s8_orbpeaks.py R [threshold] -> prints x y v per peak
import sys, cv2, numpy as np
from scipy.ndimage import maximum_filter
S8 = 'work/scratch/s8'
def residual(R):
    a = cv2.imread(f'{S8}/ref/{R}.png').astype(np.float32); g = a[:, :, 1]
    bg = cv2.morphologyEx(cv2.resize(g, (480, 270), interpolation=cv2.INTER_AREA), cv2.MORPH_OPEN, np.ones((11, 11)))
    bg = cv2.GaussianBlur(cv2.resize(bg, (1920, 1080)), (0, 0), 8)
    return np.clip(g - bg, 0, None), a
def peaks(R, th=12, box=(600, 60, 1340, 860)):
    r, a = residual(R); x0, y0, x1, y1 = box
    s = cv2.GaussianBlur(r, (0, 0), 1.5)
    m = (s == maximum_filter(s, size=7)) & (s > th)
    m[:y0] = 0; m[y1:] = 0; m[:, :x0] = 0; m[:, x1:] = 0
    ys, xs = np.nonzero(m)
    return np.stack([xs, ys, s[ys, xs]], 1)
if __name__ == '__main__':
    p = peaks(int(sys.argv[1]), float(sys.argv[2]) if len(sys.argv) > 2 else 12)
    np.savetxt(sys.stdout, p, fmt='%.1f')
