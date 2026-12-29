# UI on screen

The product is **redrawn**, not screenshotted: the real screens, simplified to the two or three elements the beat needs, larger than life,
in vector, with real content. Capture the real product first and redraw from it, so names, labels and layout are true.

For a whole film made of interface, read `interface.md` too.

## Rules

- 2–3 elements per screen. Everything else in the real screen is left out or dimmed.
- Real content: real labels, real-looking data (the user's own, or plausible and clearly not a real company or person). Never grey
  placeholder bars.
- No browser chrome, no OS window, no hand-drawn device frame. A phone frame only if the product is a phone app and the story needs it.
- UI text at least ~40 px at the camera's resting scale on 1920x1080 (scale it up in the world, or push the camera in).
- One card style, one button style with states (rest, hover, pressed), one corner radius per nesting level.
- Depth by light and focus, not by drop shadows on every card.

## Values from ai-studio-voice (adapt the colours to the brand; keep the proportions)

| Element | Values |
|-|-|
| Dark card | fill rgb(1,1,1)–rgb(30,30,30), border 2 px rgb(30,30,30), radius 22; hover border rgb(76,76,76), fill rgb(31,31,31) |
| Modal | as the card, radius 50 |
| Text box | no fill, 3.5 px border white at 16%, radius 26 |
| Pill button | 3 px border white at 26%, text Inter 500; hover fills rgba(232,232,229), text turns dark |
| Option card | fill rgb(30), 6.5 px rgb(41) border, superelliptic corner (r ≈ 101, n ≈ 2.4) |
| White result card | radius 37.5–47, content sliding in 21–42 px with decay |
| Glass pill | frosted (backdrop blur), corner radius ~113 at ~200 px height (not a full pill) |
| List in depth | active item white and sharp; neighbours with background ~20% and text 70–90%, increasingly blurred with distance |
| Secondary text | #7e7e7e–#9a9a9a; titles #cfcfcf–#f0f0f0 |

## States and interaction

- Every control the cursor touches shows hover (fill and text change over ~6 frames) and press (compress to ~97%, ~8 frames).
- After a press, the result arrives from the control (shape cut, light, a card rising from it), never from an unrelated place.
- Real conventions of the product's medium: a chat has time stamps, read marks, a typing indicator; a form has a caret and a focused
  border.
