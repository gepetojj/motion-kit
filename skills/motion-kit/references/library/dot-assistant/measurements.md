# dot-assistant: measurements

Measured during the clone. Pixels at 1920x1080, frames at 30 fps (reference frame numbers unless marked local). Quote as
`// lib dot-assistant: <topic>`. Raw notes: `findings-raw.md`. There is no light field; the look is flat grounds, white cards and plates.

## Ground and light

- Pink ground rgb(247,182,175) `#f7b6af` in S1 (not the `~#f4b0a8` first guessed); S3 ground `#f9b8b0`; S5 window pink gradient with a sidebar
  (selected pill `#f99a8f`, Draft pill `#fcd5d2`). White ground `#fefefe` (254) in S4 and S7. Check each section's ground before reusing a key.
- Phone (S3): shell outer x 619–1301, top 164, bezel 16 px `#f5746a`, outer radius ~109. Grey bubbles `#f3f3f3`, reply pills `#f47469`,
  text `#000`, subtitle `~#808080`. No light, glow or blur fields; the only soft values are the glass cards' blur and the call card's shadow.

## Typography

- UI: **SF Pro** (`SFNS.ttf`, study only): axes wdth 30–150, opsz 17–96 (default 28), GRAD, wght 1–1000; **pass `opsz` explicitly** (opsz =
  max(17, size px); opsz 60 narrows text ~12%). S5 body wght 375–405, label ~515, semibold 555–580, size 27 (NCC .952 against Inter .898).
  S3 line classes: size 28.06 px (×1.0115), wght 347 (white on pills +25, bold runs 650), letter-spacing 0.0148 em, word-spacing 0.0238 em,
  baseline +1.4 px, opsz = max(17, size). 1% of size moved a text-box SSIM by 0.03, so fit classes and check sizes to 1%.
- Notification cards (S2/S6): Inter 400 40.7 px (opsz 14), title 600 39.9 px, time 38.5 px rgba(255,255,255,.55), line pitch 50.
- Call card (S4): status "5:37" 700 37 px, "Iris" 600 37, timer 500 37 `#f1f1f1`, pill text 36 px `#1a1a1a`, baseline 927.5; placed by ink with
  per-word `<text textLength>` (`Ink`).
- Titles (S1, S7): black bold grotesque; the film's headline sizes are in `clone-s1`/`clone-s7` (not recorded here beyond "very large").
- SVG `<text x y>` puts the baseline exactly; HTML text snaps baselines to whole world px (1–2 screen px steps under a 1.8x camera).
  SVG text rasterises lighter (ink ~0.83 of HTML at the same weight). Centred lines are start-anchored at measured ink left
  (`text-anchor: middle` misrendered in video).

## Word and line motion

- S3 pop-ins (user line, subtitle, message, reply) appear at full opacity on one frame and decay up from +56 to +66 px (ease-out ~0.77 per
  frame). The first bubble fades 1 → .27 over 238–252. The old chat flings up over 443–458 under the zoom out.
- S4 caption pill: slides up from +68 px at 625, decay to 0 by 646. Timer hard-cuts at 623, 653, 683.

## Camera

- S3: scale s about (960, 1083) (bottom centre), no pan. Phone rise 199–214 is a pure ty: shell top 449, 346, 302, 270, 247, 228, 213, 200,
  191, 183, 176, 172, 168, 166, 164. Zoom 1 → 1.6 over 229–255 (steep at 241–243); zoom out 1.6 → 1 over 445–473; exit 594–604 re-tracked to
  1 px and 0.004 scale (table in `clone-s3/data.ts`).
- S5: ORB chain (`refcam.py`) then ECC refinement (`cv2.findTransformECC`, affine, rendered vs reference, two passes; an ORB table alone left
  2.5%/3.7% error at the final zoom). Static 704–748, zoom 749–779 (S 1 → 1.7537, T (0,0) → (−487.7, −427.4)), static after. Scroll
  845–853, whole page up in screen px: 0.3, 1.73, 4.0, 7.84, 13.33, 21.79, 34.12, 54.28, 94.21.
- Footage plates: no camera move by the section; the footage moves itself.

## Transitions and timing

- Sections: 110, 89, 406, 99, 150, 100, 107 frames. Hard cuts at 110, 199, 605, 704, 854, 954 (luma jumps 75, 88, 54, 93, 138, 160); no fades.
- S2 and S6 end with the card climbing off the footage, then the cut. S1 → S2 is a cut from pink to footage (card enters 1 frame later).
- Cadence: smooth 30 fps (no held frames).

## UI

- Notification card (S2/S6), scale about the centre (959.5, 539.5) / (958.5, 539.75); S2 base 1104x305, S6 1066x257, radius ~66 (circle fit),
  right pad 46, avatar 80 px (drawn: lobed disc, eyes, monocle).
  - Entry S2: scale .025 → .37 → .64 → .785 → .875 → .93 → .965 → .99 → 1 over local f1–9 (decay, no overshoot). S6: .81 at f1, overshoot
    1.002 at f9. Then linear −0.04% per frame (S2 1 → .958 over 78 f; S6 1 → .946 over 90 f).
  - Exit: pure translateY, accelerating, no fade, no scale: S2 −2, −4, −8, −15, −24, −38, −61, −106 at local f81–88; S6 −1, −2, −5, −10, −17,
    −27, −43, −68, −117 at f91–99.
  - **Glass** (fitted on S6, a clean static pre-card frame): out = 0.45·backdrop + 38 per channel; backdrop blur σ ≈ 0–8 (residual 6.5 levels,
    σ ≥ 16 worse) ⇒ blur 6 + tint rgba(72,66,65,.55); thin light rim ~1.5 px (alpha ~.14, eyeballed); no shadow. S2 cannot be fitted (hands move).
    The clone keeps the glass off because the plate has it baked in.
- Call card (S4): black 844x647 at x538, y143, radius ≈ 104 (superellipse n 2.15, R 108 fits equally); shadow `0 11.4px 154px rgba(0,0,0,.443)`
  (RMS .9 level). Drop-in 605–620: scale .80 → 1 and centre y −37 → 466.5, both exponential decay. Caption pill 750x120.5 at x555, y854.5,
  radius ~48, rgba(0,0,0,.047).
- S5 app: icons were 1.29x too small and too thin at first: reference icons span ~17 world px, stroke ~2 viewBox units; the check circle is filled
  `#dedede` with a `#555` ring and a thick black tick.

## Cursor

- S5: black rounded arrow with a white outline of 8.5% of its width; bbox track per frame (`clone-s5/cursor.json`); appears 721, click shrink
  733–737 (w 29 → 19 → 29), flies left to (307, 57) w 52 by 779, leaves 836. The title pops at 734 with the click.

## Typing

- S7: "Meet your dot", "in", then "ChatGPT" type in as words clipped at ink edges (as in notion-calendar-ios); no caret.

## Hero objects

- **The mascot** (a rendered 3D character): extracted as an alpha sprite (`extract_mascot.py`, S1/S7 flat ground, `extract_mascot2.py`, S5).
  S1: 110 frames, ground `#f7b6af`, crops + `mboxes.json`; check over pink: f109 max error 11/255, mean 0.16; faint dark specks on the top edge
  where the title overlaps (frames 28–56), hidden once the clone's text is drawn under the sprite. S5: all 150 frames, ~85 s. S7: 954–999
  (it turns to a back view at ~968–976, so only a sequence works); `DARKEDGE=1`. S4: one still (162 px, static in the card).
  Squash and face drift are baked in; only position and scale are driven (from the boxes).
- **The ChatGPT mark** (S7) is a plate: it morphs from a pinwheel to a knot over local f75–106; 224x224 crops centred (960, 540), black RGBA,
  alpha = 1 − R/254.
- Blender rebuild of the mascot: four passes, `plates.md` § 4: best box SSIM 0.812 (stylised, colour from a measured gradient, fur only at the
  silhouette); realistic strand fur 0.52–0.64.

## Plates (what an original film must supply)

| Plate | Frames | Supply | Notes |
|-|-|-|-|
| Footage S2 | 110–198 (89) | 1920x1080, 30 fps, 89 frames, static handheld close shot of hands working on a hedge | warm-green daylight; no camera move; centre 1100x300 clear (card box x 408–1511, y 387–690); no grade over it; hard cut in and out |
| Footage S6 | 854–953 (100) | 1920x1080, 30 fps, 100 frames, static close shot, a man and a dog on a sofa | warm amber interior; same safe area; card box 1066x257 |
| Mascot sprite | S1 0–109, S4 605–703 (still), S5 704–853, S7 954–999 | the user's own character, RGBA PNG sequence or one still, 30 fps; flat or inpaintable ground if extracted | position and scale driven in Remotion from boxes |
| Logo morph | 1029–1060 | the user's own mark as SVG; morph built or supplied as RGBA | the ChatGPT mark is OpenAI's: never ships |

Whole-film check: plate alone vs reference on the card box SSIM 0.995 (re-encode ceiling); with the rebuilt card 0.954 (S2) and 0.956 (S6).
The gap is type: the reference is SF Pro, Chromium here has no SF (`-apple-system` falls back), fixed to ±1 px by per-word `textLength`.

## Effects

- Card glass: backdrop blur ~6 px and a tint rgba(72,66,65,.55); call card shadow as above. Nothing else is filtered.
- SSIM limits seen: S5 plateaus at 0.89–0.945 in the zoomed state (font vs the reference face, flat dock icons, 1–2 px element offsets amplified
  1.75x); text-heavy zoomed S3 frames cap near 0.923 with Inter and 0.946 with SF Pro. Video compression wobbles text SSIM 0.96–0.97 per frame.
