# S8: draws a line of text (harfbuzz + PIL) and compares it with the reference (colour overlay). 
# Usage: s8_textov.py R "text" baseline x0 size wght track font out.png [opsz]
import io, sys, cv2, numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
D = 'work/marketing/motion/video/public/clone/'
S8 = 'work/scratch/s8'
def render(txt, bl, x0, size, wg, tr, FONT, OPS=18, W=1920, H=1080):
    t = TTFont(D + FONT + '.woff2'); t.flavor = None; b = io.BytesIO(); t.save(b); data = b.getvalue()
    face = hb.Face(hb.Blob(data)); hf = hb.Font(face)
    if 'fvar' in t: hf.set_variations({'wght': wg, 'opsz': OPS})
    p = ImageFont.truetype(io.BytesIO(data), size=int(round(size * 4)))
    try:
        ax = [a['name'] for a in p.get_variation_axes()]
        p.set_variation_by_axes([wg if b'eight' in (n if isinstance(n, bytes) else n.encode()) else OPS for n in ax])
    except Exception: pass
    buf = hb.Buffer(); buf.add_str(txt); buf.guess_segment_properties(); hb.shape(hf, buf); k = size / face.upem
    im = Image.new('L', (W * 4, H * 4), 0); dr = ImageDraw.Draw(im); x = x0
    for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
        dr.text(((x + gp.x_offset * k) * 4, bl * 4), txt[gi.cluster], font=p, fill=255, anchor='ls'); x += gp.x_advance * k + tr * size
    return cv2.resize(np.array(im, np.float32) / 255, (W, H), interpolation=cv2.INTER_AREA), x
if __name__ == '__main__':
    R, txt, bl, x0, size, wg, tr, FONT, out = int(sys.argv[1]), sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7]), sys.argv[8], sys.argv[9]
    OPS = float(sys.argv[10]) if len(sys.argv) > 10 else 18
    a, xe = render(txt, bl, x0, size, wg, tr, FONT, OPS)
    g = cv2.imread(f'{S8}/ref/{R}.png').astype(np.float32).mean(2) / 255
    y0, y1 = int(bl - size), int(bl + size * 0.35); x1 = int(xe + 20)
    o = np.dstack([a[y0:y1, int(x0) - 20:x1] * 255, g[y0:y1, int(x0) - 20:x1] * 255, g[y0:y1, int(x0) - 20:x1] * 255])
    cv2.imwrite(out, o.astype(np.uint8)); print('end x', xe)
