# clerk-agent-metrics: measurements

Pixels at 1920x1080, frames at 60 fps. Quote as `// lib clerk-agent-metrics: <topic>`.

## Ground and light
- Ground rgb(27,26,31) centre, (23,22,27) edges, (20,20,22) corners. Violet accent about rgb(78,48,214), sampled by eye on the outline (1000).
- White halo round type; a dim blurred copy below it on the surface. End cards have red/blue fringe of about (1.3, 1.35) px (2300, 2700); macros about 0.
- Grain negligible.

## Plane and lens
- Pose of the list shot, fitted on 9 text anchors between frames 1000 and 2100: tilt 65.5°, spin −51.7°, roll 0°, focal 3389 px, scale 10.8, rms 15.5 px
  (anchors read by eye). Homography decomposition agrees on tilt: 67° (200, 15 inliers), 69° (800, 7), 64° (1000, 32), 64° (1550, 9).
- Focal from the homographies ranges 1650–2750 px and is loose; use 2400–3400.
- Unmeasured: tilt at 420 and 1200 (no reliable match).
- Rebuild used aperture 34, σ capped at 14 px (kit `Plane`), chosen by eye against frame 1000.

## Camera (per frame, linear inside a shot unless noted)
| Shot | Move |
|-|-|
| 1–359 | x +0.2 px, scale +0.022% |
| 361–597 | x −0.24, y +0.25 px; rotation +1° over the shot |
| 600–841 | scale 1 → 1.134, y +86 px over the shot |
| 844–1080 | x −1.05 px |
| 1326–1736 | roll −22° over 410 frames, speeding up; scale 1 → .954 |
| 1737–2151 | pull-back scale 1 → .481. 1/scale: start 1772, duration 377, bezier (.01,.02,.39,1), max error .006 |

## Data motion
- Counters: start 1088 and 1118 (30 frames = one beat apart). Close to easeOutCubic over about 196 frames; fit duration 159, bezier (.42,1,.83,.94), error .002.
- Gauge: start about 1310, duration 341, bezier (.55,.09,.25,.94), error .007.
- Bars (598–841): a new bar every 10–30 frames, each settles in 100–130 frames.
- Bars (360–597): fill starts about 396 and grows nearly linearly to 590.

## Type
- Title words slide in from 90 px to the right: offset 90, 72, 55, 42, 31, 22, 16, 10 at 0, 2, 4, 6, 8, 10, 12, 14 frames, 3 at 18, 1 at 22. Blur 5 → 3 → 1.5 → 0
  in 13 frames, alpha .16 → 1. About 20 frames per word; then 4 px of creep.
- Left aligned at x 313, ink box 313–1117 x 472–608 (2230–2518): small, one third of the frame wide, a lot of empty ground.
- Logo box 828–1091 → 850–1069 over 2522–2889: −0.045% per frame.

## Sound
- 120 BPM. Level falls to about −25 dB at 5.5 s, just before the first cut at 6 s; smaller dips near 21.5 s and 37.5 s.

## Re-synthesis
- 1000 (list macro, plane, focus, outlines, floating type) and 2164–2230 (title entry). Close match in pose and focus; the title face differs.
