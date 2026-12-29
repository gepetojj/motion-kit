# clerk-agent-metrics

Clerk's launch film "Now in Clerk: Agent metrics at a glance". 48.2 s, 1920x1080, 60 fps (2891 frames), music at 120 BPM. An ordinary dark
analytics dashboard filmed as if it were an object: a flat plane tilted about 65 degrees under a macro lens, near and far edges out of focus,
type floating a little above the surface. Six macro shots withhold the dashboard; one pull-back reveals it. Everything is built, no plates.

Status: measured, partial re-synthesis. The moments listed under "Re-synthesis" were rebuilt in Remotion and compared by eye with the reference frame; there is no whole-film clone and no SSIM score.

**In one line:** it argues "at a glance" by making you travel first. Context, progression and every scene change are in `beats.md`; read it whole before using a device from this film.

**Good for:** a feature made of data or lists (dashboards, admin panels, analytics, logs); B2B and developer products with UI that looks plain
when shown flat; a premium, quiet launch with no voice.

**Not for:** a flow the viewer must follow step by step (the shots are too close to teach); bright consumer brands; products with nothing on screen.

**Font note:** title type is a grotesque that no candidate matched (best score .13 across Inter, Roboto, Figtree): treat as unknown. Inter 500 stood in.

| File | What it holds |
|-|-|
| `beats.md` | context (what it sells, to whom), progression, every transition, shots |
| `measurements.md` | the numbers to quote, with source frames, and what stayed unmeasured |
| `findings-raw.md` | tracker and curve tables as the tools printed them |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `resynth.jpg` | the rebuilt moments, as rendered (placeholder names) |

The rebuild code is `../resynth/film.tsx`; it runs in a copy of the template. Brand names, logos, fonts and UI of the reference never ship.
