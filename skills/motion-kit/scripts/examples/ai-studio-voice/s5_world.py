# S5: unwarps reference frames into the world of a base frame (world->screen homography from homog_s5.py).
# Usage: s5_world.py hom.json R1,R2,... out_dir [y0 y1]  (world with y from y0 to y1; file R.png, row 0 = y0)
import sys, json, cv2, numpy as np
H = json.load(open(sys.argv[1])); Rs = [int(x) for x in sys.argv[2].split(',')]; out = sys.argv[3]
y0 = int(sys.argv[4]) if len(sys.argv) > 4 else 0; y1 = int(sys.argv[5]) if len(sys.argv) > 5 else 1080
c = cv2.VideoCapture('work/reference.mp4')
for R in Rs:
    c.set(cv2.CAP_PROP_POS_FRAMES, R); f = c.read()[1]
    Hm = np.array(H['v'][R - H['f0']]).reshape(3, 3) @ np.array([[1, 0, 0], [0, 1, y0], [0, 0, 1]], float)
    w = cv2.warpPerspective(f, Hm, (1920, y1 - y0), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_CUBIC)
    cv2.imwrite(f'{out}/{R}.png', w)
