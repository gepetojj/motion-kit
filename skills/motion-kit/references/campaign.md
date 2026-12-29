# Campaign: from one film to what the media plan needs

Read this when the film will be posted, sponsored or handed to someone who will. A film that is only a 16:9 master is half delivered.

## Formats

One film folder, one composition per format, the same scenes. Scenes read `useFormat()` (`kit/layout.tsx`) instead of fixed positions.

| Format | Size | Where |
|-|-|-|
| 9:16 | 1080x1920 | Reels, Stories, TikTok, Shorts |
| 4:5 | 1080x1350 | feed on a phone |
| 1:1 | 1080x1080 | feed, carousels |
| 16:9 | 1920x1080 | site, YouTube, LinkedIn, a talk |

Design the format that gets the most views first; recompose the others, never crop or letterbox. What changes: where the column sits, line
breaks (`Headline` does it), how many items of a list show. What stays: the concept, the copy, the timing.

## Safe area in 9:16

`useFormat().safe` keeps text 270 px from the top, 670 from the bottom, 65 from the left and 120 from the right at 1080 wide, and
`npm run check` warns about text outside it. These margins are conservative and **unconfirmed**: third-party guides disagree and no official
page with pixel values was found in December 2026. Tell the user to look at the ad manager's own preview before paying for media. The area
outside still needs picture: ground, set, the hero object's tail.

## Versions

Ask which of these the plan needs; do not render all by default.
- **Lengths**: 6, 15 and 30 s. A shorter one drops scenes and keeps device timings; 6 s is the turn and the name.
- **Hooks**: two or three different first 2 s over the same body, to test. Change the idea of the opening, not its colour.
- **Calls to action**: one line per audience. Keep copy in one `copy.ts`, so a version is an object, not a new film.
- **Languages**: the same `copy.ts`; `Headline` re-breaks the lines, and `npm run check` finds what no longer fits or reads.

## The first two seconds and the end

- Frame 0 is already alive and already readable as this brand's world. It is often the cover: set `THUMBNAIL` and look at it at 200 px wide.
- The product or its problem is understood by 2 s, with the sound off.
- The end shows the name, then one action, and holds at least 1.2 s. The logo comes from the user's file, never redrawn.

## Sound

Deliver the silent film: it must work without sound. When the campaign needs a track, a voice or effects, they are made outside the skill (`sound.md`), with a licence that covers paid media, and the silent copy goes along.

## Before it goes out

- The brand's owner has seen: name, logo, colours, every claim. List the claims for them, one per line, with who gave each.
- Fonts, music, footage and people in it: each has a licence for paid media.
- **Remotion's own licence**: free for individuals and for companies of up to 3 people; larger companies need a company licence
  (remotion.dev/license; confirm the current terms there). Tell the user once.
- Files: `<brand>-<film>-<seconds>s-<format>-<version>.mp4`, the cover as PNG, and the captions as text.
