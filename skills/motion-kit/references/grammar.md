# Grammar: how a film holds together

What made the reference read as one gesture for 92 seconds, written as rules for a new film. Values are in the library entries; this file
is the structure. Its examples are dark films; on a light ground read "black" as the ground and "light event" as a change of colour or scale. The arc is
one good order, not the only one: `library/patterns.md` has four more.

## Arc

| Act | Job | Length (of a 60–90 s film) | Ends with |
|-|-|-|-|
| Hook | one surprising word, question or image on black; something alive from frame 0 | 2–5 s (ai-studio-voice: ~2 s; scale with film length) | the hero object exists |
| Headline | the claim, physically big | 4–7 s | a light event (wash or flash) |
| "Let's see" | a one-line promise of proof, over a living object | 2–4 s | a shape cut into the first demo |
| Demos (2–4) | each opens with a big chapter phrase and ends with the result playing; each is harder or more impressive than the last | 10–20 s each | the result, then a chapter transition |
| Proof | the hero object doing the job, at length, with the words in time | 7–12 s | a light event that clears the frame |
| Call to action | one calm title on black | 2–3 s | a hard cut |
| Address | small, grey, settling | 3–4 s | a cut to black |

Shorter films keep the order and drop demos: a 20 s film is hook, headline, one demo, address.

**Hand-over.** Something crosses every cut: choose what, in which direction and how fast (`library/patterns.md` § How scenes hand over).

**Rhythm.** Shots of 2–4 s, never a frozen frame. A short breath (6–15 frames of calm) before each chapter title. Faster in the middle,
slower at the end: the energy peaks in the last demo or the proof, and the call to action is the calmest moment of the film.

## Continuity: one gesture, not a slideshow

Every scene change uses one of these. The viewer's eye must have something to follow across the change.

| Device | How it works | When |
|-|-|-|
| **Shape cut** | an object becomes the next scene's object: a waveform becomes a circle becomes a button; a button becomes a bar becomes a card. Position and size carry across; colour and content change | between two scenes that share a subject; the strongest device, use it most |
| **Colour wash** | the frame blurs and brightens to an almost flat light field over ~15–20 frames; the next scene comes out of the blur | between acts |
| **White flash** | 2–3 frames of near-white; the next scene starts out of focus | a hard content change at the climax of a move |
| **Zoom through** | the camera pushes into an object (a button, the counter of a letter) and comes out in the next scene | from a title into a chapter, from a control into its result |
| **Title becomes label** | a chapter title shrinks and settles as the UI's own label while the UI appears under it | a chapter title leading into an interface |
| **Stack and slide** | the new item rises from the bottom, the previous one rises out and darkens | a sequence of results or options |
| **Exit carries the cut** | the last move of a scene (an object rising out, blurred) continues for a few frames into the next scene | soft link across a hard cut |
| **Motion-matched cut** | the outgoing shot speeds up for 4 to 8 frames at 24 fps, the cut lands at top speed, the next shot continues the same way and settles in 6 to 8 frames (notion-notetaker 480–490); `matchedCut` in `match.ts` | a hard cut nobody feels, between flat scenes |
| **Defocus out** | everything defocuses for ~6 frames, then a hard cut | a quiet end to a demo |
| **Cut on the beat** | both shots drift at constant speed and the cut lands on the music's grid (clerk-agent-metrics, 120 BPM) | macro shots of one object |
| **Hard cut on black** | the frame is near-black at the cut, or the cut lands on a new word on black | only at near-black or into a calm title |

A cut with none of these (a layout replaced by an unrelated layout) is a continuity break. The review flags every one.

## Threads that run through the film

- **The hero object returns.** One object (the orb) opens the film, appears inside the demos, and carries the proof. Give the product one
  such object: a shape, a chat bubble, a waveform, a card.
- **Colour per chapter.** Each act has its colour; the light events change it. The viewer feels the chapter change before reading it.
- **One accent word per phrase.** In a title, one word carries the colour or gradient ("thousands of voices" in green). Never two.
- **Type scales by role.** Hook word, chapter title, UI label and caption keep their sizes across the film (ratio ~1.5 between roles).
- **The cursor is one character.** Same look, same speed of glide, same press, whenever a person acts.

## Beginning, middle, end

- **Beginning.** Alive at frame 0 (light rising, particles, a word already arriving). Black first, then light. The first 3 s answer "what
  is this about" with one word or one question.
- **Middle.** Each demo = chapter phrase (big type) → the interface doing one obvious thing → the result playing. Escalate: a second demo
  is bigger, faster or more surprising than the first.
- **End.** After the proof, everything gets calmer and smaller: a still title, then a small address that settles in scale, then black.
  Never an end card with logo, slogan and URL stacked and static.

## One idea per frame

At any moment one thing is read. Depth of field, dimmed neighbours, a vertical luminance mask, karaoke grey and blur hide the rest. Two
things competing for the eye (a title and a moving UI at full brightness) is the commonest way to look generated.

## Fitting a reference to a different length

The library's films are long (ai-studio-voice is 92 s). A 20–30 s film keeps the arc and the device timings (a word rise, a wash, a
flash take the same frames at any length) and drops scenes: one demo instead of three, the proof merged with the demo's last beat.
Never speed devices up to fit; cut a scene instead.
