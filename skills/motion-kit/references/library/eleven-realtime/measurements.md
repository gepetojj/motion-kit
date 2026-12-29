# eleven-realtime: measurements

Measured during the clone. Pixels at 1920x1080, frames at 30 fps (exactly). Quote as `// lib eleven-realtime: <topic>`. Raw notes with
the tools: `findings-raw.md`. Cursor and typing sections do not apply (no cursor; only the logo and url are typed).

## Ground and light

- Ivory ground rgb(245,242,241) `#f5f2f1` (some frames 242,243,243: it drifts, check per frame). Rendering `#f5f2f1` gave rgb(246,241,240) in the
  mp4 (1 level off), not corrected. Luma 241.8 on S7 hold.
- Logo ink rgb(29,24,21) `#1d1815`; url ink near `#0a0a0a`; "Lower Latency" at rest ~`#111`.
- Dark grounds: S2 rgb(31); S4 rgb(24); S5 rim `#181818`/`#1f1f1f`; outside the slit and the lens `#1f1f1f`. Disc in S1 `#1f1f1f`.
- Soft grey light fields (S3, S5, S2 halo 245–304): fitted as B-spline surfaces (24x14 control points, 48x27 for close-ups) against an
  `only=ui` render; mean luma 78–137 in the demo acts, 33–39 in S6.
- Fields move slowly (several seconds per swell); there is no tinted light and no colour anywhere.

## Typography

- Brand face custom; stand-in Inter. Wordmark "IIEleven Realtime/Agents/API": Inter 76 px (cap height 55, x-height 41), "Eleven" and the
  "II" wght 700 opsz 32, "Realtime/Agents/API" wght 400 opsz 14–32, tracking about -0.03 em, word gap 16 px (frame 2100).
- "II" mark: two bars 11 px wide x 55 px tall, pitch 22 px (x 769–779, 791–802), 12 px to the E (814). Wordmark ink x 769–1154, centre
  961.5, caps y 512–566. Intro scale 1.545 (85 px ink) decaying to 1.0 by frame 25, centre (959.5, 543).
- Transcript: Inter wght 450 opsz 18, tracking +0.016 em (+0.02 in the fit); active line 43.4 px (cap 31.5), agent lines 43.0 / 42.7, past
  lines 37.9 px (ratio 0.874, scale 0.853), line pitch 59.5 px.
- S2/S4 labels: Inter 32.3 wght 450 tracking -0.017 em (S2); "Max" Inter 110 w600 tracking -0.014 em at 45% white; right labels 36.4 px.
- Pill labels: Inter 18.4 px wght 450 opsz 14, grey `#4b4b57` on white.
- "Natural interactions": Inter wght 400 opsz 32, size ~50 px (calibrated x0.93), tracking ~0.1 em. "Lower Latency": Inter 64 px 400.
- Tool-call block: Menlo-like mono 29 px, pitch 35.3 px, x 540.
- Url: "elevenlabs.io/realtime" ink x 778–1132, y 952–977, centre x 955.

## Word and line motion

- Transcript word arrival: opacity 1-e^(-0.3(t+0.43)) and slide from +26 px by 26·e^(-0.3t) (t in frames).
- Turn change: the old turn scales to 0.85 about its centre while rising ~155 px (y leads, x and scale lag ~10 frames), dims to ~0.48 white; the
  turn before leaves upward with the same dy and fades in ~12 frames; caller bars fade with their turn, the agent orb stays.
- Logo letter insertion: a new letter's box grows 0 → advance, the glyph right-aligned in the box so it overlaps the bar to its left;
  sequential fill from the right end. S1: first letter frame 21, full 46; S7: R1935–1989, line scale 0.83 → 1.0. Edge tables: `clone-s1/film.tsx`
  EDGE, `clone-s7/tables.ts`.
- S1 line settle: scale 1.0 → 0.957 over frames 46–74. S1 text exit: fade from the centre outward (mask) over 74–86.
- S7 title: letter spacing grows continuously 1869–1920, then letters pop out one by one (hard cut) from the inside outward 1918–1928, no fade.
- S7 word swap: "Agents" drops 24 px, "API" rises from -21 px with decay.
- S6 title: each word placed by measured ink-left x and baseline, word 2 starts 2–3 frames after word 1, rises from +26 px and fades in over
  ~6 frames; both rise and fade out 1864–1868.
- Label typing in pills: one by one at 1709/1713/1717/1721/1725 (4 frames apart).

## Camera

- No camera moves on text. The only scale move is the pill orbit device: scale 1.125 until 1760, pulling back to 1.0 by 1768.
- "Camera" is carried by growth of shapes: disc r 21 → 911 (S1), orb r 584 → 772 (S4), orb r 156 → 188 (S5).

## Transitions and timing

- Hard cuts (confirmed on strips): 188, 245, 352, 503, 921, 1056, 1769 (a step), 1869. Luma jump at the largest: 503 (177.5 → 129.7), 1056 (107.0 →
  137.3), 1869 (93.1 → 202.3).
- Flashes at 26, 79 (luma 243, the ivory), 471 (peak 186) and 494 (peak 215): ivory/white passes, not light bursts.
- **Orb becomes the next ground:** S2 → S3 at 503–507 (orb as a disc r 966 over white, fills by 507), S4 → S5 at 1056–1061 (disc r 1001 over `#181818`, fills by 1061).
- S3 exit 896–920: lines slide right (older faster) into a fixed fade x 1580 → 1800; the next orb edge enters from the left at 916; S3 is wiped left to right over 921–926.
- Slit: 1674–1694 a soft vertical slit closes on x 960 (flat `#1f1f1f` outside).
- Lens → ivory: S6 ends 1868 with D=1086 (apex h 274); S7 1869–1873 shows an ivory lens = intersection of two circles r=1360 centred (960, 540±D), D = 795, 694, 602, 514, 441, then full at 1874. "interactions" rises out at 1869–1870.
- Section lengths: 188, 315, 418, 135, 713, 100, 263 frames. Demo turns run ~2–3 s per line.

## UI

- Brackets with labels (S2, S4): hairline curly bracket, dot r 7 on the line, labels white (on the dark) or black (on the white panel; labels
  use `mix-blend-mode: difference` so the colour turns over the card edge). S4 dot sits at the orb edge + 40.5 px.
- White panel (S2, 352–484): slides in from the left, edge at x ~ 920 (frame 360, read off the sheet); the "Mini" orb overlaps its edge.
- Pill label: 30 px tall, 11.5 px padding, radius 7, white fill, no outline.
- Dashed ring: hairline 1.2–1.6 px, dash 5/5.5 (period 10.5 px) in S6 until 1822, ~16 at 1830, ~33 from 1839; white at 0.5.
- Mini/Max divider (S2 245–352): thin vertical line at x ~ 930 that clips the orbs.
- Url caret: 3 px x 32 px; on 1997–2027, off 2028–2035, on 2036–2042, gone after.

## Transcript

- Layout: orb icon (small sphere) at the left of the active line; caller turns show a bar glyph instead of the icon; active turn white,
  previous turn grey at ~0.48 opacity scale 0.853, the turn before fading out upward.
- Karaoke is by arrival: unread words are absent, not dim; each word arrives alone. Line pitch 59.5 px.
- Tool-call (1396–1441): 11 mono lines arriving over R1396–1416, top fade y 335 → 368, all gone by 1441.
- The transcript sits over the grey light field with no card or bubble.

## Orbs

- S2 orbs: circles tracked per frame (cx, cy, r) in `clone-s2/data/s2.json`; Mini r 105 → 138 (settle by ~210), Max r ~113; soft interior =
  a low-res fitted polar atlas (96 px) drawn on canvas and clipped to the circle. S4 orb r 584 at cy 540, radius per frame in `s4.json`.
- S5 orb: r 156 at 1704, 188 at 1755; ring r 214 (1704) → 376 (1760) → 477 (1768), centre (962, 540).
- S6 orbit: orb r 66 (1769) → 37.5 (1790) → 26 (1817) → gone 1825; three concentric dashed rings r 213/383/774 → 358/665 at 1816; 3 big dots on ring
  1, 2 on ring 2, ring-3 dots at ring 2 angles; dots shrink (area 500 → 25 px) over 1770–1776 and die at 1818.
- S1 disc: centre (959.2, 539.6), dashed ring radius disc + 33, 7/7 dash, 1.6 px; disc radius table in `clone-s1/data/disc.json`. Waveform = two
  sines, envelope 0.33·|dx|, period 110 px, drifting outward 2 px/frame, strokes thicken and blur beyond dx 300; centre orb r 33.
- Not matched in the clone: sphere shading and textures (a plain radial gradient was used in S1), the thin line + white dot linking the two
  orbs at 187, waveform phase, the disc inner vignette.

## Effects

- Latency number wheel (S7): drum y(u) = 546.4 + 241.6·sin(0.3798(u − 0.0915)); 5 slots scroll in 35 frames with a measured p(t) table
  (`clone-s7/tables.ts`); each number's size, alpha and x are a function of its y only (`data/wheel.json`); left column mirrored about x=960;
  columns (x 507–662 and 1253–1408 at rest) spread sideways 1909–1926 and fade.
- Orb interiors: fitted atlas, not a model. Soft fields: meshfit (24x14 / 48x27). Mesh player note: meshfit f0 is the reference frame, pass
  `f = sectionFrame + R0` (passing the section frame clamps to the first fitted frame; cost S3 0.25 SSIM).
- Eye-shaped lens: filled intersection of two circles (R 1354/1352 at 1868), the ivory fades in with alpha .17/.5/.85/1 over 1823–1826;
  per-frame circle fits in `clone-s6/data/s6.json`.
- S5 tail mesh was refitted over 1700–1768 with the pills and ring in the UI mask: SSIM 0.95–0.97 → 0.977–0.986.
