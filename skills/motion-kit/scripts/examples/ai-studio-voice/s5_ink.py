# S5: ink extent (ink bbox) of a text in Google Sans / Inter, in em units, through harfbuzz (with variations).
import io, uharfbuzz as hb
from fontTools.ttLib import TTFont
D = 'work/marketing/motion/video/public/clone/'
_F = {}
def font(name, wght, opsz=None):
    k = (name, wght, opsz)
    if k not in _F:
        t = TTFont(D + name + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b)
        face = hb.Face(hb.Blob(b.getvalue())); f = hb.Font(face)
        f.set_variations({'wght': wght, 'opsz': opsz if opsz else (18 if 'google' in name else 14)}); _F[k] = (face, f)
    return _F[k]
def ink(text, name="google-sans", wght=400, track=0.0, opsz=None):
    """(x0, x1, yTop, yBot, advance) in em; x from the pen, y positive downwards from the baseline."""
    face, f = font(name, wght, opsz); u = face.upem
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(f, buf)
    x = 0; xs0, xs1, ys0, ys1 = 1e9, -1e9, 1e9, -1e9
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        e = f.get_glyph_extents(gi.codepoint)
        if e and e.width:
            gx = x + gp.x_offset + e.x_bearing; xs0 = min(xs0, gx); xs1 = max(xs1, gx + e.width)
            ys0 = min(ys0, -e.y_bearing); ys1 = max(ys1, -(e.y_bearing + e.height))
        x += gp.x_advance + track * u
    return xs0 / u, xs1 / u, ys0 / u, ys1 / u, x / u
