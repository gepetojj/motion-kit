# notion-calendar-ios: measurements

Measured during the clone. Pixels at 1920x1080, frames at 30 fps. Quote as `// lib notion-calendar-ios: <topic>`. Raw notes with the
tools: `findings-raw.md`. There is no camera, light field, cursor or hero object; touch is two grey discs.

## Ground and light

- Ivory ground rgb(246,246,243) `#f6f6f3` (not the `#f4f3ef` first guessed from the sheet). White ground `#fff` in S2.
- No light, glow or blur anywhere. Phone wallpaper is a lilac vertical gradient, sampled per pixel into `clone-s1/data/art.json`.
- S2 colours: green fill 225,254,200 / bar 110,206,54 / ink `#207003`; red 255,230,224 / 208,99,95 / `#aa2226`; blue 229,246,254 /
  58,129,240 / `#005ed8`; touch dots `#ececec` (d 124); sidebar `#f8f8f6`, sidebar text `#797673`, hairlines `#e6e6e3` (3 px) and
  `#cecece` (3 px); event boxes carry a faint 3 px edge (`0 0 0 1.5px rgba(0,0,0,.018)`).

## Typography

- Inter throughout. S1 title: opsz 14, wght 600, 109 px, tracking -0.0235 em, baselines 751 / 866, ink lefts 552, 907 / 614, 951, 1119.
- S2 headline: wght 600 opsz 32, 101.5 px ("faster" ink 264 px wide, cap top 500, baseline 575). UI titles wght 500 opsz 14 29.6 px, times
  25.2 px; sidebar header labels 79.5 px, times 63.5 px (opsz 32); "Quick sync" 93.3 px wght 500 opsz 32.
- S3 title: 100 px wght 650 tracking .003 opsz 32, baseline 568, word ink lefts 496 / 691 / 828 / 1107.
- Typing = the layout of the full word clipped at the measured ink edge per hold (PIL widths misled; use the browser render).

## Word and line motion

- Cadence: **12 fps held**, picture changes on 5k and 5k+3; `tq = floor(f / 2.5) * 2.5`. S2 blocks flip the rounding (floor in 120–178,
  ceil from 205): explicit change list `CH` in `clone-s2/timing.ts`. Extra updates in S1 at 8, 9, 12, 13 and 107–117 (fast-motion end).
- S1 words: appear whole (no fade), rise [46, 20.5, 8, 2, 0] px over five held steps, a new word every 2 held steps from f50.
- S3 words: offsets below final [47, 20, 8, 2, 0], [24, 10, 3, 0], [12, 4, 1, 0] px on held steps 300 / 305 / 308.
- S2 "faster" clip edge x: 911 @120, 966 @122, 1056 @125, 1095 @127. "smoother": 876 @170, 993 @173, 1085 @175, 1200 @178; then scale 1.2,
  1.673, 1.777, 1.789 at 188, 190, 193, 195; dx 280 @205, 544 @208.

## Camera

- None. The only zoom is S3's group zoom about x = 960: 1.2726 (295–330) → 1.2701 @330, 1.26, 1.242, 1.2008, 1.1285, 1.07, 1.04, 1.02, 1.01,
  1.003, 1.0 by 355 (tables `SK`/`SC` in `clone-s3/timing.ts`).

## Transitions and timing

- Hard cuts at 117 (ivory 224 → white 255), 142 (S2 inner), 168, 210, 293–295. S4 is a fade-up (phone alpha linear 390 → 407, 16.4 frames).
- Sections: 117, 178, 95, 60 frames.
- S1 phone rise: dy 0, -4, -31.9, -112.8, -147, -158, -160 at 45, 47.5, 50, 52.5, 55, 57.5 (rest -160 to 107.5); exit -164.8, -181.8, -230.4
  at 110, 112.5, 115.

## UI

- Phone (S1/S4): outer x 374–1546, bottom 713, corner radius 150, bezel 23 px; dock icons are rounded tiles with traced glyphs.
- Press (S1 8–37): 50% black overlay on the tile, pie sweep (15, 40, 75, 100, 180, 260, 360 degrees at 7.5, 10, 12.5, 15, 17.5, 20,
  22.5), white disc r 60 then r 90 at 35, release at 38.
- Calendar grid (S2 136–167): three columns at x 100 / 700 / 1300, blocks pop in on their held frame (green 7–8 AM h 166, red school drop-off
  h 61, blue blocks h 60–221; full table in `clone-s2/film.tsx` EVENTS).
- Timezone sidebar (S2 240–292): header right edge 115 → 811 (@240 → @278), 3 px divider at y 279; three columns EDT / GMT / PDT with
  a dot group (centre 64.5 → 410.5) whose weights move 0/0/1 → 0/1/0.
- S3 device boxes (settled): phone 246,241 274x583; Duo 546,356 324x468; iPad 894,235 781x589; border ~5.6 px; z order phone > duo > pad;
  tops per held frame in `TOP`; labels pop 348, fade 380–384; converge 380–388 (scales .99, .965, .873, .717).

## Cursor

- No cursor. Touch dots: 124 px `#ececec` discs; pinch (185–198) pair (1279,514)/(1211,640) → (1433,348)/(1095,710), fading 1, .79, .42, .05;
  drag dot x 1333 → 1526 (235–243), 1539 → 1816 (270–280).

## Typing

- Words typed by clip edge, not by character; "Quick sync" block edge 140, 269, 320, 489, 543 at 210, 213, 215, 218, 220. No caret.

## Hero objects

- The Calendar "31" tile (S1 pressed, S4 returning): S4 scale 1.899 (378 px) at centre shrinking into the dock slot, 65% per 2.5 frames;
  other three icons fade in 400 → 407.5.

## Effects

- No effects. The look is the held cadence plus hard cuts; the only soft values are the S4 fade-up and the faint box edge shadow.
