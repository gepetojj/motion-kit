# Direction: the idea before the devices

Read this after the story is written and before any reference is chosen. A film assembled from a reference's devices looks like the
reference. A film with its own idea can borrow a curve from anywhere and still be its own.

## 1. The concept

One sentence that says what the viewer looks at and why it means the product: **a thing, and what happens to it**. It comes from the brief
(the product's name, its place of use, the moment it saves), never from the library. Say its matter in the same breath: **what it is made of,
what lights it, from where, and how close we are.** A concept without matter comes out as a diagram.

> Farol, monitoring: services as ivory dominoes on dark stone, lit only by a low turning lamp behind them; it finds the first one leaning, before it
> touches the next; from above, the trail writes the name and the lamp is its full stop.
> Recado, a receptionist on WhatsApp: the sign on the door; it says closed, becomes the message, the booking, and comes back open.
> Serra Alta, coffee: one circle; the sun over the farm, the cup from above, the seal on the bag.

Before writing it, answer three questions about the brief. The concept must answer all three:
1. What is hard to show here, and what form solves it?
2. What does the viewer ask at each act, and which act answers?
3. Which one rule or object do they learn in the first 5 seconds?

It passes when all four hold:
- **Only this brand.** Put a competitor's name on it. If it still works, it is a style, not a concept.
- **It can be drawn.** A stranger can sketch it from the sentence.
- **It carries the cuts.** The thing takes the eye through every scene change, so transitions come from the idea.
- **It ends as the beginning, changed.** The last scene is made of the first one's object.

**From a real brand** (what `spark` did, in this order):
0. A site is not a brief. Write the brief it lacks before any concept: one person, the hour, the place and what lies around them, the one event with its real details
   (who writes what, at what time, what happens next), the three lines on screen, format and length. In two tests of the same version, the film from a brief with those details
   scored 8.5 and the one drawn from a site without them 7.
1. Read the site *and* the product's documentation. When the brief promises more than they do, keep the promise that is true and turn the limit into a scene
   (the one control that waits for a person). Tell the user what you changed and where you read it.
2. Look for the concept in the product's verbs and the brand's name: two verbs that are one gesture of one thing, and what that gesture gives off.
3. Look at the logo as an object, and save it for the end: the last shot answers a question the film raised (who was doing all this?).
   Building the logo out of the film's object is one good end, and the last two films that scored 10 both had it. It is not the rule: when the logo has no kinship with the object, or your last film ended so, end on the object at rest with the name beside it, on the person who got what they wanted, or on the first shot seen again, changed.
4. Take the interface's words from the brand's own demos, and list for the user every number, name and third-party brand on screen.

**Then the kind of film, by what the brief has.** All are held to the same bar (§ 5). None is the default, and **3D is never one**: the owner's standing note, given twice, is that it fits some ideas and must not become how every film is made.

| The brief has | Kind of film | Read |
|-|-|-|
| something written, sent, moved, counted, approved; a claim, a date, an announcement | **drawn**: type, interface and light, no 3D | `drawn.md` |
| a screen whose parts are the story (a button, a tile, a dashboard), where thickness and lamp say something | **interface under a lens** (3D) | `interface.md` |
| a place, an hour, a body, a physical product, a name that is a thing | **a stage** of objects (3D) | `stage3d.md` |
| a drawing, and one moment that no drawing can show | drawn, with a single object for that moment | both |

3D has to be earned by the idea. Finish this sentence with the picture in view: "in the still of the drawn route, one cannot see that ___". Weight, a fall, matter, a place, a body: good answers. "It is richer, more premium, more like the examples" is not one.
A brand's logo that could be an object is not one either: most logos could. When a user makes several films, look at the last two: if both were 3D, start from the drawn route.

## 2. Three routes, as stills

Write three concepts that differ in the thing itself, not in colour or type; **at least one is drawn**, and it is a film you would be willing to make, not a straw man. Build each as a small composition `<id>-a`, `<id>-b`, `<id>-c` with **two real stills**: the turn and the
end. `npm run routes <id> -- --stills a:12,60 --stills b:20,70 --stills c:8,55` puts them at the same height, a row each, in `out/<id>/routes.jpg`. Each route is a composition named `<id>-a`, `<id>-b`; the one you already built joins with one line, `export const FILM_A = {...FILM, id: '<id>-a'}`, added to `FILMS`. Spend the same effort on each: half an hour on the drawn one, not a rectangle with a title.
Show the user that sheet, each route with its sentence, and say which you recommend and why.

Ask which one to build. When nobody can answer (a batch run, or the user said "go ahead"), still write the three in `look.md` § Routes and draw **two of them, the drawn one included**. A sentence always loses to a picture: when only the favourite is built, nothing was compared. Hand the sheet over
with the film, so that the user sees what was not chosen. When the user brings their own concept, write `Concept given: <their words>` and build that one only.
A 3D film also needs its `Why 3D:` line, naming the drawn route and what its still could not show. The gate, `farm` and `master` ask for all this.

## 3. Then the references

Now read `library/patterns.md` and `library/index.md`, and choose what the concept needs:

| From the library | Never from the library |
|-|-|
| curves, durations, distances, blur, cadence | the concept, the hero object |
| type proportions between roles | the palette (it is the brand's) |
| a device that does a job the concept already has | a sequence of three or more devices in the reference's own order |
| the rhythm profile (`LIKE` in `timing.ts`) | layouts, copy, characters, interface |

Then write the shot list. Its last column is **what crosses the cut**: the carrier (agent, object, movement, neighbour, click, or nothing on
purpose), its direction and its speed (`library/patterns.md` § How scenes hand over). A cut with that cell empty is not designed yet.

| Shot | Frames | What the viewer sees | Question it answers | What crosses the cut out of it |
|-|-|-|-|-|

**For a drawn film, the sheet is `src/starter2d/look.md`** (`drawn.md`). **For a film of interface under a lens, it is `src/starterui/look.md`** (`interface.md`): the thing that travels, the light, the distances, the real content.

**For a stage, first the world, in `src/<id>/look.md`** (copy `src/starter3d/look.md`). The commonest failure is a world with one kind of thing in it: slabs that
carry sentences, seen from the front, at one distance. It scored 7 with a good idea and good words, because the words did all the acting. So:
- **Four different things or more**, each of its own matter and with its own action; three of them act without words. "One object, repeated" (`stage3d.md`) is the hero,
  not the whole world: around it there is what touches it, what holds it, what it leaves behind.
- **Three distances or more, one of them a macro** where the matter fills the frame and no word is the subject. Neighbouring shots never share distance and side.
- **Cover the words** in every still of the sheet. If nothing is happening, the shot is a caption: give the object the verb.

Mark the shot where reading peaks and the relief after it, and the two or three moments that hit hardest (a track made later will mark them, `sound.md`).

Name **one reference for rhythm** and at most two more for devices. Do not mix the two schools of `patterns.md` in one film.

## 4. The look, from the brand

- **First, the trait only this brand has**: a colour nobody else would dare, a letter shape, a gesture of the product, a way of drawing. Name it in one line and let it do the action of the film. With the name covered, someone who knows the market should say this brand and no other.
  A famous look (Notion's white page, Linear's dark, Clerk's cards, AI Studio's light) that the brand happens to resemble is a reason to push that trait harder.
- **Ground**: the brand's own. Dark, light and coloured grounds are all right; what matters is one ground logic for the whole film.
  `makeTheme({ground, ink, accent})` derives every surface, border and caption colour from it.
- **One accent**, and the job it does (Farol: only the fault is amber).
- **Type**: the brand's face, two weights at most. Inter ships with the template as a stand-in, not as a choice.
- **What it is not**: two things this film leaves out on purpose. Never leave out matter, light or distance.

## 5. The hero still: the gate before animation

**A drawn film**: the same `npm run gate`, against frames of finished drawn films, with the nine answers of `drawn.md` § Before animating.

**A film of interface under a lens**: the same `npm run gate`, against its own bar and with its own eight answers (`interface.md` § Before animating).

**A stage**: `npm run gate <id> -- --frames <three frames>` puts three of your stills beside films that scored 9.5, the same stills without their words, and 1:1 crops, in
`out/<id>/gate.jpg`. Open it, answer the Hero list of `look.md` with what you see, and fix every no before animating:
- **light**: a hard-edged shadow crosses the picture, from a lamp with a side and a place. Things that glow are not light: if everything glows, nothing is lit.
- **layers**: something in front and something behind, out of focus. **crop**: the hero is bigger than the frame.
- **second layer**: small quiet detail (engraving, screws, dust, a worn edge) on what would be a plain ground. A third of the frame empty is a no.
- **wordless**: the second row is still a picture you would stop at. **crops 1:1**: each shows matter, not a gradient; metal reads as metal.
- **beside the bar**: as much to look at as the bar row. A logo on an empty dark ground at the end is a no, in every kind of film, even when the logo has thickness: the end stays in the film's world and is made of its matter (`drawn.md` § Endings to look at). Put the end card among the stills of the gate and look at it small (bottom row): say what each thing in it is. A thing you cannot name there is a blot: unfold it, enlarge it or take it out.

`npm run farm` refuses the finish until the sheet is filled in. `--skip-look` exists for technical renders; using it for a delivery is reported to the user.

**Any film**: build the film's strongest frame to the end, at full size. Put it beside two frames of the chosen reference at the same size (no video at hand: beside the bar images, `library/index.md` § Reference images), then compare 1:1 crops, and go
through the checklist in `library/look.md` § Before you accept a still. **Nothing is animated until the still holds.** Show the user that comparison.

- Choose how the hero is made by what it is: supplied photograph or footage; the interface itself, drawn (`drawn.md`) or under a lens (`interface.md`); a real 3D stage (`stage3d.md`) or a Blender render; a shader or canvas surface;
  drawing for things that are flat (interface, type, print, signs). If the right one is not available, change the concept, not the finish.
- One excellent visual idea carried through the film beats three thin ones.
- Calibration, from the owner: `evals/films/spark` scored 10 out of 10, `domino` and `cume` 9.5, because light, shadow and lens *tell* the idea instead of decorating it. They are all 3D because the skill had no strong drawn start when they were made; that is history, not advice. The low end: `evals/films/farol`, `recado` and `serra` passed every automatic check and scored 7.5, 7 and 7 out of 10, "bland, well below
  the references". A later 3D film with a good idea scored 7: one kind of slab with text on it, one frontal distance, glow in place of shadow, plain floor. A still that looks like those does not pass.

## 6. Too close?

Before animating, put the stills beside the chosen reference's sheet, or its `beats.md`. Change the film when two of these are true: same ground and accent
family, same hero object, same order of devices, same layout of type, same end card. In doubt, cover the logo and ask whose film it is.
