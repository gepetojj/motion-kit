# eleven-realtime

The ElevenLabs Realtime launch film (voice agents: Mini and Max models, conversation demos, natural interactions, Agents and API). 71 s,
1920x1080, 30 fps exactly (2131 frames). Monochrome: ivory title acts, near-black and grey blurred light fields in the demo acts. Cloned
section by section (7 sections) in Remotion on 02/12/2026; joined whole-film SSIM 0.977 (2131 frames, after one fix pass), per-section averages 0.972
(S1), 0.975 (S6), 0.990 (S7).

**Good for:** developer, API and voice products; conversation and agent demos (chat transcript with karaoke lines, tool calls); a calm
premium look in two tones (ivory and graphite) with no colour at all; model-family stories (two sizes, one product); launch films that
stay quiet and let one object (the orb) carry the film.

**Not for:** colourful, loud or playful brands; consumer apps that need a redrawn UI (this film has almost no UI, only transcript text and
pill labels); data-heavy stories; anything needing a cursor and clicks (there is none).

**Font note:** the brand face is custom (a geometric grotesk) and not available. **Inter** was the fitted stand-in (wght 700 for the
"Eleven" wordmark, 400 for the rest, tracking about -0.03 em); letters A, P and y differ slightly. Never read the Inter values as the
brand's.

| File | What it holds |
|-|-|
| `beats.md` | context, progression, transitions, look, then the shot tables: sections S1–S7, frames, device per beat, and what makes it one film |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `measurements.md` | the numbers to quote: ground, type, word and line motion, camera, transitions, UI, transcript, orbs, effects |
| `findings-raw.md` | the raw study notebook (every measured fact, with where the data lives) |

The clone itself is not part of the skill. Its per-frame tables are fitted to this one film: never copy them into an original one.
