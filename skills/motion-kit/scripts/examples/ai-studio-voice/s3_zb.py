# Tries dilation+blur parameters for 621–624: SSIM per frame against the reference.
import sys, os, json, subprocess, cv2, numpy as np
sys.argv=['x']; exec(open('work/marketing/motion/study/tools/cmp.py').read().split('fw = cv2')[0].split('rv, r0, pre')[0])
def ssim(x, y):
    x = x.astype(np.float32); y = y.astype(np.float32); bl = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m1, m2 = bl(x), bl(y); s1 = bl(x * x) - m1 ** 2; s2 = bl(y * y) - m2 ** 2; s12 = bl(x * y) - m1 * m2
    return float((((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 ** 2 + m2 ** 2 + 6.5025) * (s1 + s2 + 58.5225))).mean())
V='work/marketing/motion/video'
a=cv2.VideoCapture('work/reference.mp4'); a.set(1,621); ref=[cv2.cvtColor(a.read()[1],cv2.COLOR_BGR2GRAY) for _ in range(4)]
for zb in sys.stdin.read().split():
    env=dict(os.environ, CLONE_PROPS=json.dumps({'zb': zb.replace('/', ';')}))
    subprocess.run(['node','scripts/clone-render.mjs','stills','clone-s3','121,122,123,124'],cwd=V,env=env,capture_output=True)
    sc=[ssim(ref[i], cv2.cvtColor(cv2.imread(f'{V}/out/clone-s3/stills/{121+i}.png'),cv2.COLOR_BGR2GRAY)) for i in range(4)]
    print(zb, ' '.join(f'{x:.4f}' for x in sc), flush=True)
