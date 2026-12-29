import re,json
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
s=open('/tmp/w/kahoot-big-C7zZfoZN.svg').read();d=re.search(r' d="([^"]+)"',s).group(1)
p=RecordingPen();parse_path(d,p);C=[];cur=None
for op,a in p.value:
  if op=='moveTo': cur=[a[0]];C.append(cur)
  elif op=='lineTo': cur.append(a[0])
  elif op=='curveTo':
    p0=cur[-1];b,c,e=a
    for i in range(1,11):
      t=i/10;u=1-t;cur.append(tuple(u**3*p0[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*e[k] for k in(0,1)))
bb=lambda c:(min(x for x,_ in c),min(y for _,y in c),max(x for x,_ in c),max(y for _,y in c))
for i,c in enumerate(C): print(i,len(c),[round(v,1) for v in bb(c)])
json.dump([[[round(x,2),round(y,2)] for x,y in c] for c in C],open('/tmp/w/logo.json','w'))
