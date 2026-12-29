# dot-assistant

A launch film for an AI assistant ("your dot", "Iris"; ends "Meet your dot in ChatGPT"). 35 s, 1920x1080, 30 fps (1061 frames), smooth 30 fps
motion (no held cadence). A salmon-pink ground (#f7b6af) with white chat and app UI, black bold sans titles, an orange fuzzy 3D mascot with
eyes and a magnifier, and **two live-action shots** under a glass notification card. Cloned section by section (7 sections) in Remotion on
03/12/2026; joined whole-film SSIM 0.9723 (1061 frames, min 0.932 at ref 767). Per section: S1 0.972, S2 0.980 (card box 0.954), S3 0.975,
S4 0.981, S5 0.945, S6 0.975 (card box 0.956), S7 0.988. This is the first entry with **plates**: footage and a rendered character are the
reference's own pixels, cut and keyed, never drawn (`references/plates.md`).

**Good for:** an AI-assistant or agent launch told through messages, a call and an app (the product acts for a business owner); a
service-business story that mixes real people with built UI; a film that needs live footage, or a 3D character as the brand; flat pastel
grounds with white cards; a short typed ending that names where to find the product.

**Not for:** dark, glowing or cinematic looks; a film without footage or a character to supply (the footage and the mascot are what carry the
warmth; built alone it is a calm flat-UI film, see notion-calendar-ios); stories that need light as an event.

**Font note:** the UI is **SF Pro** (macOS system font; `SFNS.ttf` matched at NCC .95 against Inter .90, opsz 17–32, wght ~350–580) and the
titles are a bold grotesque close to it. SF Pro is study-only and never ships (it is Apple's); **Inter** is the stand-in and caps text-heavy
zoomed frames near SSIM 0.92 to 0.94. The notification card, call card and app are redrawn; the ChatGPT mark and the Iris avatar are the
originals' and never ship. The mascot is a rendered asset and does not ship either: an original film supplies its own character.

| File | What it holds |
|-|-|
| `beats.md` | context, progression, transitions, look, then the shot tables: sections S1–S7, frames, device per beat, which are plates, and what makes it one film |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `measurements.md` | the numbers to quote: ground, type, curves, camera, cards, cursor, plates (what an original film must supply) |
| `findings-raw.md` | the raw study notebook (every measured fact, with where the data lives; also the plate extraction recipes) |

Method and costs: `references/plates.md` (classify, extract, judge on the box, shot specs, the Blender study) and `clone.md` § Models and cost.
The Blender rebuild of the mascot (four passes) is summarised in `plates.md` § 4; best box SSIM 0.812
against 0.995 for the extracted sprite.

The clone itself is not part of the skill. Its per-frame tables are fitted to this one film: never copy them, or the footage, the mascot or the copy, into an original one.
