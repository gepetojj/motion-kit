# linear-orbit

Linear's teaser for its event "Orbit". 28.6 s, 3840x2160, 48 fps (1372 frames). A pen inks a five-letter word over pencil guides on real-looking paper, filmed so close that the word
cannot be read. A cut shows it flat and black; a frosted pane rises over it; the date and the address follow.

Status: measured, partial re-synthesis. The moments listed under "Re-synthesis" were rebuilt in Remotion and compared by eye with the reference frame; there is no whole-film clone and no SSIM score.

**In one line:** it makes a date matter by making you wait for a word. Context, progression and every scene change are in `beats.md`; read it whole before using a device from this film.

**Good for:** event invitations, dates, name and brand reveals, rebrands; any film with only one word and one date to say; light, quiet, crafted looks.

**Not for:** explaining a product; more than about three facts; brands that need colour.

**Font note:** close to Inter opsz 24+ at 500 (score .63, not a confident match).

| File | What it holds |
|-|-|
| `beats.md` | context (what it sells, to whom), progression, every transition, shots |
| `measurements.md` | the numbers to quote, with source frames, and what stayed unmeasured |
| `findings-raw.md` | tracker and curve tables as the tools printed them |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `resynth.jpg` | the rebuilt moments, as rendered (placeholder names) |

The rebuild code is `../resynth/film.tsx`; it runs in a copy of the template. Brand names, logos, fonts and UI of the reference never ship.
