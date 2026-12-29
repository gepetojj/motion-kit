# [S6] Exports the morph fit (full/s6/mfitN.json) for Remotion: 1570–1615; drops the second glow layer when it is
# negligible (max < 12): even dark it would take alpha in only=ui and the mesh would lose the area. Usage: mfitexport_s6.py full/s6/mfit10.json
import json, sys
import numpy as np
d = json.load(open(sys.argv[1])); out = {}
for k, v in d.items():
    if not 1570 <= int(k) <= 1615: continue
    v = dict(v)
    if 'glow2' in v and np.max(v['glow2']) < 12:
        for f in ('glow2', 'sig2', 'gw2'): v.pop(f, None)
    out[k] = v
json.dump(out, open('../video/src/clone/data/s6-mfit.json', 'w'), separators=(',', ':'))
print(len(out), 'frames;', sum('glow2' in v for v in out.values()), 'with 2 layers')
