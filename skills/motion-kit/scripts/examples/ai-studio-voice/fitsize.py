# Size and tracking of Inter (opsz 14) from the measured ink bbox (width, height). Usage: fitsize.py "text" width height [weight]
import sys, io, uharfbuzz as hb
from fontTools.ttLib import TTFont
t = TTFont('work/marketing/motion/video/public/clone/inter.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b)
face = hb.Face(hb.Blob(b.getvalue()))
def ink(text, size, wght, track):
    f = hb.Font(face); f.set_variations({'wght': wght, 'opsz': 14}); up = face.upem
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf)
    x = 0; x0, x1, y0, y1 = 1e9, -1e9, 1e9, -1e9; n = len(buf.glyph_infos)
    for i, (gi, gp) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        e = f.get_glyph_extents(gi.codepoint)
        if e and e.width:
            x0 = min(x0, x + e.x_bearing); x1 = max(x1, x + e.x_bearing + e.width); y1 = max(y1, e.y_bearing); y0 = min(y0, e.y_bearing + e.height)
        x += gp.x_advance + (track * up if i < n - 1 else 0)
    k = size / up; return (x1 - x0) * k, (y1 - y0) * k, y1 * k
text, W, H = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); wghts = [float(sys.argv[4])] if len(sys.argv) > 4 else [400, 450, 500]
for wg in wghts:
    w1, h1, top = ink(text, 100, wg, 0); size = H / h1 * 100
    # tracking (em) that closes the width
    lo, hi = -0.2, 0.2
    for _ in range(50):
        mid = (lo + hi) / 2; w, _, _ = ink(text, size, wg, mid)
        lo, hi = (mid, hi) if w < W else (lo, mid)
    print(f'wght {wg}: size {size:.2f}px tracking {mid*1000:.1f}/1000 em ({mid*size:.2f}px)  ascent-top {ink(text,size,wg,mid)[2]:.1f}')
