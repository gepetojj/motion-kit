# linear-loops: measurements

Pixels at 1920x1080 (measured on a half-size proxy), frames at 60 fps. Quote as `// lib linear-loops: <topic>`.

## Ground and light
- Grey level 22 at the centre, 2 in the corners. A soft horizon glow (33) at (900,700) in the wide shots. The ending is on #000 with the white Linear logo held to the last frame. No colour, no fringe.

## Pulse
- Travel windows, from pixels brighter than 240: 60–100, 121–156, 214–260, 310–358, 414–464, 514–560, 944–984, 1030–1076, 1122–1172, 1234–1296, 1372–1416.
  So 35–62 frames per hop, usually 40–50, ease in and out, then a rest.
- The rebuild draws head and tail as two eased positions: head bezier (.45,0,.3,1) in 46 frames, tail (.6,0,.5,1) starting 9 frames later in 52 (by eye).

## Focus
- The active label is sharp; passed ones blur. Rack 1100–1160 (60 frames). Blurred dots are square: a box blur, not a lens. A Gaussian is fine or better.

## Camera
| Shot | Move |
|-|-|
| 0–120 | scale 1 → 1.265 |
| 122–298 | y −2 px/frame, rotation +4.9° |
| 300–507 | x +4.3 px/frame |
| 509–717 | almost still, rotation −6° |
| 720–1028 | y −2.1 px/frame, scale → 1.49 |
| 1030–1248 | slow drift |
| 1250–1476 | scale → .96 |
- Ring plane tilt from its ellipse: 62° (560), 59° (600), 58° (1430), 56° (1260). Unreliable at 650, 770, 1700: do not quote.

## Titles
- Vertical swap: start 2009, 40 frames, bezier (0,.59,.38,.99), error .009.
- Unmeasured: ink boxes of the end titles.

## Sound
- Tempo estimate 132 BPM is weak; the bed is ambient. Do not claim beat-locked cuts. Strong hits at 373, 604, 1756, 1950.

## Re-synthesis
- 338 (pulse arriving, ring, ticks, label). Look and light match; ring pose was set by eye, not fitted. The icon transformation (1477–1870) was not rebuilt.
