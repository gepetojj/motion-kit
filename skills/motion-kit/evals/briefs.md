# Proof briefs

Briefs that pull the skill away from any one reference. Run them after a change to the kit, the checks or the direction step, and compare with
`films/<id>/sheet.jpg`. Farol, Recado, Serra Alta, Compasso and Leafmark are fictional. Spark CRM belongs to the author of the skill. **Kahoot!, Wise and Havaianas are real brands with no part in this**: those films are
independent exercises, not commissioned, endorsed or approved by them; the names and trademarks are theirs. Their logos and typefaces are not bundled, and the end cards are blanked in the sheets.

All films but Leafmark were made for a Brazilian audience, so the words on screen are in Portuguese; the English is in the table below. A film's language is the brief's: nothing in the kit depends on it.

| Film | On screen | In English |
|-|-|-|
| `farol` | Visto há 40 segundos / Corrigido agora / Resolvido antes da primeira reclamação. | Seen 40 seconds ago / Fixed now / Solved before the first complaint. |
| `recado` | A clínica fechou. O paciente, não. / A recepção que não fecha. | The clinic closed. The patient did not. / The front desk that never closes. |
| `domino` | Algo vai cair hoje. / Visto 40 segundos antes. / Acha a falha antes do efeito dominó. | Something will fall today. / Seen 40 seconds before. / Finds the fault before the domino effect. |
| `serra`, `cume` | A 1.200 metros. / Torrado há 48 horas. / Na sua porta ainda fresco. | At 1,200 metres. / Roasted 48 hours ago. / At your door, still fresh. |
| `pix` | A IA lê o comprovante. / A venda já vem pronta. / O gestor aprova. / Do Pix à comissão, sem planilha. | The AI reads the receipt. / The sale comes ready. / The manager approves. / From Pix to commission, no spreadsheet. |
| `compasso` | Lívia cancelou a aula das 18:00. / Aceitou às 17:44 | Lívia cancelled the 18:00 class. / Accepted at 17:44 |
| `kahoot` | Alguém sabe? / A luz: 8 minutos. A turma: 5 segundos. | Does anyone know? / Light: 8 minutes. The class: 5 seconds. |
| `wise` | Cada fronteira tira um pedaço / E se ninguém atravessasse? / Não atravessou. Chegou. | Every border takes a piece / What if nobody crossed? / It did not cross. It arrived. |
| `havaianas` | A cor ficava embaixo. / Até os surfistas virarem. / Top. Desde 1994. | The colour was underneath. / Until the surfers turned them over. / Top. Since 1994. |

| Id | Brief | Tests |
|-|-|-|
| `farol` | Farol, monitoring for small software teams. "Finds the fault before the customer complains." 16:9, 13 s, dark navy, cream, one amber. Fact: a slow payments alert, seen 40 seconds ago, fixed. | a dark brand that is not the reference's black and green |
| `recado` | Recado, a receptionist on WhatsApp for clinics. A patient writes at 21h47 and is booked for Tuesday 9h20. 9:16, 13 s, cream paper, dark green ink, one green. | light ground, vertical, safe area, UI on paper |
| `serra` | Serra Alta, coffee grown at 1,200 m, delivered 48 h after roasting. 4:5, 13 s, terracotta, cream and coffee brown. | a product with no screen, flat colour, a changing ground |

| `domino` | The Farol brief again, made after the owner's verdict: "Algo vai cair hoje." / "Visto 40 segundos antes." / "Acha a falha antes do efeito dominó." 16:9, 15 s, 3D. | a concept with matter, light and lens (`references/stage3d.md`) |

| `cume` | The Serra Alta brief again: "A 1.200 metros." / "Torrado há 48 horas." / "Na sua porta ainda fresco." 4:5, 14 s, 3D. | daylight, colour, a food product without footage, vertical |

| `spark` | Spark CRM (real brand), the Spark Agent: a night switchboard whose cords plug themselves in. 9:16, 20 s, 3D. | a real brand and product, claims checked, integrations, a real logo |

**Owner's scores** (2026-12-28): farol 7.5, recado 7, serra 7 out of 10, "bland, artistic quality well below the references". They stay here as the level that
does **not** pass. `domino`: 9.5, "creative, and it used the artistic resources in its own favour". `cume`: 9.5, "very good". `spark`: **10** for animation and motion; the soundtrack is what could be better. **That is the level to match.**

Fresh sessions with v1.2.1: a follow-up film for the same real brand, drawn from its site, scored **7** ("some creativity, visually not pleasing"): one kind of slab carrying text, one frontal distance, no macro,
glow in place of shadow, plain floor, and the hero gate of `direction.md` § 5 skipped. v1.3.0 answers with `look.md`, `npm run gate`, `kit/matter.ts` and `src/starter3d`.
The Recado brief remade in the same test (paper sign on a door, 3D) scored **8.5**: a structured brief with one event, one hour and one place gave it a world.

The Spark follow-up brief again on v1.3.0 ("O fio da conversa", a stage) scored **9**. With it came the owner's note that opened v1.4.0: complex 3D is not always needed; for SaaS, something in the manner of
Google AI Studio or Clerk works very well too.

| `pix` | Spark CRM (real brand): a sale figure read from a Pix receipt walks through the sale, the approval, the commission and the week. 16:9, 20 s, interface under a lens. | the interface route (`references/interface.md`); scored **9**: "liked it a lot"; the end card (logo and line centred on an empty dark ground) was the part not liked, and was redone in the film's own world (this source) |

A fresh session with v1.4.1, a real SaaS chosen for it (an e-mail API), idea drawn from the site and the documentation: **9**. It chose interface under a lens plus one object by itself. It had skipped the three routes and the last
fresh look; v1.4.2 asks for both in `look.md`.

| `compasso` | Compasso, scheduling and fees for pilates studios (fictional, structured brief). Thursday 17:42, Lívia cancels; Otávio takes the place at 17:44; the class is full again. 16:9, 19 s, light ground. | a light brand; choosing the kind of film with no hint; a fresh session (v1.4.2) |

`compasso` scored **9.5**, "very good": a fresh session now reaches the level of the films made here. It chose a stage for a piece of software, and could say why in one sentence: an empty place in a circle of eight is seen in a room, while a
screen only says "7 de 8". It needs `fonts/quicksand.woff2`.

A fresh session with v1.4.3, a real SaaS (automatic replies to comments), full campaign: a stage, scored **9** for the composition, with a warning from the owner: 3D fitted this time, and must not become the rule. v1.5.0 answers: the kind `drawn` with its own
guide, starter and bar, and routes compared as pictures. The look sheets of the films in `films/` are older than that and have no drawn route. A fresh session with v1.5.0, a real SaaS (a form builder), the first full drawn film: **8.7**, "nice", and it "strongly recalled Notion" (said as an observation, not as praise). The carrier was a pink marker bar that types the question, counts the answers and becomes the name. The look came half from the brand (white, black sans, pen drawings),
half from the kit: two of the three light bar images were Notion's, the guide named the manner after it, and the starter was a calendar in Inter. v1.5.1: other bar images, `whose film` in the sheet, a camera that keeps its subject, a marker and a pen in the kit.
A fresh session with v1.5.1, a real brand far from white and black (a classroom quiz game), 27 s, all drawn: **10**, "really very good". One question nobody wants to answer; whoever answers becomes the shape of the answer; the shyest one wins, jumps and becomes the "!" of the logo.
It worked because the brand's own shapes did the action, a feeling was at stake, and there was one person to follow. v1.5.2: `kit/character.tsx`, `kit/play.ts`, § Characters in `drawn.md` with when **not** to use them, a bar for coloured grounds, a smaller picture for drafts, `review` in several browsers.
| `wise` | Wise (real brand), internal test from its site: the edge between its two greens is a border that takes a piece of every coin; two friends stop crossing it. 16:9, 33 s, drawn, coloured ground, no characters. | a serious brand; a fresh session (v1.5.2); a story told by one line and coins |

`wise` scored **10**, "very good": the second 10 in a row for a fresh session, this time with no character. It worked because the trait only this brand has (two greens that always come together) *was* the mechanism of its own origin story. v1.5.3: `TwoSides`, `cutBy`, `reach`, `npm run stray`, a faster `check`.

| `havaianas` | Havaianas (real brand), internal test from its site: white soles hid their colour underneath, until surfers turned them over. 9:16, 10 s, a stage in daylight. | a thing that is sold; a fresh session (v1.5.3); 10 s; three phrases |

`havaianas` scored **9**, "nice". One gesture carries it: a board falls, the sandals leap and turn, the colour comes up. The model came from shop photographs. v1.5.4 answers its notes: `check` reads words in a 3D scene, `npm run cuts`, `kit/solid.ts` and `product.md`, sheets laid out for 9:16, a master that keeps its last frame.
A loop for a real login screen (v1.5.2, 20 s, one take): "very good"; the look sheet had no place for it. v1.5.4: `loop.md`, `Loop: yes`, `npm run loop`.

| `leafmark` | Leafmark (fictional), an app that keeps the lines people underline in paper books. "Find the line again." 16:9, 21 s, drawn, light ground, English on screen. | the public version of the skill in a fresh session, without the reference films |

`leafmark` scored **9** for its picture, "very good". One coral line is the film: it underlines, is photographed, waits on a shelf, is found, and becomes the ground the name stands on. It is the only example that is complete here, name at the end included, and it runs as it is: copy its two `fonts/*.woff2` to `public/fonts/`.
A film for a real pen, the same day, 38 s, all drawn: **9** too. That is the physical product told without 3D. v1.6.0 answers both: `check` waits for the fonts, § A thing that is sold, drawn, and § Endings to look at in `drawn.md`, `tour`, crops that look where the drawing is, silent films with sound made outside (`references/sound.md`): in both, the synthesised music was bad.

A second film for Spark Agent (v1.7.0, 46 s, drawn, one shot in 3D, with music and effects): **10**, picture and sound together. The product gives each agent a face made from its name, and the film is that rule: "Malu" typed letter by letter, a new body at each letter. It is the first sample in the repository's README. v1.8.0 answers its notes: `Through`, `insert.tsx`, `data-skim`, a beat that follows the drum and not the hi-hat, `start`, `repeat` and `small` in `mix.py`, checks that accept the id of a 60 fps version.

**Next proof wanted**: a loop made from start to finish with `loop.md`.

**Pass**: `check` with no fail, `jumps` 0, `energy` ok; someone who sees only the sheet can say what the object is and what happens to it; no two films
could swap logos; none could be taken for a library entry.

To render one: copy `films/<id>` to `src/<id>` in a project made from the template, add it to `FILMS` in `src/Root.tsx`, `npm run review <id>`.

`domino` and `cume` also need their font in `public/fonts/` (`films/domino/fonts/bricolage.woff2`, OFL). Render with `npm run farm domino -- --samples 24 --res 0.6 --skip-look`. The same commands work for `cume`.
`pix` needs `redhat.woff2` and `clash.ttf`, as `spark` does; render with `npm run farm pix -- --samples 40 --res 0.6 --skip-look`.
`spark` needs `films/spark/fonts/redhat.woff2` and the brand's Clash Display (`clash.ttf`, Indian Type Foundry; not bundled, get it from the brand).
`kahoot` needs the brand's logo outlines (`python logo.py` writes `logo.ts` from the brand's file) and Montserrat Bold and Black in `public/kahoot/` (OFL); neither is bundled. It is an internal test, not an official piece of the brand.
`wise` needs `logo.ts` (`FLAG_P`, the points of the brand's flag, and `LETTERS`, its letters as paths, both from the brand's own svg), the brand's typeface in `public/wise/heavy.woff2` (proprietary: any heavy sans will do to study it) and the flags `br.svg` and `eur.svg`. An internal test too.
`havaianas` needs `logo.json` (a list of outline paths from the brand's own svg, the ten of the wordmark first; not bundled) and Manrope SemiBold and ExtraBold in `public/havaianas/` (OFL). An internal test too, not an official piece of the brand.
