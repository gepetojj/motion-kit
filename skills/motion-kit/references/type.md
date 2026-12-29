# Type

## System

- **Two families at most**: one for titles and captions (a geometric or humanist sans with a display cut if available), one for the product
  UI (the product's own UI font). The user's brand fonts replace the reference's; Google Sans is study material and never ships.
- Confirm every font's licence for video before the build. An unconfirmed licence is a question in the Picks block.
- **Roles keep their sizes across the film** (ratio ~1.5 between neighbours). `useFormat().size` has them for each format, and `Headline` breaks and fits the lines. At 1920x1080: hook word ~140 px, chapter title 380–530 px,
  call to action ~156 px, headline line ~125 px, caption 45–65 px, UI text ≥ 40 px at the camera's resting scale, address ~82 px.
- Big sizes get negative tracking (−0.02 em); small UI text stays near 0. A display cut (optical size 100+) for chapter titles if the family
  has one.
- One weight per role. Hierarchy by size and brightness first, weight second.

## Moves (values in `motion.md`)

- **Words rise in** on the beat, arriving whole (the reference shows no clip edge at 318, 516–518; a masked reveal is an option, not the default). No per-letter animation unless the moment is a chapter title flying at the camera.
- **Sentence built on the beat**: the line re-centres as each word lands, with a decay settle.
- **Giant word**: a chapter or headline word larger than the frame, cut by the edges, rising from the floor out of a wash, then moving to
  reveal the rest of the line. Depth of field by screen band makes it feel physical.
- **Tracking stretch**: at the end of a headline, scale ~1.2× while tracking opens to ~+0.15 em over ~12 frames.
- **Echo**: dimmer copies stacked above a chapter title that converge into it (sharp in the reference, 484–497).
- **Title becomes label**: the chapter title shrinks into the UI's own label.
- **Dot separator**: a small coloured dot between two short phrases ("Describe it • Hear it").
- **Karaoke**: dim → lit per word in time.
- **Type around an object**: two lines with the product object between them.

## Rendering (closed traps)

- Light text on dark: `WebkitFontSmoothing: 'antialiased'`, then compare the ink (sum of brightness) with the reference: Inter needed
  ~−15 weight on top of it to match; some display faces match better without it. Measure, do not assume.
- Text over light is drawn additively (`mix-blend-mode: plus-lighter` in an isolated group) so the light shows through the letters.
- Gradient text: HTML with `mask-image`/`-webkit-mask-image` over a gradient element. SVG `<text>` filled with a gradient inside a
  transformed container renders wrong in video renders (right in stills).
- Position by baseline, not by box: with `lineHeight: 1` the baseline sits 0.86377 em below the box top for Inter and 0.840 em for Google
  Sans (read `hhea` ascender/descender for other fonts: ascender / (ascender + |descender|)).
- Measure advances with the real font (the kit does it with canvas `measureText` after `document.fonts.ready`), never by character count.
- Load fonts with `delayRender` until `document.fonts` has them; a frame rendered before the font loads is the wrong frame.
