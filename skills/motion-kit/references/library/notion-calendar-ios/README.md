# notion-calendar-ios

The Notion Calendar for iOS launch film ("Notion Calendar, rebuilt for iOS. faster, smoother, and on every device."). 15 s, 1920x1080,
30 fps (450 frames), made to loop (the last frame is the first). Flat and light: ivory `#f6f6f3` and pure white grounds, black
sans type, a redrawn iOS dock on a lilac wallpaper, pale calendar event blocks. No blur fields, no glow, no colour light. **Animated at
12 fps held on the 30 fps file**: the picture changes on frames 5k and 5k+3 only. Cloned section by section (4 sections) in Remotion on
03/12/2026; joined whole-film SSIM 0.9718 (450 frames, min 0.920 at ref 340), per section S1 0.969, S2 0.984, S3 0.949, S4 0.978.

**Good for:** a mobile or consumer-app launch; a flat-UI product story that proves one feature per line ("faster", "smoother", "on every
device"); a short loop for a social post or a store page; calm light-ground films where the UI itself is the hero; typed headlines that
swap words over the product.

**Not for:** dark, cinematic or glowing looks; stories that need depth, camera moves or particles; long films (the grammar is one
short joke repeated); anything that needs smooth 30 fps motion (the held cadence is the look).

**Font note:** the UI and headlines are Inter-like (probably SF Pro / Inter); **Inter** matched (wght 600, opsz 14 or 32, tracking about
0 to -0.024 em, sizes in `measurements.md`). Icons (Messages, Calendar "31", Notion, an Arc-like glyph) are drawn as SVG/paths traced
from the frames; they are the brands' marks and never ship.

| File | What it holds |
|-|-|
| `beats.md` | context, progression, transitions, look, then the shot tables: sections S1–S4, frames, device per beat, and what makes it one film |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `measurements.md` | the numbers to quote: cadence, ground, typography, word motion, phone, press, UI, drag, device frames |
| `findings-raw.md` | the raw study notebook (every measured fact, with where the data lives) |

The clone itself is not part of the skill. Its per-frame tables are fitted to this one film: never copy them into an original one.
