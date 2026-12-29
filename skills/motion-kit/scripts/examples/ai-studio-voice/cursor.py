# Tracks the cursor (blue outline, white interior) frame by frame: tip (top left corner of the outline), bbox.
# Usage: cursor.py video a b -> JSON {frame: [x0,y0,x1,y1, pixels]}
import sys, json, cv2, numpy as np
v, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
c = cv2.VideoCapture(v); c.set(cv2.CAP_PROP_POS_FRAMES, a); out = {}
for n in range(a, b + 1):
    ok, f = c.read(); B, G, R = [f[:, :, i].astype(int) for i in range(3)]
    m = ((B > 180) & (R < 110) & (G > 80) & (G < 175) & (B - R > 110)).astype(np.uint8)
    wh = ((B > 235) & (G > 235) & (R > 235)).astype(np.uint8); wh = cv2.dilate(wh, np.ones((15, 15), np.uint8)); m = m & wh
    k = cv2.connectedComponentsWithStats(m, 8)
    if k[0] < 2: continue
    i = 1 + int(np.argmax(k[2][1:, 4])); x, y, w, h, area = k[2][i]
    if area < 150: continue
    out[n] = [int(x), int(y), int(x + w), int(y + h), int(area)]
print(json.dumps(out))
