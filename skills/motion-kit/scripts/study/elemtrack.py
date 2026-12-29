# Track an element (template from the reference base frame) in the reference AND the render: centre, scale, peak.
# Prints ref, mine and the difference per frame. Usage: elemtrack.py <render.mp4> <R0> <base> <x0,y0,x1,y1> <Ra> <Rb> [scales]
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from _env import ref, fonts  # noqa: E402
import sys, cv2, numpy as np
rv, R0, base, box, Ra, Rb = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [int(v) for v in sys.argv[4].split(',')], int(sys.argv[5]), int(sys.argv[6])
scales = np.arange(0.80, 1.121, 0.01)
local = len(sys.argv) > 7  # tracking with local scale (±0.04 of the previous one), starting at the base frame and going both ways
def rd(cap, i): cap.set(cv2.CAP_PROP_POS_FRAMES, i); return cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2GRAY).astype(np.float32)
ref = cv2.VideoCapture(ref()); ren = cv2.VideoCapture(rv)
x0, y0, x1, y1 = box; T = rd(ref, base)[y0:y1, x0:x1]
edge = lambda g: cv2.magnitude(cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3))
TE = edge(cv2.GaussianBlur(T, (0, 0), 1.2)); cx0, cy0 = (x0 + x1) / 2, (y0 + y1) / 2
def find(g, prev, ps=None):
    E = edge(cv2.GaussianBlur(g, (0, 0), 1.2)); best = None
    px, py = prev
    for s in (scales if ps is None else np.arange(ps - 0.04, ps + 0.0401, 0.004)):
        t = cv2.resize(TE, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); th, tw = t.shape
        sx0, sy0 = int(max(0, px - tw / 2 - 160)), int(max(0, py - th / 2 - 160)); sx1, sy1 = int(min(1920, px + tw / 2 + 160)), int(min(1080, py + th / 2 + 160))
        win = E[sy0:sy1, sx0:sx1]
        if win.shape[0] < th or win.shape[1] < tw: continue
        r = cv2.matchTemplate(win, t, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        if best is None or mv > best[0]: best = (mv, sx0 + ml[0] + tw / 2, sy0 + ml[1] + th / 2, s)
    return best
def run(seq):
  pr, pm, sa, sb = (cx0, cy0), (cx0, cy0), (1.0 if local else None), (1.0 if local else None)
  for R in seq:
    a = find(rd(ref, R), pr, sa); b = find(rd(ren, R - R0), pm, sb)
    if a and a[0] > 0.35: pr = (a[1], a[2]); sa = a[3] if local else None
    if b and b[0] > 0.35: pm = (b[1], b[2]); sb = b[3] if local else None
    print(R, 'ref %.0f,%.0f s%.3f c%.2f' % (a[1], a[2], a[3], a[0]), '| mine %.0f,%.0f s%.3f c%.2f' % (b[1], b[2], b[3], b[0]), '| d %.1f,%.1f' % (a[1] - b[1], a[2] - b[2]), flush=True)
if local:
    run(range(base, Rb + 1)); run(range(base - 1, Ra - 1, -1))
else:
    run(range(Rb, Ra - 1, -1))
