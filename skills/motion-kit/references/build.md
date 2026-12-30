# Build

## Project

Footage and 3D renders are plates, not built: see `plates.md`.

`<skill>/template` is a Remotion 4 project (React 19, TypeScript, Node ≥ 22.6). Copy it into the user's project (default `video/`), run
`npm install`, then `npm run stills demo` to prove the setup before writing anything. A new film lives in `src/<id>/`:

```
src/<id>/
  timing.ts      FPS, beats as frames, STILLS (frames to review), CUTS (planned hard cuts), STEPS (designed one-frame changes:
                 jumps only lists those it would otherwise flag), TRANSITIONS ([from, to] frames of washes and morphs), LIKE (the
                 reference whose rhythm the energy check uses), THUMBNAIL (master still), HOLD_END (frames of the settled end card
                 the energy check may skip; default 1 s)
  film.tsx       the composition: scenes in <Sequence>s, each scene a component
  scenes/*.tsx   one file per scene
  theme.ts       the film's colours and fonts (brand), with sources
```

Register it in `src/Root.tsx` (`fps: 30`, the size the brief asks for). Every film there is wrapped with `withProbe`, which `npm run check` needs. Start `film.tsx` with
`<ThemeProvider theme={makeTheme({ground, ink, accent})}>` and each scene with `<Ground/>`; without them the kit draws the measured dark film.

## The kit (`src/kit/`)

Every component is a pure function of the frame (it reads `useCurrentFrame()` or takes `f`). Read a component's header comment before
using it; each one names the reference values it defaults to.

| Module | Exports |
|-|-|
| `core.ts` | `key`, `keys`, `at`, `Table`, `bez`, `OUT`, `IO`, `EASE`, `LIN`, `lerp`, `clamp`, `decay`, `rise`, `whole`, `camCss`, `homCss`, `frameOn`, `rand`, `wobble` |
| `theme.tsx` | `makeTheme({ground, ink, accent}, roles?)`, `ThemeProvider`, `useTheme`, `Ground`, `DARK`, `mix`, `ratio` |
| `layout.tsx` | `useFormat()` → `w, h, kind, safe, cx, cy, col, size` (type sizes by role), `formatOf(w, h)` |
| `headline.tsx` | `Headline` (a sentence that breaks, fits and lands on the beat; *accent* words) |
| `morph.tsx` | `ShapeMorph` (a control becomes a card, on any ground) |
| `lens.tsx` | `Lens` (a three.js scene photographed with real depth of field, soft shadows and motion blur; `stage3d.md`) |
| `panel.ts` | `card`, `slab`, `face` (interface drawn on a slab), `pool`, `counter`, `pointer`, `pen` (screens as lit objects; `interface.md`) |
| `drawn.tsx` | `cam`, `tour` (one flight through many places), `viewOf`, `focusBlur`, `lift`, `LightField`, `Grain`, `Through` (the next scene grows out of a shape of this one) (what a drawn film needs to look finished; `drawn.md`) |
| `insert.tsx` | `Insert`, `daylight`, `plastic`, `thick`: one short 3D shot inside a drawn film (`drawn.md` § One shot in 3D) |
| `stand.ts` | `stand` (words at a place of the picture inside a 3D scene) |
| `scenetext.ts` | `focusOn` (the shot, focused on the words), `readScene` (what `npm run check` reads in a 3D scene) |
| `solid.ts` | `slab` (a flat body from an outline; not the `slab` of `panel.ts`), `ribbon`, `field`, `setField`, `heights` (a physical product; `product.md`) |
| `match.ts` | `matchedCut(f, cut, fps, v)`, `matchOut`, `matchIn` (both shots move the same way, top speed at the cut) |
| `plane.tsx` | `Plane`, `Lifted`, `Extruded`, `mixPose`, `projectPose` (a screen filmed as a tilted object; `plane.md`) |
| `fonts.tsx` | `useFonts(faces)`, `INTER_FACE`, `INTER`, `inter(size, wght, track, opsz)`, `baselineOffset`, `measure` |
| `type.tsx` | `KineticLine`, `Karaoke`, `TypeOn`, `Echo`, `DofLayer`, `Ink` (gradient fill via mask), `Mask`, `stretch`, `useWidths`, `typeTimes`, `TYPE_RHYTHM` |
| `light.tsx` | `Glow` (+ `GLOW` presets), `Field`, `Wash`, `Flash`, `transitionAt`, `LightSweep`, `GlowRing`, `RAMP_BLUE`, `RAMP_GREEN`, `pulse`, `kfColor` |
| `blur.tsx` | `Blur` (sRGB SVG or CSS), `MotionBlur`, `Additive` (isolated plus-lighter group) |
| `camera.tsx` | `Camera` (keyframes `[frame, s, x, y, ease?]`, x/y = world point at screen centre, log-space scale, drift 1→1.06, optional homography), `camAt` |
| `ui.tsx` | `Cursor`, `cursorAt(f, stops, clicks)`, `hoverAt`, `pressAt`, `Card` (card, modal, textbox, option, result), `Pill` (+ glass), `pillWidth`, `cascade`, `stackSlide`, `settle` |
| `hero.tsx` | `DotOrb`, `Waveform`, `speechEnvelope`, `NeonMorph`, `NEON_RAINBOW` |
| `mesh.tsx` | `Mesh` (player for `meshfit.py` fields; matching a reference exactly) |
| `plate.tsx` | `Plate` (footage played frame-locked, optional transform and grade, overlays as children; `plates.md`), `plateFilter` |

Props and defaults are in each component's header comment; read it before use. Measured departures from first assumptions, kept in
the defaults: words rise in whole (no clip mask) by default; echo copies are sharp; a line re-centres with a 45% jump then e^(−0.5t);
the transition light uses `lighten` over strong fields (plus-lighter clipped to cyan-white).

`<skill>/evals/films/` holds the source of twelve films with their own ideas (`evals/briefs.md` says what each is and how it scored). Read the one nearest to yours before writing: `leafmark` (drawn, light ground, runs as it is), `kahoot` and `wise` (drawn, coloured ground; to read, their logos and fonts are not here), `pix` (interface), `domino`, `cume`, `compasso`, `havaianas` (stage).
`src/demo/` is a 20 s film built only from the kit in the look of ai-studio-voice (arc, wash, title becoming a label, typing, cursor press, neon morph to a white
card, flash, talking orb with karaoke, call to action, address): run it and read it for how the parts fit; do not copy its look or its order. Scenes take the absolute frame
(no `<Sequence>`) so `Wash`/`Flash` can hold two scenes at once. Notes: `NeonMorph` needs `cardFill="#fefefe"` for a white result
card; `settle()` returns an offset (for a scale, key the lib points, e.g. address 1.41 → 1.13 → 1.05 → 1.0); `KineticLine`'s own
stretch replaces any `style.transform`, so wrap it to transform it; set the camera scale from the reference frame you are matching
(the demo's UI is 1.15, from ref 575), not by guess.

## Writing a scene

1. Draw the scene's world once (the layout at one chosen frame), in world coordinates.
2. Wrap it in `<Camera>` with keyframes from `timing.ts`.
3. Animate elements with the kit and keyframe tables. Every number carries its source comment (Floor 2).
4. Keep layers in this order, bottom to top: ground and `Field`/`Glow` → objects → UI → type → cursor → transitions (`Wash`, `Flash`).
5. A scene that will be re-rendered for measurement accepts `getInputProps().only` (`'ui'`: transparent ground, no light) so background
   tools can mask it.

## Commands

```bash
npm run stills <id>          # the frames in STILLS -> out/<id>/stills/
npm run review <id>          # every frame at scale 1 + contact sheet -> out/<id>/review.mp4, contact.png
npm run check <id>           # can it be read: contrast, cut by the frame, reading time, safe area (every format); -- --frames 760-830 for a part
npm run stray <id>           # single broken frames in a finished video (the finish, review and master already look for them; a draft does not)
npm run jumps <id>           # unplanned one-frame jumps (CUTS, STEPS and TRANSITIONS are allowed)
npm run energy <id>          # rhythm against LIKE (or --like <entry>)
npm run x <id>               # 1080 px downscale of the master for posting, in the film's own shape
npm test                     # the kit's and the checks' own tests
npm run master <id>          # scale 2, CRF 10, BT.709, silent -> out/<id>/master.mp4
python3 scripts/mix.py takes audio/*.mp3   # measures sounds made elsewhere; the mix is a short script per film (sound.md)
npm run sound <id> -- a.wav  # joins a track made elsewhere to the finished film (sound.md)
npm run typecheck
```

Iterate on stills of a few frames; render the video only to review motion.

**A 60 fps delivery** is the same film with a second id: `{...FILM, id: '<id>60', fps: 60, durationInFrames: DURATION * 2}`, a component that reads its beats at `useCurrentFrame() * (30 / fps)`, and `src/<id>60/timing.ts` that imports `../<id>/timing.ts` and doubles every frame. Every command takes that id; the look sheet and the gate are those of the first.

**Long commands go to the background.** With no graphics card a 21 s drawn film takes about 2.5 min for `review` and 11 min for `master`, a 3D finish half an hour or more: longer than many agents let one command run. Start them in the background, read the log, and wait for the "wrote …" line. `check`, `jumps`, `stray` and
`review` of one film run one after the other ("A farm is already running" means the last one has not finished).

**A new machine**: `python3 -c "import numpy, scipy, PIL, cv2"` before the first Python tool (`ink.py`, `trace.py`, `mix.py`, `scripts/study`); if it fails, `pip install -r <skill>/scripts/study/requirements.txt` in a virtual environment.

## Traps (each one cost a measurable error in the clone)

- **linearRGB blur.** SVG `feGaussianBlur` blurs in linearRGB by default; near-black goes to 0. Always `colorInterpolationFilters="sRGB"`.
- **Gradient SVG text under a transform** renders right in stills and wrong in video (Chrome reuses a layer from another frame). Use HTML
  text with `mask-image`.
- **Font smoothing.** Light text on dark renders 20–25% heavy without `WebkitFontSmoothing: 'antialiased'`; measure ink when matching.
- **Isolation.** `plus-lighter` and masks need an `isolation: isolate` parent; filters apply before masks.
- **Colour clipping.** CSS clips at 255: wide glow rings, not bright thin ones.
- **8-bit averaging.** Averaging copies with opacity 1/N and `plus-lighter` loses a level per copy; use the running average.
- **Silent failed renders.** A canvas that throws makes the render fail with the old `out/` file left in place. Check the file's time after
  every render.
- **SVG text in a multi-frame render.** An SVG-text subtree mounted far off-screen and moved in later renders blank or ghosted in video (stills
  are fine); a header whose string child changes can lose a neighbour's text. Mount at the first visible frame, give the parent `key={value}`,
  and diff a video frame against a still of the same frame (mean abs diff < 1). (`plates.md` § 6)
- **Stills are not video.** Confirm blur, gradients and text in frames of the encoded `.mp4`, read in sequence.
- **Fonts before frames.** `delayRender` until `document.fonts` has every face.
- **Dither.** On strong gradients, no dither; on near-black with very gentle gradients, ±0.5/255, or 1/255 contour lines appear.

- **A blur or shadow that runs past the edge of an SVG** (`overflow: visible` with a `filter`) may land in the wrong place on some frames. Give that SVG the size of the picture and `overflow: hidden`, then `npm run stray`.
- **Group opacity over several `overflow: visible` SVGs** (`Marker`, `Pen`) can paint one of them somewhere else for many frames in a row. No check sees it, `stray` neither, because every new drawing has the same fault. Fade each stroke by its own colour towards the ground, not the group by `opacity`.
- **What makes a drawn film slow**: `filter: drop-shadow` on large things (use `box-shadow`, or a second shape), and whole sheets drawn outside the picture (return `null` when the camera does not see them). One film went from 0.8 to 0.25 s a frame.

## Machine limits

The machine froze once with six agents and parallel fits. Keep to: at most 3 agents; 1 render at a time (the template's render script
queues in the system temp folder), 3 browser tabs; Python under `nice`, at most 2 processes, frames read in sequence, never a whole video in memory
(~1.5 GB per process at most); no background process left running. On long jobs run `scripts/study/memwatch.sh` in the background.

## Sound

Films are silent. When the user wants sound it is made outside the skill, mixed with `scripts/mix.py` and joined with `npm run sound`: `sound.md`.
