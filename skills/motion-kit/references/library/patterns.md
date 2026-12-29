# What the films teach together

Read this before choosing a direction; then open the entries it points to. Sources: the five entries studied on 2026-12-28 (clerk-agent-metrics, linear-loops, clerk-userbutton,
linear-orbit, notion-notetaker). Five films from three brands: strong habits, not laws. The four older entries were not re-read for this page.

## Two schools

| | Object school (Clerk x2, Linear x2) | Proof school (Notion) |
|-|-|-|
| Idea | one thing, looked at closely | many claims, each proved |
| Picture | macro, tilt, lens blur, dark or paper ground | flat, light, sharp |
| Motion | smooth, constant drift | 12 poses per second |
| Cut | mid-drift, usually on the beat in the Clerk films | at top speed, next shot goes on the same way |
| Length | 28–48 s | 74 s |
| Pick it when | the brief has one message and the UI is plain | the brief has 4 or more features to show |

Do not mix them inside one film.

Each entry's `beats.md` tells the film whole: what it sells and to whom, how it builds, and every scene change. This page keeps only what recurs.

**How the frames themselves are made rich** (matter, light, lens, crop, detail), with a checklist for stills: [look.md](look.md).

## Start from the problem, not from the look

Every one of the five has a form that answers a difficulty in the brief. Find the difficulty first; the look follows.

| Film | Difficulty | Form it led to |
|-|-|-|
| clerk-agent-metrics | the news is a page of charts | travel over the page; show it whole only when it means something |
| linear-loops | the feature runs in the background, nothing to see | draw the mechanism and leave the interface out |
| clerk-userbutton | a tiny component everybody has seen | film it as a made object |
| linear-orbit | nothing may be announced yet | make people wait for one word |
| notion-notetaker | the category is full | one proof for the expected, six for what rivals lack |

None of them says who the company is or lists features. Each speaks to people who already have the problem, in their own words.

## How they progress

1. **One question per act,** and the next act answers it: what is this → is it growing → who → how much → how does it fit → what is it called.
2. **Teach a rule once, slowly; then use it fast.** The first pulse in linear-loops, the first claim and proof in notion-notetaker (14.6 s, later 8, 5 and 3.5 s).
3. **Each shot holds the one before.** Point → line → ring → system → symbol. Slab → logo → button → menu. Line → letter → word.
4. **Reading load climbs to a peak just before the reveal, then drops to one thing.** The relief is what makes the ending feel strong.
5. **Pace has a shape:** object films open with 2–6 s, run even shots of 2–4 s, then lengthen towards the end (last shot or card 6–16 s). The proof film shortens its proofs and keeps its claims even.
6. **Something is empty on purpose** in the middle: the tiny tile, the single dot, the zero, the resting ring. It resets the eye and makes the next close-up large.
7. **The product's name arrives late:** 75%, 77%, 79% and 62% of the runtime in the object films. The proof film says it first, because there the name is the promise and the rest is evidence.

## How scenes hand over

A hard cut is almost the only transition in the five (about 60 changes, 1 pane, a few fades). It works because one thing always crosses it. Choose which one for each cut, and write it in the shot list:

| Carrier | Rule | Seen in |
|-|-|-|
| **the agent** | it leaves the frame, then enters travelling the same way | linear-loops 121, 1029, 1249; the unfinished stroke in linear-orbit 144, 583 |
| **the object, same place** | keep position or pose, change only scale or side | clerk-userbutton 360, 488, 598; linear-loops 508, 718 |
| **the movement** | both shots move the same way; peak speed at the cut | notion-notetaker, 27 of 30 changes; clerk-agent-metrics 1081, 1737 |
| **a neighbour** | the last item of one shot is the first of the next, or stays blurred at the edge | clerk-userbutton 1019; linear-orbit 343 |
| **a click** | the press causes the next picture | notion-notetaker 347, 771, 1005 |
| **nothing, on purpose** | full → empty, to start an act or a title | clerk-agent-metrics 842, 2152; linear-orbit 453 |

- **Two ways to move at a cut.** Object school: constant slow drift, cut anywhere. Proof school: still inside the shot, a burst at the edges: steps grow 2.4 times per pose (12 poses per second), cut at the largest,
  then shrink 2.4 times per pose. Code: `template/src/kit/match.ts`.
- **New shots are already running.** On the first new frame something is growing, travelling or half typed. Only title cards start empty.
- **Change one thing strongly:** scale, angle or density. Neighbouring macros alternate the slope of their lines so that they never look like a mistake.
- **Never cut in the middle of a reading or an action.** The label is lit, the line is typed, the comment is sent.
- **Sound marks acts, not cuts.** The music thins for about half a second and returns on the first frame of the new act (clerk-agent-metrics 360, 1325; clerk-userbutton 120, 598, 1557). In linear-orbit it first enters with the third
  letter. Most cuts have no hit.
- **When the story turns from parts to whole, stop cutting:** distance does it in one take (clerk-agent-metrics 1737–2151, linear-loops 1477–1870).

## Principles

1. **Withhold, then pay.** Fragments first, the whole once and late. First full view: 1737 of 2891 (clerk-agent-metrics), 1317 of 1972 (clerk-userbutton), 856 of 1372 (linear-orbit); so about 60–67% in.
   In linear-loops the final icon forms at 1477–1870 of 2427.
2. **Film the UI, do not show it.** A flat screen tilted 54–69° under a lens looks like an object. See `../plane.md`.
3. **Focus is the pointer.** What is sharp is what to read. Move focus instead of adding arrows, circles or highlights (linear-loops 1100–1160, clerk-userbutton 780–1018).
4. **The camera never starts or stops.** Constant speed inside a shot, cut while it moves. Save the one eased move for the payoff (clerk-agent-metrics 1737–2151).
5. **One agent leads the eye:** a pulse, a pen, a cursor. It is in nearly every shot and its position decides the next framing.
6. **One thing grows per shot:** a bar, an outline, a counter, a line of ink. Drift alone is not an event.
7. **One accent or none.** Violet in the two Clerk films, nothing in the two Linear films. Light carries the rest.
8. **The end is made of the beginning.** Rings become the icon, tiles become the button, ink becomes the word. No new object enters in the last act.
9. **End small and calm.** Type fills a third of the frame, recedes 0.01–0.05% per frame; name, then sentence or date, then address, one per card.
10. **Music decides the cuts when it has a pulse.** Both Clerk films sit on a 120 BPM grid with whole-second shots, and the level drops before a big cut. The two Linear films use ambient sound and are not beat-locked.
11. **Finish follows the look.** Fringe and halo only in the Clerk films, grain only on paper. Never add them by default.

## Before you storyboard: six questions

1. What is hard to show in this brief, and what form solves it?
2. What does the viewer ask at each act, and which act answers?
3. What is the one rule or object they will learn in the first 5 seconds?
4. Where is the peak of reading, and what is the relief?
5. For each cut: what crosses it, in which direction, at what speed?
6. Which two or three moments does the music mark?

## Shot-list skeletons (invented from the five, to adapt)

- **Object, 30–40 s:** 4–6 macros of 2–5 s, each with one thing growing → one eased pull-back of 5–7 s → title 3–6 s → logo 3–5 s.
- **Process, 30–40 s:** one agent through 5–7 stops → a second system joins → pull back into the mark → name → address.
- **Invitation, 20–30 s:** the word being made, unreadable, for 60% → the word, flat → date → address.
- **Proof, 60–75 s:** (claim title 1–2 s → UI proof 4–10 s) x 5–7 → everything in one place → customers → logo.
