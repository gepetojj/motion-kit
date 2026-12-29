# Camera

The camera is a per-frame map from a fixed world to the screen. Build every scene in a world (one layout, drawn once, at the size of one
chosen frame) and animate only the camera; elements that move on their own are layered in the same world. This is how the reference was
measured, and it is how a new film keeps its UI stable while the view moves.

## The model

- **Similarity camera** (most shots): `screen = c(R) + k(R)·(P − c_base)`. In the kit: `camCss([s, tx, ty])` on a container whose children
  are in world coordinates, with `s`, `tx`, `ty` from keyframe tables.
- **Homography** (a plane that tilts, a panel in perspective): a 3x3 matrix per frame, `homCss(h)` (matrix3d).
- **Per-element planes**: a word flying at the camera has one plane per letter, each with its own scale and blur (`ai-studio-voice` 1374–1425).

## Moves

Inside a shot the camera moves at constant speed and the cut lands while it moves; ease only the payoff move. For tilted planes see `plane.md`.

| Move | Values (ai-studio-voice) | Use |
|-|-|-|
| Drift | continuous push 1.00 → ~1.06 over the shot | almost every shot, so no frame is still |
| Push to the target | the target goes from ~25% of the width to filling it in ~25 frames, blur 0 → 10 px and back | a click, a decision, the thing that matters next |
| Zoom through | scale passes ~5–10× through an object in 6–10 frames, blur peaking at ~20–40 px | chapter changes |
| Ride the object | the camera follows a card's pose, so the card stays readable while the world moves | a panel that must be read while moving |
| Scroll out | vertical scroll accelerating, isotropic blur 0.3 → 8.7 px over 20 frames | leaving a page |
| Pull back | the inverse of a push, to show the result in context | after a result lands |

Rules:
- One camera move at a time. A push and a pan together read as shake.
- Push in as the event happens, not after it: the camera arrives with the click.
- Never a locked-off camera for more than ~1 s, except the call to action and the address.
- Speed changes are smooth: a move eases in and out (`motion.md` § Curves); a move that starts at full speed is a jump.
- No shutter motion blur on camera moves in this style; focus blur rises only at the fastest part of a push or zoom through.

## Building it

- Draw the UI at the world scale that makes its text crisp at the largest camera scale it will reach (render at scale 2 for the master).
- Put the camera keyframes in `timing.ts` next to the beats they serve, with the source of each number.
- To check a camera, render the scene and a reference strip side by side (`scripts/study/strip.py`): the motion should match the reference
  device in speed and shape, not just in start and end.
