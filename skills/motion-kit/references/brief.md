# Brief: from a vague request to a story

Most requests arrive as a few words ("a nice video of the agent answering customers, like Google's launch videos"). The film is only as
good as the story under it, and the story comes from facts the user has, not from the request's adjectives.

## 1. Pre-flight (before asking)

Read, in this order, and note what you found with file paths:
- the product: what it does, its real screens (a running app, screenshots, a URL), its real numbers, its names (the AI agent's name, plan
  names), and any rule the product must not be shown breaking (an approval step, a limit);
- the brand: tokens, colours, fonts and their licences, logo files (never redrawn);
- existing videos and compositions, so a new film does not repeat one;
- `library/index.md`.

## 2. Ask once

One message, even on a five-word prompt:

> Before I build, four things. 1. **Material**, the one that matters most: what can the film show? Screens or a recording of the real
> product (or point me at it and I will capture it), real numbers, names, a quote with who said it. I never invent a number, a quote or a
> customer. 2. **Audience and place**: who watches and where (investors, customers, a launch post, a site hero, a talk). 3. **The one thing
> they should leave with**, in a sentence. 4. **Format and length**: where it will run
> (9:16, 4:5, square, 16:9), 15, 30 or 60 s, and whether it is one film or a campaign with versions. Or say **go ahead** and I will
> infer and tell you what I picked.

Skipped answers are inferred and stated in one line at the top of the next reply. When the prompt already answers all four, or nobody can
answer (a batch run), do not ask.

## 3. Inference table

| Request says | Infer |
|-|-|
| "like Google / Apple / launch videos", "premium", "bonito" | that level of finish, not that look: the brand's own ground, a concept from `direction.md`, 30 fps |
| "short", "teaser", "post" | 20–30 s, one demo, hook in the first 2 s |
| 10 s or less | one action and what it changes; up to three phrases of five words or fewer; the name on screen by 8.5 s and still for the last second and a half; no list of features |
| "demo", "show how it works" | 45–60 s, two or three demos that escalate |
| "for investors", "pitch" | problem → product → proof with real numbers → ask; 60–90 s |
| "for the site", "hero" | a 10–20 s loop with no hard start or end, no call to action text; `loop.md` |
| "reels", "stories", "TikTok" | 9:16 at 1080x1920, sizes and safe area from `useFormat()`, `campaign.md` |
| "campaign", "ads", "paid traffic" | 9:16 first, then 4:5 and 16:9; 15 s and 6 s cuts; `campaign.md` |
| a product with no screen (food, a place, a service) | the object, its material or where it is used as hero; no fake interface; `product.md` when it is sold in a shop |
| nothing about sound | silent, and complete that way; sound is offered once at the hand-off (`sound.md`) |

## 4. The story

Write **one sentence** a stranger would get: who has a problem, what the product does, how the viewer knows it works.
> Example: "A store closes at night, customers still write, and the agent answers them in the store's voice, leaving the money for the owner
> to approve."

Then the arc (`grammar.md` § Arc) with one line per act, then the **beat map** in frames: every scene with its frame range, the one thing on
screen, the device (`library/index.md`) and the reference frames it comes from. A scene that does not move the sentence forward is cut.

Rules for the words on screen:
- Captions and titles are one line per beat, plain words, no exclamation marks, no punctuation at the end of a title.
- Show, do not describe: every claim gets its proof on screen within ~2 s.
- The film opens on the product or the problem, busy from frame 0; never a title card first.
- Real numbers only. A number nobody gave is left out, never invented to fill a beat.

## 5. Picking the reference

After the concept is chosen (`direction.md`). From `library/index.md`, choose the entry whose "Best for" matches the story and the audience. For each scene, pick the device whose job
(the second column of the device index) matches the scene's job. When two entries both fit, take one per act, never one per scene: a film
that changes grammar every scene reads as a reel of effects, and one that follows a single entry from start to end reads as its copy.

## Which source wins

1. The user's facts and brand (copy, product, fonts, colours) always win.
2. Proportions and motion come from the reference: with a brand font, keep the reference's role sizes (adjust to the font's x-height so
   the visual size matches, measured) and its ratios; a family with no display cut uses its heaviest optical size or plain weight.
3. Copy is in the user's language; size captions from the reference by line length, since Portuguese and other languages run longer.
4. A project that already has a film on the same subject: read it first, say in the Picks block what the new one does differently, and
   never reuse its scenes.
5. A project timeline at 60 fps: double every frame count from the library (`measurements.md` says how), never resample curves by eye.
