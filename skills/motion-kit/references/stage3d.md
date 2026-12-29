# A real stage: 3D, light and lens

Read this when the hero is a physical thing: a body, a surface, a place. When it is a screen, read `interface.md` first. `kit/lens.tsx` photographs a three.js scene inside Remotion: no Blender, no
plates, a pure function of the frame. Start from `src/starter3d/` in the template (the smallest complete stage: run
`npm run peek starter3d -- --frames 12,34,80`) and the parts in `kit/matter.ts`: `noise` (roughness and bump), `room` (what metal reflects), `keyLight`, `blind` (the shadow of a
place that is never shown), `normals` and `twill` (relief that holds in a macro), `words` (`max` width, `.write()`), `reach`, `litPanel`, `turned`, `cord`; bodies of a product (`slab`, `ribbon`, `field`) are in `kit/solid.ts`. They are matter and light, not a look: the objects come from your concept. Worked examples: `evals/films/compasso/` (a light ground: daylight, foam, oak and steel, the app as one object in a room; 16:9), `evals/films/cume/` (a daylight film: a terrain of coffee, a bean, a bowl; vertical), `evals/films/havaianas/` (a product on a beach, 10 s; vertical) and `evals/films/domino/` (one lamp, one floor, one piece repeated along the strokes of a word).

## What the lens gives

`<Lens build={build} samples={24}/>` averages N renders of each frame. Every render moves the point on the lens, the time inside the shutter, the point on
the lamp and the sub-pixel, so depth of field, motion blur, soft shadows and clean edges come from one mechanism and agree with each other. Then glow,
vignette and grain.

`build(renderer)` returns `{scene, at}`. `at(t, lamp)` puts everything at time `t` (fractional; use no state and no `Math.random`) and returns the shot:
`pos`, `look`, `fov`, `focus`, `aperture`, `roll`. Offset the key light by `lamp` (a point in the unit disc) times its size.

## The recipe that worked

1. **One object, repeated, that means the product** (the hero; the world around it has at least three other things, `direction.md` § 3). Not a symbol of it beside a sentence. Domino: services in a row; one falling takes the rest.
2. **One lamp, with a place in the story.** Low and *behind* the object, so shadows fall towards the viewer and draw the floor. Moving the lamp animates
   the whole frame while nothing else moves. Fill and rim stay under a fifth of it. A bright front light makes it a product render.
3. **A surface, not a fill.** Roughness varies in slow clouds, a fine bump breaks the highlight, edges are rounded (they carry the rim light), and a small dark
   room with one long cool window is what the glaze reflects (`scene.environment`).
4. **Words live in the scene.** Paint them on the floor or on the object (a canvas texture on a plane, `receiveShadow`, a little emissive so they read in shadow).
   The light reveals them and the shadows cross them. An overlay of type is the fallback.
   Living in the scene does not mean every object is a sign: at most two kinds of thing carry words, and in one shot none does.
5. **Distances jump.** A row, a medium, an extreme close-up of the one millimetre that matters, a whole. Give each shot its own `fov` and `aperture`; keep a
   slow drift in all of them.
6. **The whole hides something the close-ups could not show.** From above, the trail writes the name.
7. **One matter, two readings.** Look for the thing in the brief that looks like another at a different distance: ground coffee is a mountain range at dawn. The film
   is then only a change of distance, and the brand's name explains it.
8. **In daylight, depth comes from air.** Fog the colour of the horizon, soft mist cards between the crests, a low sun behind, dark type standing in the scene with the front
   crest covering its feet. A flat ground of one strong colour works when a real shadow falls across it (the last shot of `cume`).
9. **Actions touch the words.** The bean lands and the impact throws the sentence up from behind the crest.
10. **Cheat the lamp per shot**, as a film crew does; keep only its side and its colour.

11. **Two colours of light carry the story**: amber waits, violet is answered. The same lamp changes; nobody needs a caption.
12. **Show a window of text as an object**: glass lit from behind in a metal frame, off until its moment. It reads like interface and belongs to the scene.
13. **Interface-like scenes repeat their layout.** If three shots share headline above and cards below, open each at another distance (close on the contact, travel with the
    hits, then the whole; or wide, then push in on the key).

## Traps

- In 9:16 the frame is narrow: visible width = 2 · distance · tan(fov / 2) · 0.5625. Place the camera with `reach(width, fov, aspect)` for every shot that carries words.
- Particles near the lens with few samples come out as squares or dashes: keep them off the lens or raise the samples.
- Paper and other thin sheets have a back: give it its own colour (`gl_FrontFacing`, or a second plane), or the turned sheet looks printed through.
- Iron and other dark metal read as plastic without something to reflect and a lamp that rakes them: add a pane to `room`, vary the roughness, light from the side.

- Reflections of lamps burn the words on glass: roughness 0.95 and `specularIntensity` 0.1 on lit panels.
- Frame 0 is the cover in the feed: light the hero object there, even if it blinks off next.
- Particles that outlive a cut look like dirt: stop them at the cut.

- White or black specks: an invalid pixel in one sample. The lens drops them; if a cluster stays, lower `bumpScale` or that surface's `envMapIntensity`.
- Ghosted discs in the blur: too few samples for the aperture. Lower the aperture before raising samples.
- A smooth silhouette gives a terrain away in close-ups: scatter a thousand loose grains along the crest nearest the camera.
- A pull-back over a large distance must grow by a factor (exponential), not by equal steps, or the whole is revealed in the first third.
- A burnt top edge hides the action: in close-ups cut the lamp to a third.
- Transparent things are sorted by distance, so a light `pool` over a transparent floor changes order while the camera moves and the light jumps. Keep floors, walls and slabs opaque; where one must be transparent,
  give it `renderOrder = -1`.
- A lamp opposite the camera is mirrored into the lens by varnish or glass and burns the words: keep it on the camera's side, higher.
- Things that exist only for their shadow (a window frame, leaves, slats outside the picture) show up when the camera turns to them. Give them `colorWrite: false, depthWrite: false`: they keep the shadow. `blind` does.
- Text that changes inside a custom shader: pass numbers as uniforms. Two materials whose `onBeforeCompile` differs only in a number written into the code share one program.
- **Light ground, brand colours.** A warm sun turns dark green to brown and coral to orange. Paint brand things matt (roughness near 1, no clearcoat, `envMapIntensity` near 0), and whiten the sun as the camera arrives at the
  mark. Then measure, do not trust the eye: `ffmpeg -v error -i out/<id>/gate/<frame>.png -vf crop=20:20:X:Y,scale=1:1 -f rawvideo -pix_fmt rgb24 - | xxd -p` on a lit part, against the brand's hex.
- Captions: `kit/stand.ts` puts words where the picture wants them (`stand(e, shot, aspect, {x, y, depth, width})`). Once in `build`: the camera moves past them. In `at`, with the shot you return: they are held to the lens.
- The curve of the lens bends brand colours: saturated blue goes to cyan as it gets bright, and a coloured fog takes it to violet. Correct the material, not the grade: a deeper base colour, less light on that thing, `fog: false` on it; then measure as above.
- The shadow of a window falls in stripes on smooth things near the camera at 24 samples: `npm run farm <id> -- --samples 24 --res 0.6 --redo 120-200 --redo-samples 60` gives that shot more.
- A press on a phone needs a finger: a pale disc that lands and a ring that opens from it. Without it nobody knows why the button sank.
- Fonts: `loadFaces` refuses a face named like a generic family (`Serif`, `Monospace`). Load the `FontFace` inside `build` before drawing the texture, or it falls back to a serif without an error.
- `npm run check` reads what `words` and `litPanel` write in the scene: size, margins, reading time, contrast, focus. Words you paint on an object yourself (a name on a board) join in with one line, `userData.read` (`kit/scenetext.ts` shows it); without it they are not checked. Words hidden behind a thing are for the eye.
- Words go soft with everything else when the focus is elsewhere: in the shot where they are read, return `focusOn(words, shot)` (`kit/scenetext.ts`) from `at`, or give them the depth of the hero.
- `noise` shows its squares on a large surface: use `normals` with `heights` (`kit/solid.ts`) for sand, plaster, snow.
- `npm run energy` counts moving light and slow camera drift as motion, so for a film with `kit/lens` it only fails a picture that stands still too long. Judge the rests by eye: one held idea at a time.
- The glow is added in light, not on the picture: judge brightness on the final frame.

## Speed

Plan for it: a finish of 600 to 690 frames at 1080p (20 to 24 samples, `--res 0.6`, 4 workers, no GPU) took 22 to 26 minutes. `npm run farm` prints the minutes left; run it in the background.

With a graphics card use `npm run review` and `npm run master`. Without one (a Linux container) WebGL runs in software and one browser uses one core, so render with:
- `npm run peek <id> -- --frames 20,90,140`: stills on one sheet, about 10 s. Use it all the time. `--wordless` hides the words.
- `npm run gate <id> -- --frames …`: the sheet of `direction.md` § 5.
- `npm run farm <id> -- --samples 6 --res 0.4 --step 3`: a motion draft (`draft.mp4`). `--samples 24 --res 0.6`: the finish (`farm.mp4`). They continue where they stopped; after a change
  to the film pass `--fresh`, or `--redo 120-200` when only those frames changed.

`samples`, `res` and `wordless` reach `<Lens>` by themselves; the film's component passes only `build`. Low-poly pieces (`RoundedBoxGeometry` with 2 segments) and a 2048 shadow map cost nothing visible.

## When not

Interface films (use `Plane` and exact UI), people, food and places (ask for footage), and anything whose material you cannot name.
