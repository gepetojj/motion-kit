# The drawn film: type, interface and light, with no 3D

Most of the best software films in the library are this (`ai-studio-voice`, `eleven-realtime`, `notion-notetaker`, `notion-calendar-ios`, much of `dot-assistant`). It is a first choice, not the cheap one: real type, real screens, sharp at any size, read
by `npm run check`, rendered in seconds, easy to change. Start from `src/starter2d/` (`npm run peek starter2d -- --frames 12,50,68,112`) and `kit/drawn.tsx`.

**Choose it when** the story is something written, sent, moved, counted, answered or approved on a screen, or a claim in words. Most briefs for software are. **Leave it when** the point is weight, matter, a place or a body that a drawing can only
name. A film can also be drawn with one object in it: the drawing stays the world and the object is one shot.

## Whose film is it

A drawn film has only drawing to say whose it is, so it falls easily into somebody else's look. The first full one (v1.5.0, a form builder: white page, black sans, pen drawings) scored 8.7 and "strongly recalled Notion". Half of that was the brand, half was this guide, which called its light manner by that name.

- **Start from the brand's own things, not from a manner**: its ground, its typeface, its strangest colour, the way its product looks when it works, one mark or gesture nobody else has. Write that one trait in the sheet before the routes.
- **When the brand resembles a famous one, lead with the difference.** White ground, black grotesque and thin line drawings belong to a dozen brands. Make the trait only this one has three times bigger than feels polite: it opens the film, does the action, and closes it.
- **The starter's face, colours and marker are examples.** Replace all three. Inter is right only when the brand uses Inter.
- **The test**, on the gate image, for someone who does not know the client: cover the name; whose film is this? If the answer is another brand, the film is not started yet. `whose film` in the sheet asks it, and does not accept another brand's name as the answer.

The three proof films that scored 7 to 7.5 were drawn too. They failed for being **flat and sparse** (`library/look.md`), not for being 2D: a card with a title and one line, centred on a plain colour. What follows is the difference.

## What makes a drawing a film

1. **One large drawing, and a camera over it.** Draw the whole world once, at real places (a week, a thread, a board, a page), then film it: a word as big as the frame turns out to be a heading; the pull-back shows the week it heads. Distances change by 3 to 6 times.
   `cam(f, [[frame, zoom, x, y], …], w, h)` names what it looks at and goes to it in a straight line. Never key the zoom and the centre apart: half-way through a large zoom the subject is out of the frame. For one flight through five places or more, `tour` (same rows): it slows at each and never stops dead. Drift between moves, and come to rest once or twice, where an idea has just landed (`energy` fails a film with no rest).
2. **Exact, complete content.** 12 to 20 believable items with names, times and uneven lengths, one odd one among them. The eye forgives no grey bars here: exactness is the matter of this film. The wide shots need it most: if more than half of the frame is bare ground, come closer or draw more of the world.
3. **Light has a place and a reason.** `LightField` lies under the drawing at the thing that matters, is strong at the opening and at the yes, and almost out while people read. Light over everything, all the time, is a wallpaper.
   **A flat white or flat coloured brand has no light field.** Then the event is a colour: say which one, where it lands, and what goes pale at that moment. That is a full answer to `light`.
4. **Weight.** What moves is lifted (`lift(u)`: the shadow moves away and softens as it rises), travels on an arc, leans a little into the way it goes, lands, and leaves an empty place behind. Nothing slides at the same height as the page.
5. **Focus.** `focusBlur`: what is read is sharp, neighbours soften with distance, in the close shots only. In the wide shot everything is sharp.
6. **The frame cuts.** Letters, columns and cards leave on two sides. A whole centred card is for the end.
7. **Type is a thing in the scene.** The headline is a part of the drawing (a heading, a name, a time), or touches it. Not a caption over a background.
8. **One event for each shot, and the colour of the brand is the answer.** It arrives once, when the thing is settled, on the thing itself.
9. `Grain` last, on tinted, coloured and dark grounds. On white it does nothing (overlay) or dirties the page (multiply): leave it out, and let the matter be in the strokes, the edges and the type.
10. **A hand, when the brand has one.** `kit/hand.tsx`: `Marker` (streaks, darker edge, dry at its end), `Pen` (ticks, circles, underlines, signatures), `dots()` (a printed half-tone) and `Ink`, the brand's own illustration drawn on along its line
   (`python scripts/ink.py drawing.png public/<id>/drawing.png`). It does the action (marks, strikes, counts, signs), it does not decorate. In macro its streaks are the matter of the film.
11. **A shape can become another**: a stroke opens into a letter, a bar into the logo. `kit/drawing.ts`: `resample` both outlines to the same number of points, `align` them, then `mixP`, drawn with `pathOf`. One at a time; hand over to the real letter only when the shapes match.
    When the first shape is larger than the picture (half of the screen becomes a flag), `align` cannot pair them: write by hand where each corner starts, let the edges arrive first, and open a notch last (`flagNow` in `evals/films/wise/film.tsx`).
12. **Two colours can be two places.** For a brand that always shows two colours together, `TwoSides` (`kit/drawn.tsx`) draws the world once for each side of a limit; a word or an object changes colour exactly where it crosses. The limit is then an actor: it bends, cuts (`cutBy`), multiplies, tilts. It is for a story about here and there, before and after, mine and yours; without one it is a split screen. Worked example: `evals/films/wise`.
13. **Something round that rolls** touches the ground with its real edge (`reach`) and turns as far as it travels: `rot = distance / radius`. A coin that slides is a sticker.

14. **The next scene is born inside this one.** `Through` (`kit/drawn.tsx`): the outline of a thing on screen grows until it is the picture, a rim of its colour ahead of it.
    `<Through f={f} at={180} outline={BODY} x={1150} y={520} from={1} rim="#5a45ff" w={1920} h={1080}><Next/></Through>`: `outline` is drawn around (0, 0), `from` its scale on that frame, so the thing itself opens; leave the old scene below for `dur` frames and list `[180, 200]` in `TRANSITIONS`. It is the film's own shape and has a reason to open
    (the one who knows, the button that was pressed); a circle from the middle is a slide effect. With another shape or point each time it can carry a whole film; the same one three times is a tic.

Two ways to hold attention, do not mix them (`library/patterns.md`): **light moves over a dark or tinted ground**, or **the ground is flat and exact**, and timing, matched cuts and one colour do the work. They say how it moves, never how it looks: the look is the brand's.

**Rhythm.** Most light references have a still camera. For a light film whose camera travels, `LIKE = 'linear-orbit'` (light paper, always moving); against `notion-calendar-ios` or `dot-assistant` it fails `energy` for being busy.

## A thing that is sold, drawn

A bottle, a pen or a shoe does not need 3D to be the hero. Ask what it *does*: if that is a line, a mark, a colour, a fold or a count, drawing shows it better; if it is weight, matter or how light goes through it, make a stage (`product.md`).

- **Draw it to its real sizes.** Collect them (maker's page, press kit) and let one unit of the drawing be a tenth of a millimetre. Then its parts, what it makes and the hand-held camera all agree, and a macro stays true.
- **In parts, back to front**: body, what is inside, edge, highlight, print. What is transparent shows what lies behind it, a little displaced; two long highlights of different width say "round" and "clear". One soft contact shadow; it moves away when the thing is lifted.
- **The macro lives on a real detail** (the ball of the tip, the moulding line, the hole in the cap), never on an enlarged outline.
- **It leaves a trace of its use**: the ink goes down as the line gets longer, the box empties, the sole wears. That one value drives the film.
- **Change the point of view at least once.** Everything seen from straight above for the whole film was what two reviewers out of three disliked. Lay it, stand it, look along it, cut it in half.
- **If it writes**: keep the strokes in one table with a start and an end frame, and take the line, the tip and the level of ink from it. The kit has no single-line fonts; a public-domain one (Hershey) or strokes drawn by hand will do, with a small turn, size and shift of its own for every letter. Count reading time from when a line is written, not from its first letter.

## One shot in 3D

A drawn film may have one shot in which a thing gains a body, for two to five seconds. It needs a reason a drawing cannot give: it is seen from behind, things pass in front of it and back, it has weight. Write that reason in the sheet; without it, stay flat. Two such shots and it is another film (`stage3d.md`).

`kit/insert.tsx`: `Insert` is a transparent canvas laid over the drawing, so the ground, the type and the grain stay the film's own.

```tsx
const build = (r) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);
  daylight(scene, r, {rim: '#ff7ad9', shadow: '#07031a'});        // the lamp above left, as in `lift`; shadows in the darkest ink of the film
  const toy = new THREE.Mesh(thick(BODY), plastic('#5a45ff')); toy.castShadow = true; scene.add(toy);   // the same outline as on the page before
  return {scene, camera, at: (f) => {toy.position.y = 1.15; toy.rotation.y = (f - 780) * 0.06; camera.position.set(0, 1.9, 8); camera.lookAt(0, 1, 0);}};
};
<Insert build={build} frame={f}/>
```

- **The same thing, thicker.** Its outline, colours and face are the drawing's. It comes in facing the camera, where the drawing left it, and turns only then; it goes out the same way.
- **The same colours.** No tone mapping, no glow, no lens blur: brand colours as saturated as on the page. Compare a still before and after the cut; if the body looks grey or washed, change the light, never the colour.
- **The same time.** It moves by `kit/play.ts` (`jump`, `pop`) and on the same beats as the rest. A small lens (27 degrees) and a camera that barely moves.
- **Words stay in HTML**, over or under the canvas: `check` reads them. Mount `Insert` only for its shot; for the review it costs about as much as a drawn frame.

## Endings to look at

The end is where most first cuts are weakest. The brand sheets here have their logos blanked, so look at these, which are whole:
`template/gate/drawn/light-4-leafmark-end.jpg` (the line drawn in the first second runs out of the page and the name stands on it; the page and the shelf are still there), `template/gate/interface/pix-5-fim.jpg`, and the last tiles of `evals/films/{leafmark,spark,domino,cume,compasso}/sheet.jpg`. In all of them the name arrives by the action of the film, on a
ground that is still its world, and holds a second or more.

## Characters

The first drawn film scored 10 had 28 of them. What carried it was not that they were cute. Take the reason, not the crowd:

- **The feeling needed a face.** The brief was a room afraid of a question. Fear, relief, pride and being the one who dares cannot be shown by a card. **No feeling in the brief, no characters**: a tool that files, sends, counts or approves is told better by the thing itself, and a mascot beside it is a sticker. **People in the story are not yet characters**: when what matters is what they do (two friends who swap money), their names and their things tell it.
- **They were the brand's own shapes**: whoever answered became the shape of the answer, and one of them became the "!" of the logo. If the body could be moved to a competitor's film, it is the wrong body.
- **There was one to follow**, seen in the first second, who wants the opposite of what happens to them, and who does the last action of the film. The others react to that one.
- **They did the work of the film**: hid, answered, stacked up as the chart, ran, won. No scene had them waving beside a text.

One of the three routes may have them; never all three, and never because the last film did. In the sheet they are a row of `## World` with "Carries words: no", and `carrier` says what they do.

`kit/character.tsx` gives the life and leaves the drawing to you: `Character` takes your outline (`body`), where its face goes, its colour and a pose (`look`, `lid`, `wide`, `mouth`, `duck`, `stretch`, `lean`, `up`), and can turn into another outline (`into`, `u`). `kit/play.ts` moves it.
- **The product already draws them** (an avatar made from a name, a mascot with a style sheet): do not bend `Character` to look like it. Take the shapes, the colours and the rule from the product's code or brand page, write them as outlines and a few moods in `src/<id>/art.tsx`, and use `kit/play.ts` for the life. Then the rule itself may be the film: a name typed letter by letter that changes the body at every letter was scored 10.
- **The look first.** Eyes on the thing that matters, before the body moves. A crowd that looks at one place tells the viewer where to look.
- **Not together.** Each has its own delay, blink and height (`rand(i)`); on a beat they share the pulse and not the frame.
- **Before and after**: `jump` squashes before the leap and at the landing. Eyes and a small duck are enough most of the time.
- Two or three silhouettes and one accessory each make a crowd; rows overlap, the front one is cut by the frame.
- `evals/films/kahoot` is a worked example (its `draw.tsx` is older than the kit's `Character`).

## Traps

- **Typed text** changes at every letter, and `check` reads each state as a new text. Put `data-id="question"` on the element (`data-line` on a sentence set word by word): it is then one text for its whole life.
- **Many messages at once** (six questions that pour in within two seconds) are seen, not read through: `data-skim` asks for half a second of each. Only when the point is that they are many; the sentence that tells the story keeps its reading time.
- **Measuring text**: `if (!useFonts([FACE])) return null;` first. Before that, `measure` sees the fallback face and everything placed after it is wrong.
- **Words on a canvas** (a hand's writing, `Ink`) are not read by `check` in a drawn film: lay the same words over them in HTML with `color: transparent` and `data-line`, at the same place, for the frames in which they can be read. The contrast is taken from the pixels underneath, so it stays honest.
- **Strokes**: no group `opacity` over `Marker` or `Pen`, no blur past the edge of an SVG (`build.md` § Traps). Both draw pieces in the wrong place, and the first is seen only by looking.
- **A 3D route** compared beside a drawn one may stay in the film's folder: only what `film.tsx` imports decides how it is rendered.
- **A quick draft**: `npm run farm <id> -- --step 2 --samples 1 --res 0.5` (`--res` is the size of the picture in a film with no 3D: half size here). `npm run review` is every frame at full size: keep it for a version worth reviewing.

## The weak version

A white page with black type that any software brand could sign; a card in the centre over a gradient; three feature cards in a row; an icon standing for the thing; captions explaining what is on screen; every element fading up; glass panels; the same distance all through; light that means nothing.

## Before animating

Copy `src/starter2d/look.md`, fill it in, `npm run gate <id> -- --frames <three>`: the bar row shows finished drawn films made with this skill. They are for comparing, never for a film. When a reference film is at hand, put one of its frames beside them too. Three of the light ones are one film (`evals/films/leafmark`), the other is the starter: compare density, edges and light, not manner. A film that looks like either is not yet its own. Answer
**whose film** · **carrier** · **light** (where does it lie, and why there) · **layers** (what is lifted, what is soft) · **crop** · **real content** · **type and picture** (what does the type do in the scene) · **crops 1:1** · **beside the bar** · **the end**.

`Ground: light`, `colour` (a saturated brand colour) or `dark` in the sheet chooses the bar images.

Then `npm run review`, `check` (it reads every word here: no fail is accepted), `jumps`, `energy`, a fresh reviewer, `npm run master <id>`, which asks for the sheet first.
