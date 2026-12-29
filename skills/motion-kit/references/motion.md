# Motion

Every value is a pure function of the frame. Motion is written as keyframe tables (`key(f, [[frame, value], …], curve)`) or as a
closed-form curve from a measured reference; never as a CSS transition, a spring tuned by eye, or a number picked because it looked fine
in the studio preview.

## Curves

| Curve | Form | From | Use |
|-|-|-|-|
| **Decay** | `d·e^(−k·t)`, k ≈ 0.113 per frame (half-life ~6 frames) | measured word rise | words, labels, captions and cards arriving; the settle of a line re-centring; an address settling in scale |
| **Out** | cubic-bezier(0, 0, 0.2, 1) | kit | a move that starts fast and lands soft (camera arrival, a card) |
| **In-out** | cubic-bezier(0.4, 0, 0.2, 1) | kit | camera moves between two rests, a cursor glide |
| **Linear** | — | — | opacity fades and blur ramps (on an ease, a fading element sits near full and vanishes in one frame) |

- Arrivals use decay or out: fast start, long soft landing. Exits are shorter than arrivals and accelerate out.
- No overshoot on sizes or layout, no visible bounce: no reference in the library bounces. **One exception**: a brand that plays (a game, food, children, a mascot) or a body that is alive. Then `kit/play.ts` (`pop`, `jump`, `hop`, `blink`): on the characters
  and the things they touch, on the beat, each overshoot once. Text to be read, prices and interface still land with decay. Its values come from the film `kahoot` (scored 10), not from a measured reference: mark them `invented`.
- A tail is over when it is over. Text whose move fades below a tenth of a pixel a frame advances in quarter-pixel steps, and `jumps` may list it (0.4 to 0.6 on a still shot): end the move, or ignore it once you have looked.
- Opacity on an entering element rises ~1.6× faster than its motion (it is fully visible before it stops moving).
- Every move overlaps the next by a few frames: the next element starts while the last one is still landing. Things waiting in turn read
  as a slideshow.

## Entries

| Entry | Values | Kit |
|-|-|-|
| Word rise | starts ~59 px below, `59·e^(−0.113·t)`, arriving whole (no clip edge in the reference at 318, 516–518; a mask reveal is an option), no opacity, no blur; words of a title enter on the beat 3–8 frames apart | `KineticLine` |
| Caption block rise | ~70–100 px with decay over 30–60 frames, focus blur 5 → 0, opacity 0 → 1 | `Karaoke` (`rise`) |
| Cascade | elements 5 frames apart, each rising ~120 px with decay, opacity in over ~15 frames, blur 3·(1 − progress) px | `cascade()` |
| Card from below | a card rises from below the frame to its rest in ~28 frames (decay); the one before rises out and darkens | `stackSlide()` |
| Grows from an object | an object scales out of a smaller one at the same centre (a button out of the middle of a wave) | shape cut, `effects.md` |
| Address settle | enters at ~1.4× and decays to 1.0 over ~80 frames, no fade | `settle()` |

## Exits

- Up and out with blur growing (a pill rising out of frame, blur 15–18 px), or into a light event (lines blur from the bottom up and drop
  into a wash).
- Defocus out before a hard cut: ~6 frames, each region with its own blur.
- Never fade everything out in place, one element after another.

## Karaoke (words in time)

- Unread words visible but dim (white at ~25%, or grey ~46 on black); read words white at ~83% (~232).
- Each word lights alone over 6–20 frames when it is "said"; uneven timing is right (it follows speech). It is not a wipe.
- The block rises in, holds while it lights, and leaves before the next scene's light event.
- Timing comes from the voice track if there is one, otherwise from a reading pace of ~3 words per second with longer gaps at commas.

## Typing

- ~1 character per frame with irregular pauses (a word boundary takes 2–4 frames); the reference's later scene types 1.33 per frame.
- Caret: width ≈ 0.08 em, height ≈ 1.14 em, blinking with a 15-frame period (on 7, off 8), solid while typing, ~2.5–5 px after the advance.
- A ghost placeholder (~8% larger, alpha 0.05–0.1) can sit in the box and be erased just ahead of the typing.
- When typing ends, the action button lights (hover state) within ~10 frames, then the cursor arrives on it.
- In the kit: `TypeOn` takes the text and a schedule (characters per frame, or explicit frames), measures advances with the real font.

## Cursor

- Glides on in-out curves between rests; arrives at the target a few frames before the click; the target reacts (hover) as it arrives.
- Press: scale dips 10–15% and returns over ~12 frames; the button underneath compresses (~97%) and changes state.
- Leaves by fading over ~4 frames when it has nothing more to do. Never left idle on screen.
- One cursor design per film.

## Holds

A hold over ~1 s with nothing moving reads as a frozen frame. Keep something alive at a slower speed: the camera drift, a light breathing,
karaoke lighting. The address at the end is the only planned still, and even it settles.

## Held animation (a look you may choose)

Some films animate at a lower rate than their file: Notion Calendar for iOS (library `notion-calendar-ios`) is 12 fps held on a 30 fps
file, so the picture changes only on frames 5k and 5k+3 and steps 2, 3, 2, 3 frames. It gives flat UI a tactile, hand-made pulse. To
use it, sample every animated value on held time `tq = Math.floor(f / 2.5) * 2.5` (f = the whole frame number); eased curves then step
on the same frames. A long stretch may flip the rounding (floor, then ceil), so in a clone give an explicit change-frame list (`CH`) and
take the value at the last change `<= f`; measure it, never assume. Holds, cuts and fades follow the same clock. Use it for a whole
film or not at all; mixing smooth and held motion reads as a dropped-frame bug.

## Per-frame choices

Anything chosen per frame (which word is lit, which character is typed, which digit shows) is computed on the whole frame number
(`Math.floor`), so renders at any concurrency and with motion blur agree.
