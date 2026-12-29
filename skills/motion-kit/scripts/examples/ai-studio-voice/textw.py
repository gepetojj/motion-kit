# Ink width (bbox of the glyphs) of a text in Google Sans, by size/weight/opsz, through HarfBuzz.
import sys, uharfbuzz as hb
from fontTools.ttLib import TTFont
FONT = 'work/marketing/motion/video/public/clone/google-sans.woff2'
import io
data = io.BytesIO(); _t = TTFont(FONT); _t.flavor = None; _t.save(data); blob = hb.Blob(data.getvalue()); face = hb.Face(blob)
def ink(text, size, wght=400, opsz=17, track=0.0):
    f = hb.Font(face); f.set_variations({'wght': wght, 'opsz': opsz}); upem = face.upem
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(f, b)
    x = 0; xmin, xmax, ymin, ymax = 1e9, -1e9, 1e9, -1e9
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        e = f.get_glyph_extents(info.codepoint)
        if e and e.width:
            xmin = min(xmin, x + pos.x_offset + e.x_bearing); xmax = max(xmax, x + pos.x_offset + e.x_bearing + e.width)
            ymax = max(ymax, e.y_bearing); ymin = min(ymin, e.y_bearing + e.height)
        x += pos.x_advance + track * upem
    k = size / upem
    return dict(ink_w=(xmax - xmin) * k, adv=x * k, left=xmin * k, top=ymax * k, bottom=ymin * k)
if __name__ == '__main__':
    t, w = sys.argv[1], float(sys.argv[2])
    for wg in (400, 450, 500):
        for op in (17, 18):
            r = ink(t, 100, wg, op); s = w / r['ink_w'] * 100
            r2 = ink(t, s, wg, op); print(f'wght {wg} opsz {op}: size {s:.2f}  cap/top {r2["top"]:.1f} desc {r2["bottom"]:.1f} adv {r2["adv"]:.1f}')
