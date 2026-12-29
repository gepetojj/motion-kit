# ai-studio-voice

The Google AI Studio voice launch film (text-to-speech: design a voice, replicate your own, pick from a library, remix). 92 s, 1920x1080,
29.97 fps. Cloned frame by frame in Remotion on 02/12/2026: SSIM 0.967 over all 2763 frames, no 8-frame block below 0.909, judged by the
owner as visually the same film.

**Good for:** product launch and feature films for software, especially AI and creative tools; demos that walk through a flow (create, use,
repeat); a calm, premium, black-ground look with light as punctuation; kinetic chapter titles; voice, audio or chat products (waveform,
karaoke, talking orb).

**Not for:** loud, maximal, saturated-all-the-way films; photographic or live-action material; dense data stories.

| File | What it holds |
|-|-|
| `beats.md` | context, progression, transitions, look, then the shot tables: every scene, its frames and the device it uses |
| *reference images* | not shipped, they belong to the film's owner. `frames.json` lists them (key frames and scene changes); `refimages.py` rebuilds `frames/`, `sheet.jpg` and `transitions-*.jpg` from the video (`../index.md` § Reference images) |
| `measurements.md` | the measured numbers to quote (type, motion, camera, light, UI, cursor, effects) |
| `findings-raw.md` | the raw clone notebook: every measurement with its tool, pitfalls and failed attempts |

The per-section fitting tools are in `<skill>/scripts/examples/ai-studio-voice/`. The clone itself is not part of the skill: its per-frame tables are fitted
to this one film and never go into an original one. The kit components in `<skill>/template/src/kit` are the reusable form.
