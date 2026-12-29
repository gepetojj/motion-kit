# Plates and 3D

Some things in a launch film are not UI and cannot be built from CSS, SVG and type at the bar: live footage, and rendered 3D or
characters. Method learned on the fourth clone (`library/dot-assistant`): two footage shots and a fuzzy 3D mascot beside a built phone,
call card and web app. The rule that came out of it: **never paint or fake what is footage or a render; build around it.**

## 1. Classify every element

Before building anything, list every element of the film and mark it:

| Class | What | How it is made |
|-|-|-|
| **Built** | UI, type, shapes, icons, glass cards, light, simple avatars | rebuilt and measured as usual (`build.md`, `ui.md`) |
| **Plate** | live footage; a rendered 3D object or character; a logo that morphs in 3D | supplied or extracted pixels, played, never drawn |

A plate is judged and handled differently from built things. Decide the class in the survey (`study.md` § 1) and write it into the
section's table in `beats.md`.

## 2. Cloning: plates are the reference's own pixels

**Footage.** Cut the shot with ffmpeg so clip frame 0 is the section's R0 and the frame rate is the film's:

```bash
ffmpeg -y -i "$MOTION_REF" -vf "select='between(n,110,198)',setpts=N/FRAME_RATE/TB" -an -r 30 -c:v libx264 -crf 12 -pix_fmt yuv420p public/plates/s2.mp4
```

Play it with the kit's `Plate` (`template/src/kit/plate.tsx`): `<Plate src="plates/s2.mp4" frame={f}>` full frame, frame-locked (composition
frame f shows clip frame f; no resampling), optional `transform` (push-in, reframe) and `grade`. Overlays go in `children`, above it.
Anything baked into the footage (a notification card, a caption) is **rebuilt on top, exactly over the baked one**, so a difference shows;
measure its glass (blur, tint, alpha, radius, shadow), type, and entry and exit curves as for any UI.

**Rendered 3D or character.** Key it out of its flat ground as an alpha sprite and drive only its motion:

- Flat ground (one colour, text may cross it): `scripts/study/extract_mascot.py R0 R1 outdir prefix [dmin] [box]` with `GROUND=r,g,b`.
  The key `d = (R−B) − k·R` (k from the ground) is linear in the character's weight against the ground and against black text, so
  `alpha = d / d_interior` keeps soft fur edges and survives text overlap. `DARKEDGE=1` when black features poke out of the silhouette
  (profile views), never where black text touches the body. Check by compositing over the ground (max error 11/255, mean 0.16 here).
- Non-flat ground (gradient window, UI glyphs behind): `extract_mascot2.py R0 R1 outdir prefix seed_x,seed_y` (ground from a Telea inpaint
  of the crop with the body dilated out, k per pixel from that ground).
- Output is RGBA crops per reference frame plus `boxes.json` (crop position). Position and scale are driven from the boxes (they are the
  measured motion); the face and squash baked into the sprite stay as rendered. A sprite that only translates or scales needs one still,
  not a sequence; a character that turns needs the sequence. Keep crops small (disk).
- Small versions inside UI (an avatar) are drawn. A morphing 3D logo is a plate too: crop frames to a PNG sequence, alpha from the ground.

**Judge a plate section on the overlay's box, not the frame.** Whole-frame SSIM is meaningless where most pixels are the reference's own
(the plate alone scored 0.995 on the card box, the ceiling set by re-encoding). Crop to the overlay (`cmp.py` on the box) and report both:
plate alone vs reference, and with the overlay. Here the card box reached 0.954 and 0.956; the gap was the font (below).

**Record per plate, for the library entry**, what an original film needs to supply: resolution and length in frames, framing (static
handheld, which part of the frame is clear), camera move by the section (here none: the footage moves itself), grade relative to the UI
(footage keeps its own colour, UI keeps its flat colours, no grade laid over it), how it enters and leaves (cut, mask, scale; here hard
cuts, the card climbing off), and the safe area for overlays (the centre 1100x300 here).

## 3. Original films: the user supplies the plates

Footage and 3D renders are not invented and not generated in the background. In the Picks block mark each plate under **Material → absent
until supplied**, and ask the user for it (one message, with the shot spec below). Never ship a stand-in that looks real.

**Shot spec**, one per plate, taken from the chosen reference entry's record:

- length in frames (at the film's fps) and the section it fills; resolution (at least the film's; 4K if a push-in is planned)
- framing and what is in it; camera move (none, or the exact move) and its direction
- grade relative to the UI: warm or cool, contrast, how the UI colours sit against it
- safe area: the box that must stay clear for overlays (card, captions), in pixels at 1920x1080
- how it enters and leaves, and the beat it must land on

Before asking for a plate, see whether the kit can make the thing for real: a 3D stage (`stage3d.md`) for objects, a shader or canvas for surfaces. A flat
drawing is never the stand-in for a missing plate: change the concept instead.

Until the plate arrives, render a **labelled slate** in its place: a flat neutral frame at the plate's length and size with the shot spec
written on it (id, length, framing, safe-area rectangle drawn as an outline). It is plainly a placeholder, keeps timing and overlays
reviewable, and swaps for `<Plate>` with no other change. The review lists every slate still in the film as not done.

## 4. 3D in Blender through the Blender MCP

When the user wants a character or object that is not in any footage, build it in Blender (`mcp__Blender__*`, `execute_blender_code`)
and hand off RGBA frames. Four passes on the fuzzy mascot showed:

- **Works:** smooth shapes (scalloped sphere, ring, handle), a soft key light, a measured face layout, and any motion (turn, squash,
  bounce) with exact alpha. Silhouette, eyes, monocle and gradient matched.
- **Realistic strand fur scored worse and looks wrong for a stylised reference.** Box SSIM went 0.785 (no hair) → 0.52–0.64 with 190k
  strands: the grain does not line up, shadows go brown and speculars read "real". Match the **style** of the reference, not reality: the
  reference is an illustration that happens to be rendered, its colour is designed, not lit.
- **What worked best** (0.812): decide the colour first, let light add only a little (85% emission of the measured colour, 15% diffuse, no
  specular), fur only at the silhouette (strands removed where the normal faces the camera), short, in the same colour.
- **Colour from a measured gradient grid.** Sample the reference's character pixels on a coarse grid (masked, eroded, filled outward by
  blur) and build the body colour from that grid (a ramp along the object's axes). **Never project the reference image onto the model**:
  it holds only from the front (the projection stretches past about 30° of turn) and it copies the asset instead of rebuilding it.
- **Judge 3D by per-region colour and by eye.** Report ΔRGB per region (top, mid, bottom, left and right edge) and look at a side-by-side;
  within about 5/255 everywhere is the target. SSIM is secondary: it punishes any texture grain.
- **Cost on an M4:** Cycles (Metal GPU, 32 samples + denoise) about 6–10 s per frame at 540 px (3 s with the simple fur); EEVEE about
  0.8 s. A hair system must be its own Curves object (the same Geometry Nodes tree on the mesh renders nothing).
- **Hand-off:** an RGBA PNG sequence in `public/` played with `<Img src={staticFile(...)}>` per frame (or an alpha WebM), at the film's fps.

**Status: still open for furry characters.** The Blender mascot is credible for new poses and motions and sits below the clone bar next to
the real render (0.64–0.81 box SSIM). For an exact match of a reference shot, extract the sprite; use Blender for poses the reference does
not have, after a style pass, and say so to the user.

## 5. System fonts for measuring Apple-style UI

On macOS, `/System/Library/Fonts/SFNS.ttf` is SF Pro (variable: wdth 30–150, opsz 17–96 with the default at 28, GRAD, wght 1–1000). Use it to
**measure** Apple-style UI (study only, never ships; the entry names the open stand-in). It beat Inter on both zoomed sections (match
.95 against .90) and raised a section's SSIM from 0.9615 to 0.9746.

- Always pass `opsz` explicitly (`font-variation-settings: "opsz" N`, N = max(17, size px)); Chrome honours it and the default narrows text.
- `fontmatch.py` reads only `.woff2` and assumes light text on dark: convert the font (`fonttools` → `sfns.woff2`) and invert dark-on-light
  crops (255 − gray) first. For dark-on-light crops `sffit.py img x0,y0,x1,y1 "text"` fits wght, opsz, size and tracking directly.
- Fit **classes** (body, label, semibold), not single lines: per-line free fits drifted to garbage. Text in SVG `<text x y>` puts the baseline
  at y exactly; HTML snaps it to whole world px (1–2 screen px steps under a zoom). SVG text rasterises lighter (about 0.83 of HTML ink),
  so calibrate weight from ink sums. A per-word `<text textLength>` at measured ink x and width places words to ±1 px.

## 6. Trap: SVG text in multi-frame renders

Moving an SVG-text subtree in after mounting it far off-screen, or changing the string child of an SVG-text header, rendered blank or ghosted
in video only (stills were fine). Mount at the first visible frame and give the parent `key={value}`; then diff a video frame against a
still of the same frame (mean abs diff < 1). Listed in `build.md` § Traps.
