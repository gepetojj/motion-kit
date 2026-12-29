# linear-loops

Linear's film "Loops. Now available in Linear". 40.5 s, 3840x2160, 60 fps (2427 frames). Black and white only: an instrument-panel drawing of a
workflow ring. A pulse of light runs round the ring and stops at each step of the work; at the end the rings shrink and become the product's icon.

Status: measured, partial re-synthesis. The moments listed under "Re-synthesis" were rebuilt in Remotion and compared by eye with the reference frame; there is no whole-film clone and no SSIM score.

**In one line:** it draws a process that has nothing to show, and the drawing turns out to be the logo. Context, progression and every scene change are in `beats.md`; read it whole before using a device from this film.

**Good for:** automation, agents, pipelines, anything that is a sequence or a cycle and has no beautiful screen to show; technical, serious brands;
one-colour films.

**Not for:** showing the real UI (it never appears); warm or playful brands; films with many separate features.

**Font note:** labels are a monospaced capital face in the Berkeley Mono family of looks, not matched. End titles match Inter opsz 24+ at 400–500 (score .86).

| File | What it holds |
|-|-|
| `beats.md` | context (what it sells, to whom), progression, every transition, shots |
| `measurements.md` | the numbers to quote, with source frames, and what stayed unmeasured |
| `findings-raw.md` | tracker and curve tables as the tools printed them |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `resynth.jpg` | the rebuilt moments, as rendered (placeholder names) |

The rebuild code is `../resynth/film.tsx`; it runs in a copy of the template. Brand names, logos, fonts and UI of the reference never ship.
