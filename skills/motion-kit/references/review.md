# Review

A film is reviewed by looking at it, in motion and in sequence: beside its reference for finish, and against its own brief for the idea. Numbers find where to look; eyes decide. In the
clone, SSIM above 0.94 hid five visible errors (a 36 px offset in a soft gradient, a dot orb whose top dots merged into bars, type that
was 20% too heavy, a blur that ended three frames early, a cursor one frame late on every click). Each was found by looking at pairs.

**Passing every check is the entry ticket, not quality.** Three films passed all of them and the owner found them bland. The verdict on finish comes from the
film's frames beside the reference's, same size and 1:1 (`library/look.md`), and it is written first in the report.

Run every step. Write the findings with frame numbers; a finding without a frame is not a finding.

## 1. Render what you review

- `npm run review <id>`: silent cut at scale 1 plus `out/<id>/contact.png`. Check the file's modification time first: a failed render
  leaves the old file in place.
- Review the **encoded mp4**, not stills: blur, gradients and text can differ after encoding.

## 2. The whole arc on one page

```bash
python <skill>/scripts/study/sheet.py out/<id>/review.mp4 out/<id>/sheet.jpg --every 30 --cols 6
```

Read it beside the chosen reference's sheet (`references/library/<entry>/sheet.jpg`, once rebuilt from the video; without it, beside the entry's `beats.md` and
the bar images: `library/index.md` § Reference images). Check, row by row:

- **The arc reads without sound**: hook, headline, "let's see", demos that escalate, proof, call to action, address. Name the row where
  each starts; if one is missing or two look the same, that is a finding.
- **Density matches**: the reference never holds an empty or static frame; a row of near-identical tiles is dead time.
- **One ground logic** (Floor 3): dark, light or coloured, the ground belongs to the brand and changes only as an event. On a dark film, light
  rises at turns and recedes; an evenly lit dark film goes grey.
- **The concept is visible**: from the sheet alone, say what the film's object is and what happens to it. If you cannot, the film is a reel of effects.
- **Its own film**: beside the reference, is it too close? Use the list in `direction.md` § 6. Two matches is a finding of the first order.
- **Acts are distinct**: you can tell them apart (by colour, scale or what fills the frame) before reading them.
- **One focus per tile**: in every tile one thing is read first.
- **Scale**: subjects fill the frame like the reference's (UI larger than life, type at the role sizes in `type.md`).

## 3. Every transition, frame by frame

For each scene change (every entry in `CUTS`, every device in the Picks block), a strip of consecutive frames:

```bash
python <skill>/scripts/study/strip.py out/<id>/review.mp4 0 <a> <b> out/<id>/strip-<a>.jpg 320
```

(`strip.py` puts the reference above the render; for an original film pass the reference video as `$MOTION_REF` and the frame range of the
device it borrows, offset so the two line up, or compare the strip by eye with that device's frames, or with its row in `beats.md` when the video is not at hand.) Check:

- The device happens as designed: what carries the eye across (a shape, a colour, a word, the camera) is continuous; nothing pops.
- No one-frame jump, no frame where everything is blank by accident, no blur that ends early, no flicker in light or colour.
- The outgoing scene's last move feeds the incoming scene's first (exit carries the cut).
- **Both sides of every cut**: `npm run cuts <id>`, then look at each pair in `out/<id>/cuts.jpg`. Is the thing the same, lit from the same side? Are its neighbours still where they were, or did one vanish to clear the view?
- **Nothing appears already inside the picture.** Each thing that enters comes from the edge, from behind something, or grows in sight. Make a strip of each entrance; no measure sees this.
- Timing: the cut lands on the beat; the next scene starts moving on its first frame.

## 4. Measured checks

```bash
npm run check <id>     # contrast, text cut by the frame, reading time (fails); safe area, words that vanish, words out of focus (warnings)
npm run jumps <id>     # unplanned one-frame changes (CUTS, STEPS and TRANSITIONS are allowed); must exit 0
npm run energy <id>    # rhythm against the reference in LIKE: calmer, busier, still too long, no rest
npm run cuts <id>      # a sheet to look at: the last frame before and the first after each cut
npm run loop <id>      # a loop: the seam, then the files for a page (loop.md)
npm run stray <id>     # a finished video: frames with a broken piece, by drawing the suspects again (the finish, review and master do it by themselves; a draft does not)
npm run typecheck
```

After a change to one shot: `npm run check <id> -- --frames 760-830`. The whole film is checked once more before delivery.

**A broken frame is chance, not a fault of the film**: on one frame in some hundreds the browser hands over a picture with a stale piece in it (half a word drawn twice). `stray` draws again the 40 frames most unlike both neighbours and compares (12 in a review cut).
It says what it replaced; look at those. It can miss a faint piece in a very fast move, or one that stays for two frames, so the strips of § 3 are still read. A fault that comes out the same at every drawing (a stroke in the wrong place under a group opacity, `build.md` § Traps) is also invisible to it.

Text the camera leaves behind is no failure in `check` once it has been whole on screen for its reading time; `data-bleed` is only for text never meant to be read whole. A number that counts, or a line that changes colour on one frame,
is a jump to `jumps`: list a count in `TRANSITIONS` as a range and a colour in `STEPS`, after looking at it.

Every format delivered goes through `check`. A failure is fixed in the film, never by widening the check; text that is meant to be cut or not read
says so in the markup (`data-bleed`, `data-decor`; `data-skim` for one of many that pour in, 0.5 s each). `energy` has no universal bar: the studied films differ 20-fold, so a calm film is judged by a
calm reference. Passing means nothing is broken, not that it is good. Shots on a `Plane` with lens blur take 4 to 5 s a frame: draft with
`aperture={0}`.

When you are matching a reference closely (improve, clone): `cmp.py` (SSIM per frame and per block), `elemtrack.py` (positions of a
UI element in both, to 2 px), `jitter.py` (consecutive-frame difference, render against reference), `ssimmap.py` (where a frame's error
is). Every low block gets looked at as a pair (`pairv.py`) before anything is changed.

## 5. Against the Floor

Go through `SKILL.md` § The Floor and write a line for each rule: holds, or the frames where it breaks. Then:

- **Invented numbers.** `grep -rn "invented:" src/<id>` lists every value not taken from a reference. Each one is either replaced by a
  library value now or reported to the user with its reason.
- **Truth.** Every claim, number, name and logo on screen was given by the user. Reference assets do not appear.
- **Type.** Read every caption and label at film size: spelled right, real content, no placeholder bars, no exclamation marks in captions.
- **Traps** (`build.md` § Traps): grep for `feGaussianBlur` without `colorInterpolationFilters`, SVG `<text>` with a gradient fill,
  `Math.random`, `transition:` or `animation:` in styles.

## 6. Two fresh reviewers

Dispatch two agents with no context from the build (at most 3 agents at once in total). Give each the review cut, the contact sheet,
the chosen reference's sheet and frames, the Picks block and this brief, and nothing about how it was built:

> You are reviewing a motion-graphics film against a reference film it is meant to equal in craft. Files: the film
> (`<path>/review.mp4`), its contact sheet (`<path>/sheet.jpg`), the reference's contact sheet and key frames
> (`<skill>/references/library/<entry>/sheet.jpg`, `frames/`; when they are not there, its `beats.md`, `measurements.md` and the images in `<skill>/template/gate/`), and the director's plan (below). Extract frames from the film with
> `ffmpeg -ss <s> -i <film> -frames:v 1 <png>` to look closely; read strips of consecutive frames around every scene change.
> Report, with frame numbers: (1) where the film looks generic or cheaper than the reference (motion, light, type, UI, density,
> camera); (2) every transition that pops, jitters, lags or goes blank; (3) any frame with two things competing for attention, any frame that is only words on a plain ground, and any two shots that look the same; (4)
> anything that would confuse a stranger watching without sound; (5) what the film's own idea is, in one sentence, and whether it could pass for the reference
> or for any other brand; (6) the three changes that would raise it most. Be specific and
> blunt; "looks good" is not a finding. Under 400 words.
>
> Plan: <the Picks block>

Reviewer 1 watches story and continuity (does it read, does each scene earn its place, do the changes connect). Reviewer 2 watches craft
(motion curves, light, type rendering, UI fidelity, density, against the reference frames). Their findings are claims: confirm each one
on the frames before fixing it.

**In 3D**, give the reviewers a draft (`npm run farm <id> -- --samples 8 --res 0.4`), fix, and render the finish once; the fresh reviewer of § 7 sees the finish.

## 7. Fix and re-review

Fix in this order: Floor breaches, continuity between scenes, motion values, look. Re-render (`npm run review`), redo steps 2–5 on the new
render, and give the new render to one fresh reviewer. A finding about the look (repeats itself, flat light, plain ground, plastic, only words) blocks delivery like a Floor
breach: fix it, or tell the user in the first line of the report that it stands. The master is never the first render of a fix.

## Report

To the user, briefly: what each pass found and what changed, the measured checks with their result, every invented number left and why,
and what was not verified. Never "looks great"; say what was checked.
