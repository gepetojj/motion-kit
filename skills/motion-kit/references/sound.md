# Sound: made outside the skill

Films from this skill are **silent**, and complete that way: the story, the claims and the end read with no sound (that is also how most feeds show them). The skill makes no music, effects or voice. Deliver the silent film first, always.

Sound is a separate job for tools made for it, when the user wants it. Offer it once, in one line, at the hand-off.

1. **Where from.** In this order: a track, voice or sound library the user already has; a generator you or the user can reach (ElevenLabs for music, effects and voice, or another); a licensed library. Check what tools and connectors this session has before saying that it cannot be done. A paid generation needs the user's yes, with the cost.
   Never synthesise music in code as a stand-in: it was tried for ten films and was always the weak part.
2. **Write the sound brief from `src/<id>/timing.ts`**, so the sound follows the picture:

| Part | What to give |
|-|-|
| Film | length in seconds, what happens, the feeling at the start and at the end, the brand in three words, what it must not sound like |
| Music | tempo (when the cuts sit on a grid: `60 × fps / frames between beats`), where it is quiet, the second where it opens, the second of the end card and how long it rings |
| Effects | five to eight moments at most: second, what is seen, what it is made of ("pencil on paper, close"), how loud beside the music |
| Voice | only when the brief has one: the exact words, language, the seconds they fit in. It never reads out what is on screen |

   Seconds are `frame / FPS`. A film is not cut again to suit a track without the user's word.
3. **Join them.** Mix music, effects and voice into one file, starting at the film's first frame. Then `npm run sound <id> -- track.wav`: it levels the track to −14 LUFS under −1.5 dBTP, copies the picture untouched, and writes `master-sound.mp4` beside the silent master.
4. **Somebody listens.** You can measure a level, not a melody. Ask the user to hear it before it goes anywhere, and never say that it sounds good.
5. **Rights.** Paid media needs a licence that covers it, for a generated track too (it depends on the user's plan with that service). Ask, and write down the source of each sound.
