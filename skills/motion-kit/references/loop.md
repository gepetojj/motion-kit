# A loop beside something else

Read this when the film runs for ever next to something people are using: the panel of a login screen, the head of a site, a stand at a fair. It is not a short film: people arrive at any second, nobody waits for an end, and
the thing beside it matters more. The example behind these rules is a wheel of conversations beside a login form (20 s, one take, "very good").

## In the look sheet

Add two lines under `Film:` (the kind stays drawn, interface or stage):

    Loop: yes
    Place: right panel of the login, 0.65 to 0.96 wide to high; the upper 28% stays quiet for the page's headline

The sheet then asks for one distance or more, no macro, and `the seam` in place of `the end`. Everything else holds, the drawn route too.

## What makes it work

1. **The movement is the loop.** Something that returns by its nature: a wheel, a belt, a tide, a day. Half a turn of a wheel that carries everything twice is the same picture. A fade from the end to the start is a cut that hides badly.
2. **No story in order.** Any second is a good first second. What happens, happens again to the next one.
3. **Calmer than the form.** One thing at a time, about 2.5 s for each; the brightest thing on the page is still the button. Look at it inside a picture of the page, never alone.
4. **A quiet zone for the page's words**, written in `Place:`. The film has no headline of its own: the page's text is real text, sharp, translated and read by screen readers.
5. **It is cropped by the window.** Measure the real page at its extremes (small laptop, large screen, tablet) and keep what matters inside the smallest crop. A band at the top of a phone is another cut with its own camera, not a crop.
6. **Every value is a function of `frame / DURATION`** with a whole number of turns: noise and drift too. The last frame is the one *before* the first.

## Making it

`npm run farm <id>` as any film (silent: a page may not start a sound), then

    npm run loop <id> [-- --width 1080]

It fails when the picture jumps at the seam or the first frame is shown twice, writes `seam.jpg` (look at it), and makes `loop.webm` (AV1), `loop-hevc.mp4`, `loop.mp4` (H.264) and `poster.webp`. Aim for 3 MB or less in the first; if it is far above, there is grain or
too much moving at once. Watch two turns in a row in a browser: a change of speed at the seam shows only there.

## In the page

- `<video autoplay muted loop playsinline poster aria-hidden="true">` with the sources in the order AV1, HEVC, H.264, each with its `type`.
- `prefers-reduced-motion`: the poster alone. Its frame must stand as a picture.
- Load it only where it is shown: a video hidden by CSS on a phone is still downloaded. The poster holds the place, so that nothing moves when the film arrives.
- Files on a site are cached for long: a new version has a new name (`-v2`).
- Say which browsers were tried. Chromium here says nothing about Safari.
