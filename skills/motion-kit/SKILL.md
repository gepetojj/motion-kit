---
name: motion-kit
description: "Use when the user wants a motion graphics video (launch film, feature demo, product promo, explainer, teaser) made or improved in Remotion at the level of top product launch films, even from a vague request such as 'make a nice video of X like Google's launch videos'; when they want a reference video studied, cloned or added to the style library; or when they name motion-kit. Also for vertical, square and campaign cuts, and for products with no screen to show."
license: Motion Kit License 1.0 (free for personal and commercial use, credit when the skill itself is part of a product). Full terms in LICENSE.txt
compatibility: Needs Node.js 22.6+, ffmpeg and a Chromium that Remotion can run (downloaded on first render). The study tools need Python 3 with numpy, scipy, pillow and opencv. Made for coding agents with a shell and image viewing.
metadata:
  author: gepetojj
  version: "1.8.0"
---

# Motion Kit

Makes original motion films at the quality of the references in its library. The library holds frame-accurate studies of real launch
films. A new film takes its **idea from the user's brief**, its **look from the user's brand** and its **motion values from the references**: how
things move is measured, what the film is about is not. Above the Floor, you are the director.

The films themselves are not shipped, only what was measured on them. When the video is at hand, `scripts/study/refimages.py` rebuilds the reference frames and sheets; when it is not, `library/index.md` § Reference images says what to
compare with instead. Read "beside the reference" that way everywhere.

Paths: `<skill>` is this skill's folder. `<skill>/template` is the Remotion project to start from (with the kit in `src/kit`),
`<skill>/scripts/study` the Python measurement and review tools (catalogue: `references/tools.md`), `<skill>/scripts/examples` worked
fitters from past studies, `<skill>/references` the method and the library.

## The Floor

Binds every run of every verb. None of it is waivable.

1. **Every frame is a pure function of the frame number.** No CSS transitions or animations, no timers, no unseeded randomness, no state
   carried between frames. Curves are keyframe tables (`key()`, `at()` in the kit).
2. **Motion values come from a reference; the idea never does.** A curve, duration, distance, blur or delay is copied from a library entry's
   measurements, or from something you measured, with a comment naming its source (`// lib ai-studio-voice: word rise`). One you had to invent
   carries `// invented: <why>`, and the review lists them. The concept, hero object, palette and copy come from the brief and the brand
   (`direction.md`); a film whose sequence of devices follows one reference's order is a copy, and is redone.
3. **One ground logic, the brand's.** Dark, light or coloured, the ground is the brand's own and holds for the whole film; it changes only as
   an event. On a dark ground light rises at a turn and recedes; on a light one, shape, scale and colour do that work. Every colour comes from
   one theme (`kit/theme.tsx`). Without a brand, choose the ground for the concept and say why; near-black is one option, not the default.
4. **One focus per frame.** At any moment one thing is read. Everything else is dark, small or out of focus (depth of field, dimmed
   neighbours, karaoke grey).
5. **Scenes connect.** Every scene change is a continuity device from `grammar.md`, carried by the concept's own object where it can be (shape
   cut, zoom through, motion-matched cut, title becoming a label, wash, flash). A hard cut is right when both sides move in the same direction and
   speed, or when it lands on the beat the film is built on. A cut to an unrelated layout with neither is a break.
6. **Type is sharp in motion.** Kinetic words rise in and light up; they do not get shutter motion blur, and captions are not a generic
   fade-blur-rise. Blur on type is focus blur (entering, leaving, depth), at the values the reference measured.
7. **The user's truth only.** Their product, their copy, their fonts and brand. Never a metric, quote, logo or customer they did not give.
   Reference assets (Google Sans, Google's UI, the reference's copy) are study material and never ship in an original film.
8. **Render traps are closed.** SVG filters carry `colorInterpolationFilters="sRGB"`; gradient-filled text uses HTML with `mask-image`, never
   SVG text with a gradient fill inside a transformed container; light text on dark gets `WebkitFontSmoothing: 'antialiased'` (then check its
   ink); a canvas layer never depends on a mode that skips `getContext`. (`build.md` § Traps)
9. **Done means seen, and measured.** Before handing back, in every format delivered: a full-length contact sheet looked at, a
   consecutive-frame strip of every transition, and `npm run check`, `jumps` and `energy` passing. No number counts as seen, and a film that
   passes them all can still be ugly. Nothing is reported done that was not checked in this session.
10. **The machine stays up.** At most 3 agents at once, 1 render at a time, at most 2 Python processes under `nice`, frames read in sequence and never a whole
    video in memory, no background process left behind.

## Verbs

| Call | Does | Read first |
|-|-|-|
| `/motion-kit <brief>` | the create flow below: a new original film | this file, then the files it names |
| `/motion-kit improve <path>` | raises an existing film to the bar: diagnose against a reference, fix, re-review | `review.md`, then the create files for what is wrong |
| `/motion-kit review <render.mp4>` | a written review against the Floor and the chosen reference, with frame numbers | `review.md` |
| `/motion-kit study <video>` | measures a reference and writes a library entry (no clone) | `study.md`, `plates.md` (footage or 3D in it), `tools.md` |
| `/motion-kit clone <video>` | frame-accurate clone, section by section, then the library entry from it | `study.md`, `clone.md`, `plates.md`, `tools.md` |
| `/motion-kit library` | lists the references, what each is good for, and its devices | `library/index.md` |

A request to "learn", "study", "incorporate" or "add" a video is `study`; to "copy", "replicate" or "make the same" is `clone` (private,
never published). Anything that asks for a new video is the create flow, however it is worded.

## The create flow

0. **Pre-flight.** Read the project before asking anything: brand tokens, fonts and their licences, existing compositions, product
   screenshots, `package.json`. The tools in `scripts/study` need Python with numpy, scipy, pillow and opencv
   (`python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless`). Read `<skill>/references/library/index.md`.
1. **Ask once** (`brief.md`). One message with the four questions, even on a five-word prompt. Skipped answers are inferred and stated in
   one line. Facts are never inferred.
2. **Story** (`brief.md`, `grammar.md`). The one-sentence story, the arc (hook, headline, "let's see", demos that escalate, proof, call
   to action, address), and the beat map in frames. Every scene earns its place by moving the sentence forward.
3. **Direction** (`direction.md`). The concept in one sentence, the kind of film the idea asks for (drawn, interface under a lens, a stage of objects; **3D is never the default**), then three routes, at least one with no 3D, compared as real stills (`npm run routes`), and **the user picks one**. Only then read
   `library/patterns.md` and `library/index.md`: one reference for rhythm, at most two more for devices, each device with the reference frame
   range it comes from. Then **the hero still**: one frame, finished, beside the reference (`direction.md` § 5, `library/look.md`); nothing is animated until it holds.
   In every film the routes, the world, the distances and the hero are settled in `src/<id>/look.md` against `npm run gate`, with the drawn route beside the 3D one, the reason when 3D wins, and what a fresh eye found in the draft; the finished render refuses to start without it.
   Write the shot list with what crosses each cut (`direction.md` § 3). Mark each element **built** or **plate** (live footage, rendered 3D or a character; `plates.md`): plates are never faked,
   so ask the user for the footage or render with a shot spec, and put a labelled slate in its place until it arrives.
4. **Load** for the build (one file per read: several printed together come back cut): `grammar.md`, `camera.md`, `motion.md`, `light-color.md`, `type.md`, `ui.md`, `effects.md` (the parts the
   scenes use), `build.md`, `drawn.md` (type, interface and light with no 3D), `interface.md` (screens as lit objects), `plane.md` (a screen filmed as a tilted object), `stage3d.md` (a real object with light, shadow and lens), `product.md` (a thing that is sold, from shop photographs), `loop.md` (it runs for ever beside a form or a headline), `sound.md` (only when the user wants sound), `plates.md` (footage or 3D), `campaign.md` (it will be posted or
   sponsored, or needs more than one format), and the chosen entries' `beats.md` and `measurements.md`.
5. **The Picks block**, once, the user's window to redirect:

```markdown
**Motion Kit · v1.8.0**
- **Story** · <one sentence>
- **Concept** · <the thing, and what happens to it> · <drawn, interface or stage; if 3D, what the drawn route could not show>
- **Format** · <first format and size> at 30 fps, <N> s, <other formats and versions>
- **Reference** · rhythm: <entry>; devices: <entries>
- **Arc** · hook 0–90 · headline 90–210 · let's see 210–300 · demo 1 … · CTA … · address …
- **Devices** · scene → device (reference frames): e.g. hook → dot orb forms from rising particles (ai 0–130); headline → colour wash
  into a giant word that shrinks to a label (ai 130–223) …
- **Look** · ground, ink and accent (the brand's), what the accent is for, fonts (licence confirmed), what the film leaves out
- **Material** · real: … · built: … · plates (footage, 3D) and who supplies them: … · absent: …
```

6. **Build** (`build.md`). Copy `<skill>/template` into the project (or reuse the project's Remotion setup), then:
   1. **Stills first.** Build each scene's key frame and render it with `npm run stills` (3D: `npm run peek`). Put each still beside its reference frame
      (`scripts/study/pairsheet.py`) and look: scale, density, contrast, type size. Fix until each holds as a poster of its own, as finished as
      the reference and not mistakable for it.
   2. **Motion.** Animate with the kit and the reference's tables. Keep the timeline in `src/<id>/timing.ts`: beats as frames, `STILLS`,
      `CUTS` (planned hard cuts), `STEPS` (designed one-frame changes), `TRANSITIONS` (frame ranges of washes and morphs) and `LIKE` (the reference
      whose rhythm it is judged by).
   3. **Review cut.** `npm run review <id>`, then `npm run check <id>` (can it be read), `npm run jumps <id>`, `npm run energy <id>` (rhythm) and `npm run cuts <id>` (both sides of every cut, to look at).
7. **Review** (`review.md`). Run the full checklist: contact sheet beside the reference's, a strip of every transition, the invented-number
   list, and two fresh-context reviewers given the brief in `review.md`. Fix what they find. The second pass reviews a new render.
8. **Sound is not part of the film.** It is delivered silent. If the user wants music, effects or a voice, they are made outside the skill, with a tool such as ElevenLabs or tracks of theirs, then chosen, placed and levelled with `scripts/mix.py` and joined with `npm run sound` (`sound.md`: read it before generating anything).
9. **Master and hand-off.** The other formats and versions (`campaign.md`), then `npm run master <id>` (scale 2). Tell the user: file paths, length, the story sentence, which reference devices
   carry each act, what the reviews changed, every invented number left, and anything not verified.

## The improve flow

Read the film and render it. Make its contact sheet and put it beside the closest reference's (`scripts/study/sheet.py`). List, with
frame numbers, every Floor breach, what `npm run check` finds, and every place where the craft falls short of the reference. Fix them in that order: Floor, continuity
between scenes, then motion values, then look. Re-render and repeat the review.

## Library growth

Every `study` or `clone` run ends with a library entry in `references/library/<slug>/` (`study.md` § Output) and a line in
`library/index.md`. A finding that applies to all films (a render trap, a measuring method, a rule of motion) also goes into the matching
method file here, in the form of the existing entries. The library is the skill's memory: an entry that is not written down did not happen.
