# Fits size/tracking/x0 from the ink edges of each letter (no spaces). [S4]
# Usage: inkfit_s4.py font wght opsz "text" "x0a,x1a;x0b,x1b;..."  (pairs measured in the reference, visible letters only)
import io, sys, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
D = 'work/marketing/motion/video/public/clone/'
font, wg, ops, txt = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
meas = [tuple(map(float, p.split(','))) for p in sys.argv[5].split(';')]
t = TTFont(D + font + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b)
face = hb.Face(hb.Blob(b.getvalue())); f = hb.Font(face); f.set_variations({'wght': wg, 'opsz': ops})
buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(f, buf)
x = 0; L = []; n = 0
for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
    ch = txt[gi.cluster]; e = f.get_glyph_extents(gi.codepoint)
    if ch != ' ': L.append((x + gp.x_offset + e.x_bearing, x + gp.x_offset + e.x_bearing + e.width, n))
    x += gp.x_advance; n += 1
upem = face.upem
assert len(L) == len(meas), (len(L), len(meas))
# model: edge = x0 + s*(u/upem) + tr*s*n  -> linear in (x0, s, s*tr)
Arows = []; y = []
for (a, b_, n), (ma, mb) in zip(L, meas):
    Arows.append([1, a / upem, n]); y.append(ma); Arows.append([1, b_ / upem, n]); y.append(mb)
Arows = np.array(Arows); y = np.array(y); sol, *_ = np.linalg.lstsq(Arows, y, rcond=None)
x0, s, st = sol; res = Arows @ sol - y
print('size %.2f track %.4f x0(pen) %.2f  rms %.2f  max %.2f' % (s, st / s, x0, np.sqrt((res ** 2).mean()), abs(res).max()))
print(' '.join('%.1f' % r for r in res))
