# The reference library

Each entry is a real film measured frame by frame. A new film takes its devices and numbers from one entry (or one per act), never from
taste. Pick by what the story needs to show, then by look.

| Entry | Length | Look | Best for | Status |
|-|-|-|-|-|
| [ai-studio-voice](ai-studio-voice/README.md) | 92 s, 16:9 | black ground, light as event, colour per chapter, Google Sans + Inter, redrawn dark UI, dot orb, waveform, kinetic titles, karaoke | software launch, a flow demo (create → use → repeat), AI and audio products, premium and calm | cloned (SSIM 0.967) and measured |
| [eleven-realtime](eleven-realtime/README.md) | 71 s, 16:9, 30 fps | monochrome: ivory and graphite, soft grey light fields, one orb, quiet Inter-style type, no colour, no cursor | developer, API and voice products, conversation and agent demos, model-family stories, calm premium | cloned (SSIM 0.977) and measured |
| [notion-calendar-ios](notion-calendar-ios/README.md) | 15 s, 16:9, 30 fps (12 fps held) | flat and light: ivory and white grounds, black Inter-style type, redrawn iOS dock and pale calendar blocks, no light, no blur, hard cuts, loops | mobile and consumer app launches, flat-UI feature stories, short loops, typed one-word headlines over the product | cloned (SSIM 0.972) and measured |
| [dot-assistant](dot-assistant/README.md) | 35 s, 16:9, 30 fps | salmon-pink ground, white chat and app UI, black bold sans titles, an orange fuzzy 3D mascot, two live-action shots with a glass notification card, black call card | AI assistant and agent launches, service-business stories, products shown through messages and calls, anything that mixes footage or 3D with built UI | cloned (SSIM 0.972) and measured; footage and 3D are plates (`plates.md`) |
| [clerk-agent-metrics](clerk-agent-metrics/README.md) | 48 s, 16:9, 60 fps | near-black dashboard filmed as a tilted plane under a macro lens, violet accent, floating type, one pull-back reveal, 120 BPM | data, dashboards, lists, admin and developer products whose UI is plain when flat | measured, partial re-synthesis |
| [linear-loops](linear-loops/README.md) | 40 s, 16:9, 60 fps | black and white instrument drawing, a light pulse on rings, mono capitals, rings become the icon | automation, agents, pipelines, cycles; products with no screen to show | measured, partial re-synthesis |
| [clerk-userbutton](clerk-userbutton/README.md) | 33 s, 16:9, 60 fps | thick 3D interface parts, violet edge light on near-black, macro lens, 120 BPM | one component, icon or button; design systems; a redesign | measured, partial re-synthesis; the tiles are plates |
| [linear-orbit](linear-orbit/README.md) | 29 s, 16:9, 48 fps | ink on paper under a macro lens, grey and black only, frosted pane, small type | events, dates, name and brand reveals | measured, partial re-synthesis; the paper is best as a plate |
| [notion-notetaker](notion-notetaker/README.md) | 74 s, 16:9, 24 fps (12 fps held) | flat and light, big black titles, real UI, large leaning cursor, cuts matched in motion | products with many features, each claim followed by its proof | measured, partial re-synthesis |

**[look.md](look.md)** says what makes the frames of all nine rich, why our first films looked plain, and how to check a still. Read it before building stills.

**[patterns.md](patterns.md)** says what they have in common (drawn from the last five): how each form answers a difficulty in the brief, how they progress, how scenes hand over, two schools, eleven principles, six questions before a storyboard, shot-list skeletons. Read it before choosing a direction. Then read the chosen entry's `beats.md` whole: context, progression, every transition.

## Reference images

The skill ships what was measured, not the films. Their frames belong to the companies that made them, so no entry holds any. Two ways to work:

**With the film** (better: seeing the frame beside your still is the strongest check there is). Ask the user for the file, or for leave to look for it; it was published by its maker under the name below. Then

```bash
python <skill>/scripts/study/refimages.py <skill>/references/library/<entry> <video.mp4>
```

writes `frames/NNNN.jpg`, `sheet.jpg` and `transitions-*.jpg` into the entry, under the names used all over these files. It refuses a file with another frame rate and warns when the length differs. They stay on this machine: never in a repository, never in a film.

| Entry | Film | Maker | Frames, fps |
|-|-|-|-|
| ai-studio-voice | Google AI Studio voice launch, with voice design and replication | Google | 2763, 29.97 |
| eleven-realtime | Eleven Realtime launch, Mini and Max | ElevenLabs | 2131, 30 |
| notion-calendar-ios | "Notion Calendar, rebuilt for iOS" | Notion | 450, 30 |
| dot-assistant | "Meet your dot in ChatGPT" | OpenAI | 1061, 30 |
| clerk-agent-metrics | "Now in Clerk: Agent metrics at a glance" | Clerk | 2891, 60 |
| linear-loops | "Loops. Now available in Linear" | Linear | 2427, 60 |
| clerk-userbutton | "Components 2.0 <UserButton />" | Clerk | 1972, 59.94 |
| linear-orbit | "Orbit", event teaser | Linear | 1372, 48 |
| notion-notetaker | "Meet Notion Notetaker" | Notion | 1766, 24 |

**Without it.** Every number still holds: `beats.md` says what is on screen in each range, `measurements.md` how it moves. For the finish of a still, compare with the bar images of `<skill>/template/gate/<drawn, interface or stage>/` (finished films made with this skill, shown by `npm run gate`), with the
`sheet.jpg` of `evals/films/<id>/` and with `resynth.jpg` where an entry has one. Wherever a method file says "beside the reference", that is what it means then; say in the report that the reference was not seen.

## Device index

Where to find each device, by entry and reference frames. With the film at hand, look before building: `frames/NNNN.jpg` is the nearest key
frame, and `strip.py` renders any range. Without it, read the device's row in `beats.md` and its numbers in `measurements.md`.

| Device | What it does for the story | ai-studio-voice | eleven-realtime | notion-calendar-ios | dot-assistant |
|-|-|-|-|-|-|
| Word alone on black | the hook; one idea before anything moves | 0–40 | — | — | — |
| Hero object born from particles | gives the product a body the film can return to | 40–62 (orb) | — | — | — |
| Sentence built on the beat | the question or claim, word by word | 62–107 | — | — | — |
| Colour wash | an act change; resets attention | 130–150, 2352–2366 | — | — | — |
| Giant word out of the wash | the headline, physically big | 135–200 | — | — | — |
| Tracking stretch | emphasis at the end of a headline line | 206–218 | 1869–1920 (title letter spacing) | — | — |
| Waveform | sound or data made visible | 224–281, 1119–1295 | 80–187 (inside the black disc) | — | — |
| Shape cut (object becomes the next) | continuity across a scene change | 282–311 (wave → button), 1570–1615 (pill → bar → card) | 503–507, 1056–1061 (orb becomes the ground), 1817–1873 (rings → lens → ivory) | 390–449 (icon shrinks into the dock) | 1029–1060 (ChatGPT mark morphs in) |
| White flash | a hard cut that feels continuous | 309–311 | 26, 79, 471, 494 (ivory passes) | — | — |
| Word rise (masked, decay) | every title or label entry | 317–340 | 1864–1868, 1989–1996 (word swap) | 50–74, 300–308 (whole words, held steps) | 0–60 (title words), 954–1000 |
| Cursor press with state change | the user acts; the product answers | 345–357, 610–651 | — | 0–37 (touch press on an icon, pie sweep) | 721–737 (cursor arrives, click, title pops) |
| Full colour field | one of 2–3 hero moments | 360–499 | — | — | — |
| Camera push into the target | focus moves to what matters | 388–471, 620–651 | — | 303–358 (devices rise with a zoom, no camera) | 749–779 (web app zooms in), 428–454 (phone chat zoom) |
| Chapter title with echo | a new chapter, large | 478–499 | — | — | — |
| Title becomes a label | the chapter title turns into the UI | 500–548 | — | — | — |
| Real typing with ghost placeholder | input that feels live | 548–605, 2042–2153 | 1997–2042 (url, caret only) | 120–127, 170–178 (clip edge, no caret) | — |
| Cascade of buttons | UI arriving with hierarchy | 589–611 | 1709–1725 (pill labels typed in) | 136–145 (calendar blocks pop in) | — |
| Close-up push with press | the decisive click | 620–651 | — | — | — |
| Stack and slide cards | several results, one at a time | 664–894 | — | — | — |
| Glow per item | colour says which item is active | 664–894 | — | — | — |
| Karaoke caption | words heard or read, in time | 685–879, 1467–1521, 2366–2595 | 507–920, 1061–1768 (transcript) | — | — |
| Light sweep on success | a result is saved | 991–995 | — | — | — |
| The real product, redrawn | proof it exists | 998–1127 | — | — | 199–604 (phone chat), 704–853 (web app) |
| Kinetic chapter phrase (display cut) | a new capability, said big | 1296–1373 | — | — | — |
| Zoom through a letter | a chapter into the next | 1374–1425 | — | — | — |
| Light fills an object | something comes to life | 1448–1466 | — | — | — |
| Neon morph (liquid glass) | a process running, then a result | 1570–1615 | — | — | — |
| List in depth | choice among many | 1729–1911 | — | — | — |
| Type around an object | a phrase framing the product | 1912–2010 | 1869–1926 (ms numbers around the title) | — | — |
| Camera rides the object | a panel that stays readable while it moves | 2011–2193 | — | — | — |
| Animated gradient bar | generation in progress | 2194–2220 | — | — | — |
| Talking dot orb with paragraph karaoke | the proof: the product doing its job | 2366–2595 | — | — | — |
| Calm title on black | the call to action | 2596–2654 | 1990–2130 (on ivory) | — | 954–1060 (on white) |
| Small address that settles | the end | 2655–2758 | 1997–2130 (url) | — | — |
| Logo typed by letter insertion | the brand builds itself, letter by letter | — | 0–46, 1922–1989 | — | — |
| Black disc growing on ivory | a shape takes over the frame; the ground flips | — | 80–187 | — | — |
| Orb meet-and-split | two characters (sizes) become one story | — | 160–187, 245–352 | — | — |
| Half-split reveal with bracket labels | a use-case list appears from a divided object | — | 245–352, 960–1042 | — | — |
| White panel wipe | the ground flips to light for the labels | — | 352–484 | — | — |
| Chat transcript over a soft light field | the product at work, with no UI chrome | — | 507–920, 1061–1768 | — | — |
| Tool-call line | the agent acts, not just talks | — | 1396–1441 | — | — |
| Orbit with pill labels | what is inside the product, around its orb | — | 1692–1768, 1769–1816 | — | — |
| Eye-shaped lens opening | an intersection of two rings becomes the next ground | — | 1817–1873 | — | — |
| Latency number wheel | a number the film wants you to feel | — | 1869–1926 | — | — |
| Held 12 fps animation | a flat, tactile pulse; every value steps together | — | — | 0–449 (changes on 5k and 5k+3) | — |
| Phone rises, title types below | the product appears and says what it is | — | — | 45–116 | — |
| Pinch zoom on a word | a headline scaled by touch dots | — | — | 185–198 | — |
| Block typed in then dragged | a UI action shown by finger dots | — | — | 205–280 | — |
| Sidebar slides in | a new capability enters as a column | — | — | 240–292 | — |
| Devices rise and converge | one product, several screens | — | — | 303–388 | — |
| Loop to frame 0 | the end is the start; the film repeats | — | — | 390–449 | — |
| Footage plate under a rebuilt glass card | live action keeps the story human; UI sits on it | — | — | — | 110–198 (hedge), 854–953 (sofa) |
| Notification card scales in, climbs off | a message arrives from the product, then leaves | — | — | — | 111–119 in, 191–198 out; 855–863 in, 945–953 out |
| Phone rises, chat zooms, bubbles pop in | a conversation with the product, one message at a time | — | — | — | 199–214 rise, 229–255 zoom, 443–473 zoom out |
| Call card drops in, timer ticks | the product acts by voice | — | — | — | 605–703 |
| Web app zooms on a built ground | the working product, tight on one document | — | — | — | 704–853 |
| 3D character sprite beside the type | a character that carries the brand; position and scale only | — | — | — | 0–109 (bounces under the title), 704–853, 954–999 (turns) |
| Logo mark morphs (pinwheel to knot) | the end mark, as a plate | — | — | — | 1029–1060 |

## Device index: entries of 2026-12-28

A second table, because one with nine entry columns cannot be read. Same rules as above.

| Device | What it does for the story | clerk-agent-metrics | linear-loops | clerk-userbutton | linear-orbit | notion-notetaker |
|-|-|-|-|-|-|-|
| Tilted plane macro | plain UI or a diagram becomes an object | 200–359, 842–1736 | 0–1476 | 598–1316 | 0–855 | — |
| Focus rack | moves attention without a pointer | — | 1100–1160 | 780–1018 | — | — |
| Pull-back reveal | the fragments turn out to be one thing | 1737–2151 | 1477–1870 | 1317 (by a cut) | 856 (by a cut) | — |
| Light pulse on a path | a process running, step by step | — | 60–1416 | — | — | — |
| Rings become the icon | the story ends as the mark | — | 1477–1870 | — | — | — |
| Many tiles become one | separate parts form one product | — | — | 120–359 | — | — |
| Ink draws the word | a name being made, unreadable until the end | — | — | — | 0–855 | — |
| Frosted pane curtain | one fact replaces another, softly | — | — | — | 934–980 | — |
| Outline draws round a row | items switch on in turn | 844–1000 | — | — | — | — |
| Counter and arc fill | a number the film wants you to feel | 1081–1736 | — | — | — | — |
| Words slide into focus | a title entry with no pop | 2164–2230 | — | — | — | — |
| Vertical title swap | name, then sentence, in one place | — | 1998–2049 | — | — | — |
| Title makes room for the logo | the name and the brand on one card | — | — | 1619–1665 | — | — |
| Claim title, then UI proof | a rhythm for many features | — | — | — | — | 65–1481 |
| Motion-matched cut (`kit/match.ts`) | a cut nobody feels | 1081, 1737 | — | 360 | — | 109, 193, 487, 575 and 23 more |
| Agent crosses the cut | the viewer follows one thing through several shots | — | 121, 1029, 1249 | — | 144, 583 (the line) | — |
| Same object, same place, new scale | a jump in distance without losing the subject | 1737 | 508 | 360, 598 | — | — |
| Waveform becomes text | sound turns into words | — | — | — | — | 4–53 |
| Leaning cursor | a hand with weight | — | — | — | — | 287–340, 730–790 |
| Accelerating logo roll | social proof, fast | — | — | — | — | 1602–1702 |
| Rivals dragged away | "one app" as an action | — | — | — | — | 1518–1601 |
| Held 12 fps animation | a flat, tactile pulse (also notion-calendar-ios) | — | — | — | — | 0–1765 |
| Calm receding logo or address | the end | 2520–2890 | 2156–2426 | 1557–1971 | 1136–1371 | 1716–1765 |

## Adding an entry

`/motion-kit study <video>` or `clone <video>` writes `library/<slug>/` with the same files as ai-studio-voice (README, beats,
measurements, frames.json) and adds a row above and its column (or rows) in the second device table. Add new devices as rows; start a third table after five columns.

