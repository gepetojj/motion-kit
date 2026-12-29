# Light and colour

## The ground

The brand's, through one theme: `makeTheme({ground, ink, accent})` (`kit/theme.tsx`) derives surfaces, borders, captions and cursor, and refuses a
pair that does not read. What each ground asks for:

- **Near-black** (rgb(1,1,1) to #04050a, or the brand's darkest tone): light reads as an event and a white card glows. Never mid-grey.
- **Light** (white, ivory, a pale brand tone): there is no room to add light. `Glow` becomes a tint, `Wash` and `Flash` a field of the accent, `Echo` pale
  copies, cards get a soft shadow. `NeonMorph` and `Lifted` need a dark ground; use `ShapeMorph`. Carry the energy with shape, scale and cuts.
- **Coloured**: one saturated ground with flat shapes; it may change once or twice, at a turn, as the film's biggest event.

For a light flat-UI film, `library/notion-calendar-ios` is an example (ivory `#f6f6f3` and white, no light fields, hard cuts, black type);
`eleven-realtime` mixes ivory and graphite. Light is then replaced by cuts, scale and the held cadence, never by a grey wash.

## Light as an event

- Light has a source and lands on something. It may come from outside the frame (ai-studio-voice), from the data itself (clerk-agent-metrics), live on a
  surface (eleven-realtime), or be a lamp in the scene (`stage3d.md`). If it touches nothing, remove it.
- An off-frame `Glow` is a soft field under the bottom edge, in a corner or on a side: a smooth gradient with no visible shape.
- It **rises at a turn** (a chapter, a click, a result) over ~10–20 frames and **recedes** over 30–60 frames. Between events the frame goes
  back toward black.
- It carries the chapter colour and can tint what is in front of it (a white card picks up the floor colour; text drawn additively shows
  the light through the letters).
- A **full saturated colour field** (a smooth rainbow or a single bright colour filling the frame) is reserved for 2–3 hero moments per
  film: the brand, the creation moment, the close.

In the kit: `Glow` (an off-frame light: position, size, colour and intensity keyframes), `Field` (a smooth full-frame gradient from a few
colour points that move), `Wash` (the transition), `Flash`, `LightSweep`.

## Light answers interaction

- A pressed button can turn iridescent, become a bar with a neon rim, and resolve into a white card with a reflection passing and a
  coloured halo (the "liquid glass" logic, ai-studio-voice 1570–1615).
- A saved result gets a light sweep across it (a band ~80 px wide at ~126°, ~5 frames).
- An object that comes to life fills with light: blue first, then white (colour as a function of intensity).

## Colour

- **Colour per chapter.** One colour family per act, changed by light events. A viewer feels the chapter change before reading it.
- **One accent** for what matters (a key word, the active item, the product's name). Everything else is the ink at a few
  levels (measured on black: titles ~232, secondary ~126–154, dim ~46).
- **One accent word per phrase** gets the colour or gradient; never two in the same phrase.
- Gradients are smooth and multi-hue only in light (fields, glows, rims), never as decoration on flat UI.
- The brand's colours are the ground, the ink and the accent; the library's colours are study material.

## Measuring light against a reference

When matching a reference's light, fit it, do not paint it: a smooth field is a B-spline surface fitted to the reference outside the UI
(`scripts/study/meshfit.py`, `study.md` § Background). For an original film, use `Field`/`Glow` with values read off the reference frames
(colour sampled from the reference at the same moment of the arc).
