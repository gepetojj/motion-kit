# Fit SF Pro (wght, opsz, size, tracking) to a dark-on-light text crop of a reference frame.
# usage: sffit.py img.png x0,y0,x1,y1 "text" [sizeguess] [font=sf|inter]
# Font files (study only, never shipped): SF Pro is /System/Library/Fonts/SFNS.ttf on macOS; override with env SFNS_PATH.
# Inter: env INTER_PATH (a variable Inter .ttf). Origin: ref4 clone (library/dot-assistant).
import sys, os, cv2, numpy as np, itertools
from PIL import Image, ImageDraw, ImageFont
img=cv2.imread(sys.argv[1],0).astype(np.float32); x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; text=sys.argv[3]
sg=float(sys.argv[4]) if len(sys.argv)>4 else 28; which=sys.argv[5] if len(sys.argv)>5 else 'sf'
path=os.environ.get('SFNS_PATH','/System/Library/Fonts/SFNS.ttf') if which=='sf' else os.environ['INTER_PATH']
crop=255-img[y0:y1,x0:x1]
bg=np.median(crop); crop=np.clip(crop-bg,0,None); crop/= max(crop.max(),1)
cache={}
def fnt(size,w,o):
    k=(round(size*4),w,o)
    if k in cache: return cache[k]
    f=ImageFont.truetype(path,size=size); ax=f.get_variation_axes(); vals=[]
    for a in ax:
        n=a['name'] if isinstance(a['name'],str) else a['name'].decode()
        t={'Weight':'wght','Optical size':'opsz','Optical Size':'opsz','Width':'wdth','Grade':'GRAD'}.get(n,n)
        vals.append(max(a['minimum'],min(a['maximum'],{'wght':w,'opsz':o}.get(t,a['default']))))
    f.set_variation_by_axes(vals); cache[k]=f; return f
def render(size,w,o,tr):
    f=fnt(size,w,o); H=crop.shape[0]; W=crop.shape[1]+40
    S=4  # supersample
    im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im); fb=fnt(size*S,w,o)
    x=0.0
    for i,ch in enumerate(text):
        d.text((20*S+ (fb.getlength(text[:i])+ i*tr*S), H*S*0.75),ch,font=fb,fill=255,anchor='ls')
    a=np.array(im.resize((W,H),Image.LANCZOS),np.float32)/255
    return a
best=[]
def score(p):
    a=render(*p); 
    t=a[:, :]; ys,xs=(t>0.3).nonzero()
    if len(xs)==0: return -1
    t=t[max(0,ys.min()-3):ys.max()+4, max(0,xs.min()-3):xs.max()+4].astype(np.float32)
    if t.shape[0]>crop.shape[0] or t.shape[1]>crop.shape[1]: return -1
    r=cv2.matchTemplate(crop,t,cv2.TM_CCOEFF_NORMED); return float(r.max())
import random
cur=(sg,400 if which=='sf' else 400,17,0.0)
def nb(p):
    s,w,o,t=p
    return [(s+ds,w+dw,o,t+dt) for ds in (-0.5,0,0.5) for dw in (-40,0,40) for dt in (-0.3,0,0.3)]
sc={}
res=[]
for o in ([17,24,32] if which=='sf' else [14,24,32]):
    p=(sg,400,o,0.0); b=score(p); step=(1.0,60,0.5)
    for it in range(14):
        improved=False
        for q in [(p[0]+a*step[0],p[1]+c*step[1],o,p[3]+d*step[2]) for a in (-1,0,1) for c in (-1,0,1) for d in (-1,0,1)]:
            if q[0]<5 or not 100<=q[1]<=900: continue
            s=score(q)
            if s>b+1e-4: b,p,improved=s,q,True
        if not improved:
            step=tuple(v/2 for v in step)
            if step[0]<0.06: break
    res.append((b,p))
for b,p in sorted(res,reverse=True): print(which,f'NCC {b:.3f} size {p[0]:.2f} wght {p[1]:.0f} opsz {p[2]} track {p[3]:.2f}')
