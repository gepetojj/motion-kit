# Tools

Python tools in `<skill>/scripts/study/`, from the ai-studio-voice clone, generalised. Install `requirements.txt` in a venv; run each as
`nice python <skill>/scripts/study/<tool>.py ...`. Tools that read the reference take it from `$MOTION_REF`; text fitting takes candidate
fonts from `$MOTION_FONTS`; world images live in `$WDIR` (`_env.py`). Frame numbers: `R` is a reference frame; `R0` is the reference frame
shown at your render's frame 0. Every tool reads frames in sequence and keeps only crops or numbers (machine limits).

Section-specific fitters (the giant title, the orb's dots, the waveform bars, karaoke, the neon morph, a word flying at the camera) are in
`scripts/examples/ai-studio-voice/` with an `INDEX.md`: copy and adapt the closest when a new reference needs that kind of measurement.

## Survey and review

| Tool | Does | Usage |
|-|-|-|
| `cuts.py` | (not on held-cadence films: every pose reads as a cut) hard cuts, flashes, fades and one-frame designed changes, with luma before and after | `cuts.py video [--ratio 3] [--floor 1]` |
| `sheet.py` | contact sheet of a whole film, one frame every N; with `--ref`, the reference above each tile | `sheet.py video out.jpg [--every 30] [--cols 6] [--ref ref.mp4 --offset R0]` |
| `refimages.py` | the reference images of a library entry (key frames, sheet, strips), rebuilt from its film | `refimages.py <entry folder> video.mp4` |
| `pairsheet.py` | your stills beside reference frames (library frame files or `@R` from `$MOTION_REF`), one pair per row | `pairsheet.py out.jpg mine.png=ref.jpg mine2.png=@450 ...` |
| `strip.py` | consecutive frames, reference above render: read motion and transitions | `strip.py render.mp4 R0 Ra Rb out.jpg [w]` |
| `pairv.py` | reference \| render pairs of chosen frames from a video | `pairv.py render.mp4 R0 R1,R2 out.jpg [scale]` (R1,R2 are absolute reference frames, not section frames, so one call reads any frame of a joined film) |
| `pair.py` | reference \| render pairs from a stills folder, optional crop | `pair.py stills_dir R0 R1,R2 y0,y1 out.png [scale]` |
| `cmp.py` | SSIM per frame and per block, plus a 4-up side-by-side video | `cmp.py render.mp4 R0 out_prefix` |
| `ssimmap.py` | where one frame's error is (SSIM on a block grid) | `ssimmap.py render.mp4 R0 R [out.png]` |
| `jitter.py` | consecutive-frame change in render vs reference: unplanned jumps | `jitter.py render.mp4 R0 [threshold]` |
| `offsets.py` | (dx, dy) of fixed elements, render vs reference, by phase correlation | `offsets.py render.mp4 R0 "R:x0,y0,x1,y1;..."` |
| `elemtrack.py` | an element's centre and scale in both, per frame (positions to 2 px) | `elemtrack.py render.mp4 R0 base x0,y0,x1,y1 Ra Rb` |
| `sweep.py` | render a prop at several values and pick the best per frame by SSIM (run in the film project) | `sweep.py id R0 prop v1,v2 fa fb` |
| `join.sh` | join section renders, whole-film SSIM, side-by-side video | `bash join.sh out_dir s1.mp4 s2.mp4 ...` |
| `memwatch.sh` | guard: log free memory, stop the largest study Python below 5% free | `bash memwatch.sh [log] [pattern] &` |

## Camera

| Tool | Does | Usage |
|-|-|-|
| `reftrack.py` | track a template through the reference with local scale → `{f0, v:[[cx, cy, s, corr]]}` | `reftrack.py base x0,y0,x1,y1 Ra Rb out.json [smin,smax]` |
| `refcam.py` | camera by chained ORB + RANSAC similarity → `{R: [s, tx, ty]}` | `refcam.py video a b base [mask]` |
| `ecc.py` | subpixel region tracking by ECC (affine → similarity) | `ecc.py video base a b x0,y0,x1,y1 [exclude]` |
| `homog.py` | perspective camera: homography per frame to the base, cursor masked, corners smoothed | `homog.py base a b cursor.json out.json [smooth]` |
| `homanchor.py` | correct a homography with tracked anchors | `homanchor.py hom.json out.json track1.txt ...` |
| `residfix.py` | correct a homography camera by the render-vs-reference residual | `residfix.py render.mp4 R0 data.json key Ra Rb box [cursor.json key]` |
| `unwarp.py` | reference frames unwarped into the base frame's world, for flat measuring | `unwarp.py camera.json Ra Rb` → `$WDIR/R.png` |

## Text

| Tool | Does | Usage |
|-|-|-|
| `fontmatch.py` | which font and weight reproduce a crop (every font in `$MOTION_FONTS`) | `fontmatch.py ref.png x0,y0,x1,y1 "text"` |
| `textfit.py` | size, tracking and x of a line by correlation on a reference frame | `textfit.py R "text" captop caph x_left [fonts]` |
| `wtextfit.py` | the same on a world image | `wtextfit.py R "text" baseline x0 [sizes]` |
| `glyphfit.py` | pen, size, tracking, baseline by matching each glyph (changing tracking, blurred edges); face in `GLYPH_FONT` | `glyphfit.py layout.json out.json Ra Rb [window]` |

## Plates and system fonts (`plates.md`)

| Tool | Does | Usage |
|-|-|-|
| `extract_mascot.py` | alpha sprites of a rendered character against a flat ground (key linear in its weight, survives text overlap), crops + `boxes.json` | `GROUND=r,g,b [DARKEDGE=1] extract_mascot.py R0 R1 outdir prefix [dmin=40] [x0,y0,x1,y1]` |
| `extract_mascot2.py` | the same over a non-flat ground (inpainted local ground, per-pixel key) | `extract_mascot2.py R0 R1 outdir prefix seed_x,seed_y` |
| `sffit.py` | SF Pro (or Inter) wght, opsz, size, tracking for a dark-on-light crop, by glyph-wise template match; `SFNS_PATH`, `INTER_PATH` | `sffit.py img.png x0,y0,x1,y1 "text" [size] [sf\|inter]` |

## Light, blur, cursor

| Tool | Does | Usage |
|-|-|-|
| `meshfit.py` | smooth colour field (B-spline) fitted outside the UI; `MESH_TRANSLUCENT=1`, `MESH_ZERO`/`MESH_ZERO_FROM` | `meshfit.py video a b ui_frames nx ny out.json [lambda_t]` |
| `lightprobe.py` | colour inside large letters vs the field (light through text?) | `lightprobe.py video mesh.json masks R0 R captop cap` |
| `blurfit.py` | blur (sx, sy) of large letters' top band | `blurfit.py video masks R0 Ra Rb captops.json cap` |
| `shiftblur.py` | offset + blur taking a sharp still to a blurred reference frame | `shiftblur.py stills f0 f1 R0 box` |
| `cursortrack.py` | initial cursor poses from the blue outline and white core | `cursortrack.py video a b > init.json` |
| `curfit.py` | refine cursor poses by the blue ring; pass `32` (the kit cursor's outline) | `curfit.py init.json a b out.json 32` |

## Render-side helpers (template)

| Command | Does |
|-|-|
| `MOTION_STILLS=0,40,80 npm run stills <id>` | render chosen frames instead of `STILLS` |
| `MOTION_PROPS='{"only":"ui"}' npm run frames <id>` | every frame as PNG with alpha (UI masks for `meshfit.py`) |
| `MOTION_PROPS='{...}' npm run review <id>` | render a variant (props read by the film with `getInputProps()`) |
| `MOTION_SLOTS`, `MOTION_CONC` | render slots on the machine (default 1) and browser tabs per render (default 3) |
