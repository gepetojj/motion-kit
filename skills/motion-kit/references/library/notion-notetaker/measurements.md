# notion-notetaker: measurements

Pixels at 1920x1080, frames at 24 fps. Quote as `// lib notion-notetaker: <topic>`.

## Cadence
- 12 poses per second: `floor(f / 2) * 2`. The phase changes between even and odd frames by section (odd from about 49).

## Ground
- Titles on rgb(246,246,244); opening (248,248,248); UI on white. Photo wallpaper behind the app window in 109–346 (a plate). No blur, grain, light or fringe.

## Titles
- 3–5 characters per pose, centred, two lines, black. A word appears low and settles on its line in about 4 poses.
- Opening "Meet": ink box 646–1289 → 590–1341 over frames 0–8, then slides left and shrinks to 230–557 by frame 25 (poses at 10–24: left edge 574, 540, 461, 390, 296, 256, 239, 232).
  "Notion Notetaker" types from 41 to 53: right edge 689, 937, 1151, 1363, 1486, 1569, 1640, 1694.

## Motion-matched cut
- Step size per pose, tracked at 30 scene changes: grows about 2.4 times per pose before the cut, shrinks about 2.4 times per pose after it (that is e^(10.5·t), t in seconds). Slides: 2, 7, 17, 40 px | 118, 49, 21, 9 px (575). Zooms: 0.1, 0.5, 1.0, 2.4% | 2.5, 1.0, 0.4, 0.2% (281). Pushes: 1, 4, 8, 20 px.
- The first incoming step is usually 1 to 3 times the last outgoing one. Table by kind in `beats.md`; tool output in `findings-raw.md`.

## Re-synthesis
- Title typing with rise, and one motion-matched cut (rebuild frames 600–680). Checked for behaviour, not against a specific reference frame.
