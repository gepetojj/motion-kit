# ai-studio-voice: measurements

Measured on the reference during the clone. Pixels are at 1920x1080, frames at 29.97 fps (multiply frame counts by 1.0 for 30 fps, by 2
for 60). Quote these numbers with `// lib ai-studio-voice: <topic>`. The raw notes, with every tool and edge case, are in
`findings-raw.md` (Portuguese).

## Ground and light

- Ground: rgb(1,1,1) to ~#04050a. A near-black frame is not exactly 0: the end card sits at ~1.5/255 with grain; the final frame is 0.
- Light is a soft field fitted as a B-spline surface (24x14 control points over the frame, 48x27 in close-ups). Horizon glow from below the
  bottom edge (hook), a corner glow, a glow at the right edge (options). It rises over ~10–20 frames at a turn and recedes over 30–60.
- On near-black, smooth backgrounds need no dither (dither cost 0.016 SSIM). On near-black flat areas with very gentle gradients, keep a
  ±0.5/255 dither or 1/255 steps show as contour edges.
- Light can tint the UI above it: the coloured floor light also tints a white card ((255,255,255) → (202,242,210)).
- Colour fields per chapter: blue hook; green (≈ #3dd34c to lime) voice; full rainbow for creation (2–3 moments only); green → yellow
  playback; blue clone; green close.

## Typography

- Kinetic titles: Google Sans 500–550, opsz 18; tracking −0.02 em on big sizes. Display moments use a display cut (Google Sans Flex, opsz
  144, wght ~445, ~520 bold). Product UI is Inter (opsz 14 for UI text, 24 for large typed text).
- Sizes in the film: hook word 139.8 px; sentence 53 px (−0.006 em); giant headline 740 px; headline line 125 px; chapter titles 384 px
  ("Describe it", Google Sans 525, −0.002) and 530 px ("own", −0.021); captions 45–65 px; UI buttons 51–53 px; UI labels 42–44 px;
  call to action 156 px; address 82 px (−0.021 em, grey 193).
- Ratio between neighbouring roles ~1.5. One family for titles, one for UI.
- Light-on-dark text in Chrome renders 20–25% heavier than the reference: `WebkitFontSmoothing: 'antialiased'` fixes it for Inter; Inter
  still needs about −15 weight (485 for 500, 382 for 400) to match ink at 85–103 px. Google Sans at ~65 px matched best without
  `antialiased`. Always check ink against the reference.
- Baselines: Inter's baseline sits 0.86377 em below the top of a `lineHeight: 1` box; Google Sans 0.840 em.
- Long caption lines are not perfectly straight: the ends sit 2–5 px lower and further out (a slight arc).

## Word and line motion

- Word rise (titles, labels): each word starts ~59 px below and rises with exponential decay `59·e^(−0.113·t)` px (t in frames), revealed
  whole (frames 318 and 516–518 at full resolution show no clip edge), no opacity. Short version: 24.5 → 0 px in ~16 frames.
- Caption block rise: ~70 px → 0 with decay over ~58 frames (2368–2426), focus blur 5–6 → 0 and opacity 0 → 1 over ~43 frames.
- Caption rise (short): ~100 px with decay over ~33 frames, blur 5 → 0.6.
- Sentence that grows word by word: each new word appears in one frame, on the beat (gaps 5–8 frames); the whole line re-centres with a
  jump and an exponential settle (e.g. x 873 → 854 → 849 → 844 → 841 → 839).
- Karaoke: unread words are white at ~25% (or grey ~46 on black), read words white at ~83% (or ~232). Each word lights alone over 6–20
  frames, sometimes with a plateau; it is not a continuous wipe. Lines rise in as a block.
- Exit: the lower lines blur first (vertical), the block drops and fades into the next light event.
- Kinetic type slides in **sharp**: a sweep of motion blur strength found 0 best for every word but the fade-in of the first ("you",
  0.6× its focus blur). Never derive motion blur from speed.
- Tracking stretch on a headline: scale 1.02 → 1.21 while tracking −0.015 → +0.155 em over 12 frames.
- Address settle: enters at 1.41× and decays to 1.0 over ~80 frames (1.13 at +7, 1.05 at +25), centre drifting 4.5 px, no fade.

## Camera

- Most shots drift: a slow continuous push (scale 1.00 → ~1.06 over the shot).
- Push-in on the action: on a click the camera pushes into the target until it fills the frame (S3 620–651: the pill goes from ~25% of
  the width to wider than the frame in ~25 frames, blur ramping 0 → 10 px and back).
- The camera is a world-to-screen map per frame: `screen = c(R) + k(R)·(P − c_base)`, or a homography when the plane tilts. One camera
  explains a whole UI to ~1 px; elements that move on their own are layered on top in the same world.
- Zoom through: the camera passes through an object (the button at 282–290, the counter of the "o" at 1420–1424); each letter of a flying
  word can have its own plane and blur.
- Page scrolls are vertical, scale 1.0, accelerating at the exit with isotropic blur 0.3 → 8.7 px, no shutter blur.
- Panels on a tilted 3D plane enter and leave with focus blur (not motion blur).

## Transitions and timing

- Hard cuts only where the frame is near-black or a flash (7 in 92 s).
- Colour wash: ~15–20 frames from the scene to a near-white field, the next scene coming out of the blur (blur 40 → 0 in ~9 frames).
- White flash: 3 frames (309–311), then out of focus into the next scene.
- Stack and slide: a new card rises from the bottom in ~28 frames while the previous one rises out and darkens.
- Title becomes label: the chapter title shrinks over ~25 frames into a UI label while the UI fades in under it (4 frames).
- Cascade: UI buttons enter 5 frames apart, each rising ~120 px with decay and fading in over ~15 frames (opacity rises ~1.6× faster than
  the motion, and blur 3·(1 − progress) px).
- Defocus out: all layers defocus over ~6 frames before a cut, each region with its own blur and gain.
- Shots average 3.5 s; a demo opens with a big chapter phrase and closes with the result playing.

## UI (redrawn, not screenshots)

- Dark card: background rgb(1,1,1) to rgb(30,30,30), border 2 px rgb(30,30,30) (hover rgb(76,76,76) with background rgb(31,31,31)), radius
  22 px; modal radius 50 px. Secondary text #7e7e7e, card title #cfcfcf.
- Text box: no fill, border 3.5 px white at 16%, radius 26.
- Pills: thin white translucent border (3 px at 26%), Inter 500 text; hover fills to light grey (rgba(232,232,229)) with dark text.
- Option cards: rgb(30) fill, 6.5 px rgb(41) border, superelliptic corner (r ≈ 101, n ≈ 2.41).
- White result cards: radius 37.5 and 47 px; a blue translucent layer over white for the replicated card; content slides in 21–42 px.
- Glass pill ("Use voice"): frosted, corner radius 113 px (not a full pill).
- Selected list item: white and sharp; neighbours with background at ~20% and text at 70–90%.
- Icons: dotted rings (centre dot r 6.6; 18 dots on r 39.3; 27 dots on r 62.3).

## Cursor

- A character: white core (#fefefe) with a 32-unit blue outline (#3e81f8), rounded joins. Scale ~0.52–0.6 in a normal shot.
- Moves on a smooth glide, rests on the target, the target answers. On a click it dips 10–15% in scale and returns (1.24 → 0.89 → 1.24 over
  12 frames in a close-up).
- Leaves by fading over ~4 frames before the next event.
- A cursor in the wrong pose shows as a blue halo when a background is fitted around it: measure it, never place it by eye.

## Typing

- ~1 character per frame with irregular pauses (1.33 per frame in a later scene).
- Caret: 4 x 58 px white at 51 px type, blinking with a 15-frame period (on ~7, off ~8), placed ~2.5–5 px after the last advance.
- A ghost placeholder (alpha ~0.045–0.1, ~8% larger) is erased just ahead of the typed text.
- The action button "lights" (hover state) shortly after typing ends.

## Hero objects

- Dot orb: a sphere of dots with no surface, two opposite caps cut away, leaving a tilted band. 44 meridians × 36 rings (poles left out,
  ~28° margin), axis tilted ~41°, radius ~147–226 px. Dots grow and brighten toward the viewer: half-height radius ~2.3 px at the back, ~5
  px from z ≈ −0.1 to the front (saturating), brightness +105 → +210 over the ground. While "talking" the caps turn, their edge ripples
  (harmonics 1–4) and edge dots grow; the radius pulses 145–155. Colour green on top → yellow below. Edge dots stretch radially. The best
  measured model still merges dots near the top into bars; keep dots separated there.
- Waveform: rounded bars (pills), green → yellow left to right, heights following the voice, silent bars shrinking to dots, depth of field
  growing with distance from the focus point, a soft additive glow.
- Button born from the waveform: a circle with an affine colour gradient; the "+" only adds colour (no alpha of its own), spins −45° → 0
  over ~10 frames with its own, smaller blur.

## Effects

- Depth of field on wide text: blur per screen band (σ 0 at the focus, ~1.5 at +60 px, 3 at +120, 5.4 at +180, 10 at +260, 20 at +340).
  Render as N copies of the layer, each blurred and masked to its band, summed with `plus-lighter` inside an isolated group.
- Text over light is additive (`mix-blend-mode: plus-lighter`): the floor colour shows through the letters.
- Light that fills an object: colour is a function of intensity only (blue saturates first, then white).
- Neon morph: interior a smooth colour surface, rim ~3.8 px with colour by position around the perimeter (a conic gradient), glow as two
  blurred rings (near σ 4–14, far σ 20–56) added on top. CSS clips colour at 255, so a glow ring must be wider than its blur (width 1.6σ).
- Light sweep on success: a band ~80 px wide at ~126°, across the panel in ~5 frames, clipped to the panel.
- Animated gradient (button becoming a bar): a smooth rainbow field with sharp borders and text drawn on top.
- Focus blur is CSS `filter: blur()` or SVG `feGaussianBlur` with `colorInterpolationFilters="sRGB"` (linearRGB crushes near-black).
- Directional shutter blur is rare here; when needed, a running average of N shifted copies (opacity 1/(i+1)), never 1/N with plus-lighter.
