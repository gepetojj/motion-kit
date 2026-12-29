# Effects

Each effect here was measured in a reference and rebuilt until it matched. Use the kit component; read the section before tuning one.

## Blur

| Kind | What it is | How |
|-|-|-|
| Focus blur | the whole layer out of focus (entering, leaving, depth) | CSS `filter: blur(σpx)`, or SVG `feGaussianBlur` with `colorInterpolationFilters="sRGB"` (the default linearRGB turns near-black into 0 and blacks crush) |
| Depth of field by band | sharp at the focus, blurrier with distance (a list, a giant word, the right edge of a row of cards) | `DofLayer`: N copies of the layer, each blurred and masked to its band, summed with `plus-lighter` inside an `isolation: isolate` group (mask outer, blur inner; without the isolation the parent mask stops applying; without plus-lighter the seams darken) |
| Shutter blur | directional streak of a fast move | rare in this style; `MotionBlur`: a running average of N shifted copies (copy i at opacity 1/(i+1), normal compositing). Never opacity 1/N with plus-lighter: each copy rounds in 8 bits and blacks lift |
| Text inside a blurred object | the reference keeps it sharper than the object's edges | a separate layer with its own, smaller blur |

Never derive a blur from speed. Kinetic type in the reference slides in sharp; a speed-based blur smeared words that were crisp.
Check blur on the **encoded video**, not only on stills: an effect that helped in a PNG can hurt after encoding.

## Light effects

- **Glow** (`Glow`): an off-frame elliptical light, `exp(−d^p)` falloff with p ≈ 2–3, colour and intensity by keyframes.
- **Field** (`Field`): a smooth full-frame gradient from 3–6 moving colour points, rendered at low resolution on a canvas and scaled up
  (smooth by construction, like the fitted mesh). Dither ±0.5/255 only where the gradient is very gentle; none on strong gradients.
- **Wash** (`Wash`): progress p 0 → 1 → 0 over ~20 frames: the scene's blur grows (0 → 40 px) while a field of the chapter colour rises to
  near-white over it; the next scene comes out of the blur.
- **Flash** (`Flash`): 2–3 frames of near-white, the next scene starting at blur ~40 px and focusing in ~9 frames.
- **Light sweep** (`LightSweep`): a soft band crossing an object at an angle, clipped to the object.
- **Glow ring** around an object: a ring of colour blurred and added on top (`plus-lighter`). CSS clips colour at 255: draw the ring at
  least 1.6σ wide, or a bright glow comes out grey.

## Hero objects

- **Dot orb** (`DotOrb`): a sphere of dots with no surface; two opposite caps cut away leave a tilted band; 44 meridians × 36 rings, axis
  tilted ~41°; dot radius and brightness grow toward the viewer (saturating near the front); green on top → yellow below; "talking" turns
  the caps, ripples their edge (harmonics 1–4), grows the edge dots and pulses the radius ±3%. Keep the dots near the top separate (the
  clone's one visible flaw was dots merging into bars there). Drawn on a canvas with `lighter` compositing and a 1.5 px blur.
- **Waveform** (`Waveform`): rounded bars spaced evenly, gradient across the row, heights from an envelope (real audio if there is any,
  else a seeded speech-like envelope), silent bars shrinking to dots, depth of field growing away from the focus, a soft additive glow.
- **Neon morph** (`NeonMorph`): a control → a bar with a dark interior, a rainbow rim (conic gradient by perimeter position), a near and a
  far glow ring, a white sweep → a result card. The interior sits 1.5 px inside the rim (two antialiased edges summed make a bright line).

## Text effects

- **Additive text** over light (`plus-lighter`).
- **Gradient reveal** of a label: a wide linear gradient mask (150–400 px soft edge) moving across, not a hard 40 px wipe.
- **Echo** for chapter titles: 2–3 dimmer copies above, converging (sharp in the reference; blur is optional).

## Isolation rules

- `plus-lighter` and masks belong inside an element with `isolation: isolate`.
- Filters apply before masks in CSS: put the mask on the outer element and the blur on the inner one, so content is blurred first and the band edge stays a clean mask (blur outside the mask would blur the band edges).
- A canvas layer must render in every mode the composition supports (a mode that skips `getContext` makes the render fail silently and
  leaves the old file in place: check the file's time).
