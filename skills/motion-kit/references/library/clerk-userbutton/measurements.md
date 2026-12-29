# clerk-userbutton: measurements

Pixels at 1920x1080, frames at 59.94 fps. Quote as `// lib clerk-userbutton: <topic>`.

## Ground and light
- Ground centre rgb(29,27,41), edges a pure dark blue (2,0,35). Title ground (20,20,22) → (5,4,20). Card (47,39,69). Violet (79,52,159).
- Title fringe about 1.4–1.6 px on the diagonal.

## Camera
- 360–487: scale −0.2% per frame.
- 598–779: scale 1 → .62 in about 90 frames, .60 at 779. Start 604, duration 169, bezier (.41,1,.26,.94).
- 1019–1316: x −1.6, y −3.2 px per frame.
- 1317–1556: scale −0.032% per frame. 1557–1971: −0.012% per frame.
- Pose at 690, solved from edge angles and the proportion of the word (read by eye): tilt 54°, spin 120°, roll −112°. One frame only.

## Sound
- 120 BPM. An 8 s phrase repeats at 2, 10, 18, 26 s. Levels before → after the cut: −21 → −9 dB (120), −18 → −9 (598), −24 → −15 (780), −17 → −9 (1557).

## Object
- Extrusion in the rebuild: button 9 plane px deep, letters 8, at 60 px type (by eye against 690).
- Deck of tiles settles about 240–330.

## Titles
- Lift of 40 px, 1619–1665, bezier (.61,.13,.31,.95), error .003. Logo fades in 1620–1645.

## Re-synthesis
- 690 (button and menu macro, extruded). Pose and light are close; the reference has softer edge highlights, a little lens blur and real reflections, which CSS layers do
  not give. The 3D tiles were not rebuilt.
