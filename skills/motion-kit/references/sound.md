# Sound: made outside the skill

Films from this skill are **silent**, and complete that way: the story, the claims and the end read with no sound (that is also how most feeds show them). Deliver the silent film first, always.

Sound is a separate job, when the user wants it. Offer it once, in one line, at the hand-off. The skill generates no music, effects or voice. What it has is the way to choose, place and level sounds that come from elsewhere: `scripts/mix.py`.
The method below made the two soundtracks that the author of this skill scored 10 out of 10. Tracks synthesised in code, tried for ten films, were always the weak part: never use them as a stand-in.

**The picture is approved first**, and is never rendered or cut again to suit a track without the user's word.

## 1. Where from

In this order: a track, voice or sound library the user already has; a generator you or the user can reach (ElevenLabs or another); a licensed library. Check the tools and connectors of this session before saying that it cannot be done.
A paid generation needs the user's yes, with the cost (four takes of music and two of each effect: about 2,600 ElevenLabs credits for a film of 40 s, 3,100 for one of 46 s. Music costs by the second).
With no generator the steps are the same: two or three candidate tracks from a library, single recorded effects, then § 3 onwards.

## 2. The brief, from `src/<id>/timing.ts`

Seconds are `frame / FPS`. Write the list first:

| Part | What to decide |
|-|-|
| Film | the feeling at the start and at the end, the brand in three words, what it must not sound like |
| Music | tempo, where it is quiet, **the one second where it opens** (the turn of the film), a place where it steps back (a calm scene), the second of the last hit and how long it rings |
| Effects | what the eye sees touch, land, open or leave. Each is one physical thing ("felt marker on paper"), with its frame. Small things that repeat (keys, clicks) are quiet; two or three moments are large. Nothing for a move that no one would hear |
| Voice | only when the brief has one: exact words, language, the seconds they fit in. It never reads out what is on screen |

**Tempo.** With cuts on a grid it is `60 × fps / frames between beats`. Otherwise try 80 to 130 bpm and take the one whose bars (`240 / bpm` seconds each) fall nearest to the turn and to the last hit.

**Prompts for music.** Describe sound, never the picture: tempo, style, three or four named instruments, production, then the shape in seconds, and "no vocals". A little longer than the film. Two styles, two takes of each. For example:
> Playful minimal electronic funk at 95 BPM, crisp modern production: dry finger snaps, plucky upright bass and a muted staccato Rhodes riff, sparse for the first 9 seconds, then the full groove drops in. Ends on one clean final chord. No vocals.

Expect the tempo and perhaps the first drop to be obeyed; a break or an ending at a given second usually is not. Those are made in the mix (§ 4), so do not spend takes on them.

**Prompts for effects.** One sound per generation, 0.5 to 1.5 s, two takes: the object, the material, how it ends, "close-mic, dry". *Single soft key press, creamy thock, close-mic, dry.* *Short airy whoosh, rising, then stops clean.* *Small glass bell, one strike, close-mic.* Two sounds in one prompt blur together.

## 3. Choose by measuring

`mix.py` needs numpy and scipy, which the template does not install: `python3 -m venv .venv && .venv/bin/pip install numpy scipy`, then `.venv/bin/python` in place of `python3` below.

```bash
python3 scripts/mix.py takes audio/*.mp3 --bpm 95 --cuts 10.1,30.3
```

For music: tempo, `first` (the second of beat 1), the level of every bar in all, bass and treble, and how far each named cut is from a beat. Take the one that **opens by itself on the turn** (a jump in the bass column) and whose bars fall on the cuts, within about 40 ms. If the turn sits a beat away, start the track later or earlier.
For effects: the loud moment inside each file. It is never at 0, and it is what has to land on the frame.
`first` is a measurement, not an ear. A hi-hat between the beats can sound louder than the beat, so it follows the low drum; where the output says **syncopated** or **not clear**, compare `first` with the second where the bass comes in: the drop is nearly always beat 1. Half a beat wrong and every cut on the grid is wrong.

## 4. Mix

One script per film, `src/<id>/mix.py`, run from the template's folder with `python3 src/<id>/mix.py`:

```python
import sys; sys.path.insert(0, 'scripts')
from mix import Mix
m = Mix(seconds=40, fps=30)
m.music('audio/music2.mp3', bpm=95, first=0.01)
m.jump(m.bar(14), m.bar(15))                        # cut on a bar line, to the track's own ending
m.muffle(27.7, m.bar(12))                           # the calm scene: the music goes behind a wall and opens on the beat
m.gain([(0, 1.5), (9.9, 1.5), (10.05, 1)])          # the quiet start a little up; the drop must still hit
m.ring(m.bar(15))                                   # the last hit rings into a small room
for i in range(6): m.fx(f'audio/key{1 + i % 2}.mp3', frame=358 + 3 * i, db=[-13, -15, -12.5, -15, -13.5, -14][i], rate=[1, 1.07, .95, 1.03, 1.1, .98][i], lo=140)
m.fx('audio/click1.mp3', frame=443, db=-9, duck=2)
m.fx('audio/whoosh1.mp3', frame=288, db=-9, rate=.8, lo=350)
m.save('audio/mix.wav')
```

- **The opening of the track is too long**: `music(..., start=4)` leaves out its first 4 s, so that it opens on the turn. Bar 0 is then the first bar after the start.
- **The track is too short**: `m.repeat(m.bar(12), m.bar(16))` plays four bars once more, and `times=2` twice. Repeat 4 or 8 bars, never an odd number, and hide the seam inside a `muffle`. `jump` can be used as often as needed, in the order of the film; both come before `gain`, `muffle` and `ring`.
- **The loud moment lands on the frame** where the thing touches, not where it starts to move (`fx` does it; `on=` when the moment is another one). A whoosh peaks where the move is fastest.
- **Nothing repeats exactly.** Two takes in turn, `rate` within ±10%, level within ±2 dB, `pan` a little to the side where it happens.
- **Sounds with a pitch belong to the music.** Tune bells and chimes to notes of its key with `rate = wanted Hz / measured Hz`, rising with each one when the film counts up.
- **The music steps back 2 or 3 dB** (`duck`) under clicks and landings, no more, or it pumps.
- **A slowed sound sinks.** Below about 120 Hz a phone plays nothing: `lo=300` on slowed whooshes.
- **Silence is an effect too**: the muffled scene is what makes the opening after it feel large.
- A voice goes in like an effect (`on=0`, `duck` does not hold for a sentence: lower the music there with `gain`, 6 to 9 dB).

`save` prints, for each effect, how far it stands over the music in its best octave: aim at 5 dB or more, raise or filter what it marks, and lower what is above 20 when it is not one of the large moments. Say `small=True` for a sound that only supports another one or falls together with the kick (the third landing of a crowd): the report counts it and does not ask for it to be heard alone. A sound that tells the story (the click, the letter, the yes) is never small. It also gives the loss in mono (phones), and writes the music and the effects alone beside the mix.

## 5. Join and hand over

1. `npm run sound <id> -- audio/mix.wav`: levels to −14 LUFS under −1.5 dBTP, copies the picture untouched, writes `master-sound.mp4` beside the silent master. Keep both.
2. **Somebody listens.** You can measure a level, not a melody. Say plainly that it was measured and not heard, ask the user to listen before it goes anywhere, and never say that it sounds good. Offer the second-best take of the music as the first thing to change.
3. **Rights.** Paid media needs a licence that covers it, for a generated track too (it depends on the user's plan with that service). Ask, and write down the source of each sound.
