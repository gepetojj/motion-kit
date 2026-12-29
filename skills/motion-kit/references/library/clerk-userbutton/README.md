# clerk-userbutton

Clerk's film "Components 2.0 <UserButton />". 32.9 s, 1920x1080, 59.94 fps (1972 frames), 120 BPM. A single small component (the account button and its menu)
treated as a machined product: thick, dark, lit from the edge in violet, shot with a macro lens like a watch.

Status: measured, partial re-synthesis. The moments listed under "Re-synthesis" were rebuilt in Remotion and compared by eye with the reference frame; there is no whole-film clone and no SSIM score.

**In one line:** it claims quality for a tiny component by filming it as a made object. Context, progression and every scene change are in `beats.md`; read it whole before using a device from this film.

**Good for:** launching one component, icon, widget or button; design systems; a redesign where the object is the news; dark brands with one accent.

**Not for:** films without time for 3D; stories with many screens. The opening tiles (0–597) need rendered 3D (see `plates.md`); the button and menu can be
faked in CSS with stacked layers.

**Font note:** title is close to Inter 500 (score .65, not a confident match).

| File | What it holds |
|-|-|
| `beats.md` | context (what it sells, to whom), progression, every transition, shots |
| `measurements.md` | the numbers to quote, with source frames, and what stayed unmeasured |
| `findings-raw.md` | tracker and curve tables as the tools printed them |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `resynth.jpg` | the rebuilt moments, as rendered (placeholder names) |

The rebuild code is `../resynth/film.tsx`; it runs in a copy of the template. Brand names, logos, fonts and UI of the reference never ship.
