# Study a reference

A study turns a film into a library entry: its beat map, its devices, and its numbers measured on the frames. The entry is what lets
an original film borrow the reference's quality without copying it. Measure; never eyeball a value you can measure. A study does not
clone (that is `clone.md`), but every number in it is measured the way the clone measured it.

The reference is private study material: its frames stay on this machine, never in a film, a repository or anything
published. Its fonts, UI and copy never ship.

## 0. Set up

- Workspace outside the skill and outside any public repository: `<project>/motion-study/<slug>/` (gitignored) when the project is a
  video project, else `~/motion-study/<slug>/`; it holds measurements and temporary images; the skill only receives the finished entry.
- Candidate fonts in `MOTION_FONTS` are for measuring only; the entry names each font and whether its licence allows video use, and
  for one that does not, the open font that matched it closest (by `fontmatch.py`) as the stand-in.
- Python: a venv with `<skill>/scripts/study/requirements.txt`. Every tool runs as `nice python <skill>/scripts/study/<tool>.py`.
- `export MOTION_REF=/path/to/reference.mp4`. For text fitting, `MOTION_FONTS=<folder>` with candidate fonts (the reference's fonts may
  be here; they are study-only).
- Long jobs: `bash <skill>/scripts/study/memwatch.sh <workspace>/memwatch.log &`, and stop it when done.
- Machine limits (`build.md` § Machine limits): at most 3 agents, 2 Python processes, frames read in sequence.

## 1. Survey

```bash
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,nb_frames -of csv=p=0 "$MOTION_REF"
nice python <skill>/scripts/study/cuts.py "$MOTION_REF" > cuts.txt
nice python <skill>/scripts/study/sheet.py "$MOTION_REF" sheet30.jpg --every 30 --cols 6
```

- `cuts.py` lists hard cuts, flashes, fades and one-frame designed changes; confirm each candidate on a strip of frames. Sections live
  between real cuts; a section usually holds several shots joined by continuity devices.
- Read `sheet30.jpg` whole, then a sheet every 4 frames per section (`--every 4`) to see motion. Watch the film at full speed too:
  rhythm only shows in motion.
- Classify every element **built** or **plate** (live footage; rendered 3D or a character): `plates.md`. Plates are extracted or cut, never drawn.
- Write the skeleton of `beats.md`: sections with frame ranges, and inside each the shots, what is on screen, and the device that carries
  each change (name it from `grammar.md`, or describe a new one).

## 2. Read each section

For each section, list every element (word, card, object, light, cursor) with: the frame it enters and how (rise, fade, scale, shape cut),
how it moves (camera or its own motion), the frame it leaves and how, and what carries the eye into the next shot. Mark what is the one
focus of each moment. Mark which values you need to measure. This list becomes the section's table in `beats.md`.

## 3. Measure

Each method below matched the reference in the ai-studio-voice clone. Worked versions are in `scripts/examples/ai-studio-voice/`.

**Camera.** If the whole interface moves together, it is a camera. Track a stable element (`reftrack.py base x0,y0,x1,y1 Ra Rb out.json`:
template from a base frame, local scale, subpixel peak; correlation < 0.8 is a bad frame) or chain the flow (`refcam.py`, `ecc.py`).
Model: screen = c(R) + k(R)·(P − c_base), which is `camCss([s, tx, ty])`. Validate by predicting a second element (error ~1 px). If
the plane tilts, it is a homography (`homog.py`, cursor masked out, then `homanchor.py` with tracked anchors; `residfix.py` corrects by
the residual against your render). Record moves as keyframes (frame, scale, centre) and their easing.

**World images.** Unwarp frames into the base frame's layout (`unwarp.py camera.json Ra Rb`, writes `$WDIR/<R>.png`) and measure text,
borders and opacity there, flat.

**Text.** Font and weight: `fontmatch.py` on a clean crop. Size, tracking and x: `textfit.py` (on the reference frame) or `wtextfit.py`
(on a world image). For lines whose tracking changes or whose edges are blurred, fit glyph by glyph (`glyphfit.py`: pen, size, tracking,
baseline by robust regression). Cap height from the row profile; line spacing measured. Record ink, not just size: light text on dark
renders heavier in Chrome; compare the summed brightness of a word with yours rendered with `antialiased` and adjust weight.

**Motion curves.** Track the element per frame (`reftrack.py`, `elemtrack.py`), then fit the curve: an exponential settle (offset =
A·e^(−k·t): fit k from log(offset)), a cubic Bézier (compare with `OUT`, `IO`), or keep the table if neither fits. Write the result as the
model with its constants (`59·e^(−0.113t)`), the distance, the duration to 90%, and the stagger between elements.

**Timing.** Check the cadence first, before reading `cuts.py`: on a held film (12 poses a second) it lists nearly every pose as a cut, so divide the file by its
cadence and look for cuts among the held frames. When the film has music with a pulse, find the tempo and lay the cuts on its grid (both Clerk
films cut on 120 BPM). A screen that turns out to be a tilted plane is measured by its pose (`plane.md`), not by per-element positions.
`rhythm.mjs --profile <video>` (`template/scripts`) prints the row to add to PROFILES, so films can be judged against this one. Then: `cuts.py` lines all with "neighbours 0.0" at intervals 3, 2, 3, 2 mean the picture is held (12 fps on a 30 fps file, changes on 5k and 5k+3); then every animated value is sampled on held time (`motion.md` § Held animation) and stretches that flip the rounding get an explicit change-frame list from frame differencing. Entry and exit frames to ±1 frame; the gap between beats; cut placement relative to motion (does the cut land on a word, at the
end of a move?). Typing: characters per frame from the ink tip or caret against HarfBuzz advances (method in
`examples/ai-studio-voice/typesched.py`), caret blink period.

**Colour.** Average several pixels (never one) of text, ground, borders, glows. Translucent elements: alpha estimated against the known
background. Note colour per chapter and what light tints.

**Blur and opacity.** Blur σ by fitting a blurred sharp version (`blurfit.py`, `shiftblur.py` for blur plus offset). Opacity by template
amplitude in high-pass images ((patch·template)/(template·template)). Depth of field: σ per screen band.

**Cursor.** `cursortrack.py` for an initial table, interpolate the good frames, then `curfit.py ... 32` (outline thickness 32, the kit
cursor's). Press: scale dip and its frames, and what the UI does on the same frame.

**Background light.** A smooth colour field is fitted, not painted: render your scene with only the UI (`MOTION_PROPS='{"only":"ui"}'`,
PNG with alpha), then `meshfit.py "$MOTION_REF" Ra Rb <ui_frames> 24 14 mesh.json` (48 27 for close-ups). Behind translucent UI use
`MESH_TRANSLUCENT=1`; where colour lingers under opaque UI, `MESH_ZERO=0.5 MESH_ZERO_FROM=<frame>`. Refit after every UI change. For a
library entry, record the field's colours, where it sits and its rise and fall in frames; light with structure (rays, dots, an orb) is an
object, modelled and fitted on its own.

**Transitions.** For every scene change: the frames it spans, what carries the eye (shape, colour, word, camera), the luma and blur
curve per frame (mean luma from `cuts.py`'s pass, blur by `shiftblur.py` on a few frames), the exit move of the outgoing shot and the
entry move of the incoming one, and where the cut sits against the motion and the beat. Name the device from `grammar.md`, or add it.

**Effects.** Model the effect with SVG/CSS filters at low resolution and fit its parameters by optimisation against the reference
(`examples/ai-studio-voice/giantfit.py`: blur per band, white and floor gain, additive glow). Record the model and the fitted values.

**Hero objects.** Geometry (counts, tilt, radii), colours by position, how they move and respond. Measure peaks and fit the geometry
(`examples/ai-studio-voice/s8_orbgeom.py`).

A reference with a different cursor, UI or 3D: adapt the closest example (`scripts/examples/*/INDEX.md`) and record the new constants
(e.g. the cursor outline thickness you fit with) in the entry; the ai-studio-voice constants are not defaults for other films.

Accuracy to aim for: positions within 2 px, sizes within 1%, timing ±1 frame, colours within 3/255. Mark any value measured worse and why.

## 4. Write the entry (Output)

`references/library/<slug>/`, the same shape as `ai-studio-voice/`:

| File | Content |
|-|-|
| `README.md` | what the film is; length, size, fps; **Good for** and **Not for**; the file table; the film's title and maker |
| `beats.md` | five parts, in this order. **Context**: what is sold, to whom, what is hard to show in that brief, how the form answers it, sources, what is unconfirmed. **Progression**: the acts, the question each one answers, shot lengths, sound level. **Beats**: sections with frame ranges, each a table of frame range → what happens → device. **Transitions**: one row for every cut: what leaves, what enters, what carries the eye across, speed on both sides, sound. **One film**: threads, colour per chapter, returning objects |
| `measurements.md` | the numbers by topic, in this order: ground and light, typography, word and line motion, camera, transitions and timing, UI, cursor, typing, hero objects, effects. Each value with its unit and the frames where it was measured |
| `frames.json` | `count`, `fps`, `every` (step of the contact sheet), `frames` (about one key frame per second of film, 40–100: every device's start, middle and end) and `changes` (`[a, b]` for every scene change, `[a, a]` for a cut) |
| `findings-raw.md` | optional: the raw study notebook |

The pictures come from that list, and are not part of the entry:

```bash
python <skill>/scripts/study/refimages.py <skill>/references/library/<slug> "$MOTION_REF"   # frames/, sheet.jpg, transitions-*.jpg
```

They belong to the film's owner: keep them on this machine, out of any repository.

Then `library/index.md`: a row in the entries table, and the device index (new devices as rows, the entry's frames in a new column).

## Done

A study is done when: every cut from the survey is confirmed, has its row in Transitions and in `changes`; Context and Progression are
written, so a reader knows why the film goes in this order and not only what its best moments are; every section has its table; every device in `beats.md` has key
frames; every value in `measurements.md` has a unit, its source frames and is within the accuracy above (or flagged); and a
**re-synthesis check** passed: rebuild 3–5 key moments (at least one transition, one title, one UI beat) with the kit and the measured
values, render them, and put them beside the reference (`pairsheet.py`, `strip.py`, `elemtrack.py` ≤ 2 px). If the rebuild needs a
number the entry does not have, the entry is not done. A device the kit cannot build becomes a kit component before the study closes.

## 5. Generalize

- A new continuity device or story move → `grammar.md`.
- A new render trap → `build.md` § Traps.
- A new way of measuring → this file; a new generic tool → `scripts/study/` and `tools.md`.
- A component worth reusing → the kit (`template/src/kit`), with its header naming the entry it came from.

## Several agents on one study

Split by section; each agent owns its sections and writes only its files. A shared notebook (`<workspace>/FINDINGS.md`) is read before
every phase and appended to (never rewritten) with one line per finding that helps the others: `- [section] topic: measured fact (where
the data or tool is)`. Fonts, recurring curves, UI colours and traps found by one agent save hours for the rest. Coordinate section
borders there. Keep to the machine limits; the laptop froze once with six agents and parallel fits.
