# What makes the frames rich

Read before building stills. Frame numbers point into the reference films; their images are not shipped (`index.md` § Reference images), and the text says what each one shows. It answers one question: why does a paused frame of a reference look finished, and a paused frame of ours look like a diagram?
Source: nine references and the three proof films of v1.1.0 (farol, recado, serra), compared frame by frame and at 1:1. The owner scored those films 7.5, 7 and 7 out of 10: too plain, artistic quality below the references.

## The difference in one test

**Crop any 600 x 340 px of the frame and look at it at full size.** In the references that crop holds at least one of: a change of tone, a material, or real detail. In the proof films it is one plain colour with a sharp edge.

| Film | Plain colour, % of frame | Soft tone, % of frame |
|-|-|-|
| linear-orbit | 7 | 86 |
| eleven-realtime | 60 | 37 |
| ai-studio-voice | 61 | 30 |
| clerk-agent-metrics | 64 | 25 |
| dot-assistant | 65 | 20 |
| linear-loops | 66 | 28 |
| notion-notetaker | 73 | 16 |
| clerk-userbutton | 73 | 20 |
| notion-calendar-ios | 81 | 10 |
| serra | 76 | 11 |
| recado | 81 | 10 |
| farol | 82 | 11 |

Average of 2 frames per second at 640 x 360. *Plain*: lightness hardly varies within 9 px. *Soft*: it varies without an edge (light, blur, gradient, texture). It describes; it is not a target. A gradient over
everything improves the number and not the film. notion-calendar-ios has our numbers and looks finished, because it pays in exact objects and complete interface.

## Two honest ways to be rich

| | Matter and light | Exactness |
|-|-|-|
| Films | eight of the nine, to different degrees | notion-calendar-ios; the interface parts of dot-assistant and notion-notetaker |
| What carries the frame | a body with a surface, a light with a source, a lens | exact objects, full and believable content, tight spacing |
| What may be empty | the ground | nothing that claims to be a product |
| Fails when | the light is decoration without a source | screens are sketches: one card, one line, three rows |

Choose one as the film's main way. **Flat and sparse is not a third way.** That is where the proof films are.

## Six things the references do in every strong frame

1. **The hero is a thing, not its symbol.** The orb is hundreds of dots with their own focus. The sphere has a light side, a dark band, a bright crack and grain. The creature has fur and wet eyes. The paper has fibres. A spiral is a
   symbol of coffee; a brown rectangle is a symbol of a bag.
2. **Light has a source and lands on something.** Letters turn red and green at their lower edge because light rises from the floor (ai-studio-voice 490). White bar caps spill violet on their neighbours (clerk-agent-metrics 760). If a light
   touches nothing, remove it.
3. **The lens is somewhere.** Something is sharp because something else is not: in one word (ai-studio-voice 150), across a card (760), along a rim (eleven-realtime 400), in front of the hands (dot-assistant 150).
4. **The frame crops.** The subject is cut by one or two edges in the strong shots: half a planet (eleven-realtime 980), a dialog running out of frame (ai-studio-voice 420), slabs, letters, a phone. A complete, centred object with even
   margins is a catalogue picture; keep it for the reveal or the end.
5. **Type and picture touch.** The creature covers two letters (dot-assistant 40), a card sits between two lines of a sentence (ai-studio-voice 1950), text is lit by the scene. Type parked in its own zone makes a poster.
6. **There is a second, quieter layer.** Ticks, dashed guides, dust, labels, echoes, a blurred neighbour. Low contrast, never asked to be read. It gives scale to the first layer.

And one across the film: **distance changes.** Each reference has at least one extreme close-up and one whole view, and the jump between them is large (about 5 times in clerk-userbutton 360).

## What each reference is best at

| Look for | Go to | Frames |
|-|-|-|
| light with colour, falling on type and cards | ai-studio-voice | 150, 290, 490, 1456 |
| a body with a surface; the same matter at three sizes | eleven-realtime | 200, 400, 560, 980 |
| one tactile thing in a flat world; glass over a photograph | dot-assistant | 40, 150, 900 |
| exact flat objects and full interface | notion-calendar-ios | 80, 150, 365 |
| data as a lit landscape | clerk-agent-metrics | 480, 760, 1500 |
| fine technical drawing in the dark | linear-loops | 60, 532, 1300 |
| thickness, edges, blacks | clerk-userbutton | 60, 200, 650 |
| paper, ink, focus | linear-orbit | 100, 400, 620 |
| photograph behind interface | notion-notetaker | 120, 730, 900 |

Each entry's `beats.md` has a **Look** section with the details.

## Why the proof films look plain

| Film | What is there | What a reference would do with the same idea |
|-|-|-|
| farol | a thin grey cone over even dots; a card with a title, a line and one curve | the beam is the only light: it has a hot source, volume and dust, and it **lights the letters and the dots it crosses**. The camera is close to the dots, most of them out of focus. The fault opens a complete monitoring screen, seen from an angle |
| recado | a pale rectangle with a sign and a handle; the lower half of the screen is empty | the sign is an object at night: wood or enamel, cord with weight, shadow on glass, street light behind. The messages glow on that glass. The calendar is a full week with other names in it |
| serra | flat hills, a brown spiral, a brown box | the cup from above with crema, a wet dark surface that reflects a window, steam, one hard side light; hills with haze between layers; paper bag with folds, a printed label and grain |

The ideas are good and the cuts are carried. What is missing is matter, light and distance.

## How to get there

1. **Still before motion.** Build one frame, the strongest of the film, to the end. Put it beside two frames of the chosen reference at the same size, then at 1:1. Do not animate until it holds. Animation does not rescue a plain frame; it moves it.
2. **Decide the matter in the concept.** Add to the sentence: what is it made of, what lights it, from where, how close are we?
3. **Choose how the hero is made, in this order:**
   - *photograph or footage* supplied by the brand: the quickest way to richness, and for food, people and places the only convincing one;
   - *3D render* (Blender) for objects with thickness, reflections or fur;
   - *shader or canvas* for spheres, fluids, paper, fabric, light through dust;
   - *layered SVG and CSS* only for things that really are flat: interface, print, signs. Then exactness is the bar.
   If the right one is not available, change the concept. Do not draw a simplified version of the thing.
4. **Light it once.** One key light with a position; everything in the scene agrees with it: lit side, shaded side, cast shadow, spill on neighbours, tint on type.
5. **Put the lens in.** `kit/plane.tsx` for flat things on a tilted surface (`plane.md`); a blurred foreground piece costs one layer.
6. **Fill what claims to be real.** A screen has a header, a side column, eight or more rows, real names, times, one odd detail.
7. **Finish the surface.** Edge highlight, uneven tone, a little grain (it also hides banding), black that is not 0.

## Before you accept a still

- [ ] Three random 1:1 crops: at least two hold tone, material or detail.
- [ ] I can point to where the light comes from and to what it hits.
- [ ] Something is cut by the frame, or this is the reveal or the end.
- [ ] Something is in front of or behind something else, and I can tell.
- [ ] Type and picture overlap, light each other, or one makes room for the other.
- [ ] Without the text, the frame is still worth looking at.
- [ ] Beside the reference at the same size, it does not look like the draft of it.

Two or more failures: go back to the still.
