# Clone a reference

A clone rebuilds a reference film in Remotion until the two, played side by side, look like the same film. It is the deepest form of
study: every device gets rebuilt and every number measured, and it ends in a library entry and in kit components. It is private study,
never published, and its fitted tables are never copied into an original film.

Read `study.md` first: the set-up, the survey and the measuring methods are the same. This file adds how to build, split and judge.
If the film has live footage or a rendered 3D character, read `plates.md` too: those are classified as plates, taken as the reference's own
pixels, and judged on the overlay's box.

## The bar

The owner's bar for the first clone: "a difference of up to 10% in everything (position, size, colour, timing, continuity, transitions,
effects, blur, light)", with the easy parts exact. A first version was rejected for jittery transitions, visible differences that could
have been fixed, different effects, lower quality, and errors in the easy parts (UI copy and placement). The easy parts must be exact; the
complex effects are the hard part, not an excuse.

Done, per section:

- SSIM ≥ 0.94 on average and no 8-frame block below 0.90 (except unavoidable grain, justified in the report).
- UI and text: position within 2 px, size within 1%, entries and exits on the same frame (±1).
- Effects (blur, glow, rays, washes, particles): same shape, colour and timing, fitted by optimisation where possible.
- The section's first and last frames match the reference (borders are compared like every other frame).
- Motion without jitter: noisy measurements smoothed (Savitzky–Golay) without flattening real accelerations.
- **Looked at**, not only measured: SSIM in a soft gradient hid a 36 px offset. Positions are checked by tracking the element in both
  (`elemtrack.py`), timing frame by frame, and pairs and strips are read by eye.

## Set up

- A Remotion project for the clone (copy `<skill>/template`), in a private folder. Composition per section: `src/clone/sN.tsx` with
  `fps` equal to the reference's (29.97 is `30000 / 1001`), 1920x1080, `durationInFrames` = the section's length. Composition frame 0 is
  reference frame R0 of the section.
- One bundle entry per section (`src/clone/entries/clone-sN.tsx` registering only that section) so a compile error in one section does not
  break the others' renders; point the render script at the entry when it exists.
- Shared helpers in one file (`lib.tsx`), owned by the coordinator. Section helpers in `sN-*.tsx`, data in `data/sN*.json`.
- Every section component accepts `getInputProps().only === 'ui'` (transparent ground, no field) for the background fit.
- Render: `npm run stills <id>` while iterating (a few frames, `MOTION_STILLS=0,40,80`), `npm run review <id>` to measure motion,
  `MOTION_PROPS='{"only":"ui"}' npm run frames <id>` for the UI masks. One render at a time on the machine (the script queues).

## Split the work

- Sections from the survey (`study.md` § 1), with real cut frames confirmed on strips. A section owner may move its border by a few frames
  only by agreement with the neighbour, written in the shared notebook.
- At most 3 agents at once. The coordinator builds one section first as the reference implementation (the clone did S2) so the others
  copy its structure, then hands out sections. Each agent gets: its section and frames, the files it may touch, the shared notebook, the
  done criteria, the machine limits.
- Files: an agent edits only its section's files. A change needed in `lib.tsx` or a shared tool is written in the notebook with its proof;
  the coordinator applies it for everyone. A tool that needs changing is copied to a new name, never edited in place.
- Shared notebook (`FINDINGS.md`): read before each phase, appended to with one line per finding (`- [SN] topic: fact (where)`). In the
  clone it carried the word-rise curve, the fonts and weights, the cursor fit thickness, the dither rule and every render trap, each
  found once and reused seven times.

## Method per section (what worked)

1. **Study.** A sheet every 4 frames of the section and full frames of the key moments. List each element, its entry, motion and exit,
   and the cuts. Split the section into blocks.
2. **Measure everything** (`study.md` § 3): camera, world images, text, curves, colours, blur, opacity, typing, cursor, effects.
3. **Build** `sN.tsx` from the measured tables, each number with a short comment saying where it comes from. Draw the UI once in the
   world of a base frame and move it with the camera.
4. **Background field** (when the ground is a soft colour field): render with `only=ui`, run `meshfit.py` over the section, load the
   result with the kit's mesh player. Refit after every UI change. Pure black, or a ground with sharp elements, needs no mesh.
5. **Compare.** `cmp.py render.mp4 R0 out/vK` (SSIM per frame, blocks, side by side), `elemtrack.py` for positions in both,
   `pairv.py` and `strip.py` to look, `ssimmap.py` to find where a frame's error sits, `jitter.py` for continuity, `sweep.py` to choose a
   parameter per frame by SSIM. Fix, repeat.
6. **Review in motion.** Strips of consecutive frames (reference above, render below) through every fast move and transition: jitter,
   a one-frame jump, lag, blur ending early, colour flicker.

## Join and judge

```bash
bash <skill>/scripts/study/join.sh <workspace>/all out/clone-s1/review.mp4 out/clone-s2/review.mp4 ...
nice python <skill>/scripts/study/sheet.py <workspace>/all/clone.mp4 <workspace>/all/sheet.jpg --every 30 --ref "$MOTION_REF"
```

`join.sh` concatenates the sections at the reference's frame rate, prints the whole-film SSIM line and writes a side-by-side video. Check
the frame count equals the reference's. Then the full review (`review.md` § 2–3) on the joined film against the reference itself, every
section border included, and the owner's look at the side-by-side.

## Report (each agent, and the coordinator at the end)

SSIM average and per block (the line `cmp.py` prints), where it still differs and why, what was not verified, borders checked, files
created, and changes proposed for the shared helpers or the neighbours. Never call done what was not measured in this session.

## After the clone

1. Write the library entry (`study.md` § 4) from the clone: beats, measurements, `frames.json`, the notebook as `findings-raw.md`.
2. Lift the reusable parts into the kit: a device rebuilt in the clone becomes a component with defaults from the entry and a header
   naming it. Its fitted tables stay in the clone.
3. Record each plate's spec in the entry (`plates.md` § 2). Copy the section-specific fitting scripts to `scripts/examples/<slug>/` with an `INDEX.md`, and generic tools to `scripts/study/`.
4. Add what generalizes to the method files (`study.md` § 5).

## Models and cost (measured on the second clone, eleven-realtime: 71 s, 7 sections, SSIM 0.977, ~2.5M agent tokens)

| Work | Model | Why |
|-|-|-|
| Coordination, survey, section split, joined review | the main session | needs the whole picture; keep its own reads small (sheets, `| tail`) |
| Soft light fields with text over them, transcript systems shared by sections | Opus | the hardest fits; one Opus section agent (~0.4M) cleared the bar first try |
| Type sections, orbs, orbits, lenses, fix passes, the library entry | Sonnet | cleared the bar on every section (0.27–0.48M each); weaker on fine finish (grain, wave phase), which a Sonnet fix pass closes |
| Footage and 3D character beside built UI (dot-assistant: 35 s, 7 sections, SSIM 0.972, ~2.9M agent tokens in all) | Sonnet; Opus for the Blender mascot | three Sonnet section agents (0.32–0.46M each) cleared the bar; one Sonnet fix pass (~0.48M) after the joined review; one Opus Blender agent (~0.3M per pass, four passes) for the 3D study, which stays below the bar (`plates.md` § 4) |
| Flat-UI film on light grounds (notion-calendar-ios: 15 s, 4 sections) | Sonnet | cleared every section first try (~0.42M each, three section agents); the coordinator (Opus) stayed small; the weakest section (devices, SSIM 0.949) needed no rework |
| A single command or file copy | none: run it yourself | an agent costs ~0.25M tokens just to start, even on Haiku |
| Long mechanical batches (many frames, checklists) | Haiku | only when the batch is large enough to repay the start-up cost; give exact commands |

Cheaper than the first clone because: one shared brief file instead of long prompts; a findings notebook so each fact is measured once;
soft fields fitted with `meshfit.py` instead of modelled; stills while iterating; one agent per two sections; a single fix pass after the
joined review instead of per-section polishing.
