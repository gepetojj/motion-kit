# clerk-agent-metrics: context, progression, transitions

2891 frames at 60 fps, 48.2 s, no voice. Read in this order: why the film exists, how it builds, how each scene hands over to the next. Statements about intention are a reading
of the picture; numbers are measured. Strips of the scene changes: `transitions-*.jpg`, rebuilt from the video (`../index.md` § Reference images).

## Context
- **Sells:** agent metrics in Clerk's dashboard: how many AI agents act for your users, which clients they come from, what share of use is theirs. Clerk's changelog of 2026-12-08 describes agents joining
  the Overview metrics (https://clerk.com/changelog/2026-12-08-redesigned-overview).
- **To:** developers and founders who already know Clerk. Nobody explains what the company does.
- **Problem for the director:** the news is a page of charts. Shown flat it is a screenshot.
- **Answer:** treat the page as a landscape and let the numbers themselves tell the story. No headline appears until 36 s, so the picture has to be read, and it can be: "Active 397" → it grew →
  who they are → how many each → what share. The last line only names what the viewer has understood.
- **Form serves message:** "at a glance" is argued by contrast. The film makes you travel over the page for 29 s, then shows all of it in one look, then says "at a glance".

## Progression

| Act | Time | Question it answers | Information | Energy |
|-|-|-|-|-|
| 1. Hint | 0–6 s | what am I looking at? | a number, two labels, mostly blur | music fades in, −39 → −10 dB; then drops to −19 just before 6 s |
| 2. It grows | 6–14 s | is it going up? | bars along the axis (4 s), the same bars from the front (4 s) | full music from the first cut on; violet fills up to about a third of the frame |
| 3. Who and how many | 14–22 s | who is it? | five clients by name, then 167 and 107 | colour withdraws; it ends on bare white numbers and a dip to −16 dB |
| 4. How much of the total | 22–29 s | does it matter? | arc and percentage, 0 → 70% | longest macro (6.9 s); the camera rolls 22 degrees and speeds up: the only unstable moment |
| 5. Whole | 29–36 s | how do they fit? | every part seen before, in place | camera backs away fast, then almost stops |
| 6. Name | 36–48 s | what is it called, whose is it? | one sentence, then the logo | still; the music leaves only at the end |

- **Rhythm of cuts (s):** 6.0, 4.0, 4.1, 4.0, 4.1, 6.9, 6.9, 6.1, 6.2. Long, four short and even, then long to the end.
- **Order of information:** result → trend → actors → amounts → proportion → whole → name. Each shot needs the one before.
- **Colour as energy:** almost none (act 1), most (act 2), outlines (act 3), none (counters), one large arc (act 4), all together (act 5), none (act 6).
- **Tension** comes from not seeing. The share of the page in frame stays tiny until 1737, while the parts pile up.

## Transitions

All eight are hard cuts. Speeds are px per frame at the frame centre, measured over 8 frames on each side.

| Cut | Leaves → enters | What carries the eye | Movement across the cut | Sound |
|-|-|-|-|-|
| 360 (6.0 s) | KPI cards → an empty axis, one white line | same diagonal: the page runs up to the right in both | drift right +0.2 → left −0.2; both nearly still | the hit: −17 → −9 dB. Music returns exactly here |
| 598 (10.0 s) | full row of bars, diagonal → the same bars from the front, first three already grown | the bars; the axis turns from diagonal to a level line | sideways → downward 0.6 | none |
| 842 (14.0 s) | large violet field → grey list, first dashes already drawn | none; a contrast cut, full to empty. The next shape fills in 24 frames | down 0.7 → left 1.0 | none |
| 1081 (18.0 s) | five outlined rows → a zero | the eye jumps from a crowd to one digit in the centre | left 1.1 → left and up 3.0: same way, faster | none |
| 1325 (22.1 s) | 107, sharp, with a third number entering → "1%" already counting | a number in the centre on both sides | left and up 5 (speeding up) → rotation only | the second hit: −18 → −9 dB |
| 1737 (29.0 s) | gauge close → gauge again, small, with its neighbours | the arc: it sits low right, so the eye finds it and looks around | backing away 0.12% → backing away 0.16% per frame: it is one continued move | none |
| 2152 (35.9 s) | whole page, nearly still → empty ground; first word appears about 10 frames later | nothing; a breath | still → still | none |
| 2520 (42.0 s) | sentence, left → logo, centre | nothing; a full stop | still → −0.04% | none |

**How it hands over.** (1) Within an act, a cut keeps one thing: the diagonal, the bars, a centred number, the arc. (2) Between acts it empties the frame, then fills it again. (3) Something is already
moving on the first new frame, except at the two title cards. (4) The music hits coincide with two act changes, 6 s and 22 s, 16 s apart (8 bars at 120 BPM). A third phrase starts at 38 s under the title, with no
picture event.

## Look
- **Data as landscape:** bars, rows and numbers lie on a tilted surface; the far end and the near end lose focus.
- **Light comes from the data:** white caps glow and spill a violet edge on the bars; the ground is a dark grey with a faint grid, not black.
- **Fine second layer:** dashed grid lines, small labels and a blurred ghost under each number. They are barely readable and still make the page real.
- **One colour family:** violet at three strengths, plus white.

## Shots

| Frames | What happens | Device |
|-|-|-|
| 0–359 | "Active 397", "New", "Reactivated" from very close, slow drift, both ends out of focus | tilted plane macro |
| 360–597 | a line, then stacked bars rise one after another away from us | staggered growth |
| 598–841 | the same bars from a low front angle; camera pushes 1 → 1.134 | low angle |
| 842–1080 | client list; a dashed outline runs round each row, its length is the value | outline as bar chart |
| 1081–1324 | counters 0 → 167, 0 → 107, one beat apart, each with a ghost on the surface | floating counters |
| 1325–1736 | arc fills with its number while the camera rolls | arc fill with camera roll |
| 1737–2151 | pull-back to the whole page | pull-back reveal |
| 2152–2519 | title: grey context line, white claim line | word slide with focus |
| 2520–2890 | logo, receding | calm logo |

**Flaw to avoid:** the gauge ends at 70% in close-up and reads 63% one frame later in the wide (1736 → 1737). Drive every shot from one data source.
