# notion-notetaker

Notion's film "Meet Notion Notetaker". 73.6 s, 1920x1080, 24 fps (1766 frames), animated on twos (12 poses per second). Seven times over: a sentence in big black type on
off-white, then the real UI doing what the sentence says. No light, no blur, no depth: rhythm, cursor and cuts do all the work.

Status: measured, partial re-synthesis. The moments listed under "Re-synthesis" were rebuilt in Remotion and compared by eye with the reference frame; there is no whole-film clone and no SSIM score.

**In one line:** it wins a crowded category by spending one proof on the expected and six on the rest. Context, progression and every scene change are in `beats.md`; read it whole before using a device from this film.

**Good for:** feature-rich software where each claim needs proof; longer launch films (60–90 s); friendly, light brands; tight budgets (flat UI only).

**Not for:** mystery, luxury or cinematic looks; a product with one single idea (use `linear-loops` or `linear-orbit`).

**Font note:** Inter-like, about 600 with tight tracking; not measured (the font matcher failed on the two-line crop). See also `notion-calendar-ios`, same brand and same cadence.

| File | What it holds |
|-|-|
| `beats.md` | context (what it sells, to whom), progression, every transition, shots |
| `measurements.md` | the numbers to quote, with source frames, and what stayed unmeasured |
| `findings-raw.md` | tracker and curve tables as the tools printed them |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `resynth.jpg` | the rebuilt moments, as rendered (placeholder names) |

The rebuild code is `../resynth/film.tsx`; it runs in a copy of the template. Brand names, logos, fonts and UI of the reference never ship.
