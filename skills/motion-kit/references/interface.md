# Interface under a lens: screens as lit objects (3D)

Read this when the parts of the screen are the story and need thickness, a lamp and a lens to tell it. If the drawn route tells it as well, make that one (`drawn.md`). It is the manner of the best SaaS launch films (`clerk-userbutton`,
`clerk-agent-metrics`, `ai-studio-voice`): the real interface, close, lit, with one thing happening. It costs less to build than a scene of objects and is held to **the same visual bar**.
Start from `src/starterui/` (`npm run peek starterui -- --frames 14,36,80`) and `kit/panel.ts`. Worked example: `evals/films/pix`.

## What makes it a film and not a screen recording

1. **A carrier.** One thing from the interface (a figure, a name, a message, a dot) leaves one screen and changes the next. The story is what it causes. It crosses every cut on the same
   side and at the same speed. Without it, the film is a tour of screens.
2. **Light that means something.** Colour stays low until the turn of the story and floods there, once (waiting is amber under the tile, the yes is the brand's colour on the whole wall).
   Light that is always on is a wallpaper.
3. **A lens, not a layout.** The panel leaves the frame on two sides, is seen from the side and from below (`yaw` 15 to 35, `pitch` 25 to 40), and one zone is sharp. Neighbouring shots change side **and** distance.
   At least one macro where a single part (a tile, a button's edge) fills the frame, and one shot that shows how all the screens hang together.
4. **Thickness.** Screens are slabs, buttons and tiles are raised from them, with a rounded edge that catches a long lamp and a shadow that falls on the panel. The part that matters moves
   as an object: the tile turns over, the block lands, the button sinks.
5. **Complete, true content.** Header, tabs, labels, filled fields, a quiet row or two, in the product's own words. Empty boxes and grey bars are a wireframe. Mark invented data as an example on screen.
6. **Few captions, in clear space.** 3 to 6 words, large, in the brand's face, where the picture is dark; never over the panel. If a caption repeats the screen, cut the caption.

7. **An end that belongs to the film.** The name does not wait on another stage: no cut to a logo and a line centred on an empty dark ground. The camera stays in the world, the screens stay behind it out of
   focus, and the mark and the line are made of what the film moved (its light, its blocks, its figure). The owner scored `pix` 9 and named that empty end card as the part they did not like.

## Build

- Units: 1 = 100 px of the interface. `card` (a rounded slab, face at z = 0), `face` (interface drawn on it with a pen in the same units), `pool` (light: `.on(v)`), `counter` (a number that counts without shaking),
  `pointer`, `slab`; from `matter.ts` `words` (the carrier, `.write()` for fields that fill in), `room`, `keyLight`, `noise`.
- Three materials are enough: screen (rough, dark, a little clearcoat), raised, accent. A glossy screen reads as wet stone. A lamp burns words and accents white where it is mirrored into the lens: on a panel seen
  from the left, a lamp on the right does that. Put the lamp on the camera's own side and higher (`yaw` -25: lamp at x -6 to -13), and if a face still burns, lower its clearcoat before the lamp.
- Put all the screens on one wall at their real places, once, and film every shot from there. The pull-back at the end is then free, and true.
- Body text of the panel at 0.3 to 0.4 units, the figure at 0.9 to 1.1. Paint faces at 200 px a unit, 300 for what a macro shows.
- Events on the beat (90 BPM is 20 frames), camera drifting at constant speed inside a shot, cuts while it moves.
- `npm run check` cannot read words that live in the scene: read every caption and field yourself in the stills, at the size it will be posted.

- A second film of this kind, made by a fresh session for an e-mail API, scored 9: six digits as six black blocks leave the line of code, cross the desk, land in the list of messages, in the inbox and in the
  six slots of the login, then turn over and spell the six letters of the brand. Learn from it: the carrier can be an **object** when no screen shows the journey; each stop **receives** it (a row, slots of its exact size); the end
  is the carrier itself, changed; and do not show early what the end reveals.

## Before animating

Copy `src/starterui/look.md`, fill it in, `npm run gate <id> -- --frames <three>`. The bar row shows films of this kind; put one frame of the library entry you chose beside them too. Then answer:
**carrier** (what is it in each still) · **light** (what does it say here) · **lens** (what is sharp, what is not) · **crop** · **real content** · **the end** (small, what is each thing in it?) · **crops 1:1** (edge with a highlight, crisp type, no banding) · **beside the bar**.

The signs of the weak version: a floating card in the centre, seen from the front, over a gradient; everything glowing; three feature cards in a row; the same angle twice; a cursor touring the menu.

A light ground works in the same way: shape, scale and shadow do what light does on a dark one (`light-color.md`).
