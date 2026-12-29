// Kinetic type: words rising on the beat, sentences that re-centre, karaoke, typing with a caret, chapter titles with echoes,
// and depth of field by screen band. Colours come from the theme (theme.tsx) unless a prop gives them. Every value is a pure function of the frame (pass `f`, or the component reads
// useCurrentFrame()). Defaults come from references/library/ai-studio-voice/measurements.md and the clone's measured tables
// (marketing/motion/video/src/clone); each number names its source.
//
// Rendering rules that every component here follows (build.md, Traps):
// - HTML text only. Gradient fills are N copies of the text in solid colours, each masked by a soft ramp (`mask-image`) and
//   summed with `plus-lighter` in an isolated group: exact interpolation, no SVG gradient text (wrong in video renders).
// - `WebkitFontSmoothing: 'antialiased'` (light-on-dark text is 20–25% heavy without it).
// - Type is positioned by its baseline (`y` is always a baseline), and word advances are measured with the loaded font.
// - Type slides in sharp: no blur derived from speed.
import {useLayoutEffect, useState} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, decay, IO, lerp, rand, rise, whole} from './core';
import type {Ease} from './core';
import {baselineOffset, INTER, inter, measure} from './fonts';
import {parse} from './palette';
import {useTheme} from './theme';

/* ------------------------------------------------------------------ shared ------------------------------------------------------------------ */

/**
 * A fill: a CSS colour, or a gradient across the text's own box: `stops` colours at positions `pos` (0–1 along the gradient
 * line; evenly spaced if omitted), `angle` in CSS degrees (90 = left → right, 180 = top → bottom of the line box).
 */
export type Fill = string | {stops: string[]; pos?: number[]; angle?: number};

/** Type settings shared by every component. `y` is always a baseline. */
export type TypeSpec = {
  font?: string;   // CSS font-family; default the template's Inter
  size: number;    // px
  weight?: number; // variable weight; see each component for its default
  track?: number;  // letter-spacing in em
  opsz?: number;   // optical size (Inter: 14 UI, 24 large typed text, 32 display)
};

/** CSS for a run of type at `lineHeight: 1`, smoothing antialiased. Inter goes through fonts.tsx `inter()`. */
export function typeCss({font = INTER, size, weight = 400, track = 0, opsz = 32}: TypeSpec): CSSProperties {
  if (font === INTER) return inter(size, weight, track, opsz);
  return {
    fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: `${track}em`, fontOpticalSizing: 'none',
    fontVariationSettings: `"opsz" ${opsz}, "wght" ${weight}`, lineHeight: 1, whiteSpace: 'pre',
    WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale',
  };
}

const widthCache = new Map<string, number[]>();
const familyOf = (font: string) => font.split(',')[0].trim().replace(/^["']|["']$/g, '');
function faceLoaded(family: string) {
  let ok = false;
  document.fonts.forEach((ff) => { if (ff.family.replace(/["']/g, '') === family && ff.status === 'loaded') ok = true; });
  return ok;
}

/**
 * Advance widths of `texts` in px with the real font (fonts.tsx `measure`), or null on the first render. Holds the frame
 * with delayRender until the face named first in `style.fontFamily` is loaded in document.fonts (useFonts adds it
 * asynchronously, so `document.fonts.ready` alone can resolve before it exists). Cached per text and style.
 */
export function useWidths(texts: string[], style: CSSProperties): number[] | null {
  const k = JSON.stringify([texts, style]);
  const [w, setW] = useState<number[] | null>(() => widthCache.get(k) ?? null);
  const [handle] = useState(() => (widthCache.has(k) ? null : delayRender(`type: measuring "${texts.join(' ').slice(0, 32)}"`)));
  useLayoutEffect(() => {
    const hit = widthCache.get(k);
    if (hit) { if (hit !== w) setW(hit); if (handle !== null) continueRender(handle); return; }
    const fam = familyOf(String(style.fontFamily ?? INTER));
    let tries = 0;
    const go = () => {
      // invented: poll every 25 ms for up to 8 s (a system font never appears in document.fonts; it is measured after the wait)
      if (!faceLoaded(fam) && tries++ < 320) { setTimeout(go, 25); return; }
      // whiteSpace 'pre': a lone space measures its advance (with 'nowrap' it collapses to 0)
      const r = texts.map((t) => measure(t, {...style, whiteSpace: 'pre'}));
      widthCache.set(k, r);
      setW(r);
      if (handle !== null) continueRender(handle);
    };
    go();
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return w;
}

/**
 * Text painted with a Fill. A gradient is one copy per stop, each masked by its triangular weight along `angle` (weights
 * sum to 1 everywhere) and summed with plus-lighter in an isolated group, so colour and coverage are exact at every edge.
 */
export function Ink({text, css, fill, style}: {text: string; css: CSSProperties; fill: Fill; style?: CSSProperties}) {
  if (typeof fill === 'string') return <div style={{...css, color: fill, ...style}}>{text}</div>;
  const {stops, angle = 90} = fill;
  if (stops.length === 1) return <div style={{...css, color: stops[0], ...style}}>{text}</div>;
  const n = stops.length - 1;
  const p = (i: number) => `${((fill.pos ? fill.pos[i] : i / n) * 100).toFixed(3)}%`;
  const hat = (i: number) => {
    const s: string[] = [];
    s.push(i > 0 ? `transparent ${p(i - 1)}` : '#000 0%');
    s.push(`#000 ${p(i)}`);
    s.push(i < n ? `transparent ${p(i + 1)}` : '#000 100%');
    return `linear-gradient(${angle}deg, ${s.join(', ')})`;
  };
  return (
    <div style={{position: 'relative', isolation: 'isolate', ...style}}>
      {stops.map((c, i) => {
        const m = hat(i);
        return (
          <div key={i} style={{...css, color: c, mixBlendMode: 'plus-lighter', WebkitMaskImage: m, maskImage: m,
            ...(i > 0 ? {position: 'absolute', left: 0, top: 0} : null)} as CSSProperties}>{text}</div>
        );
      })}
    </div>
  );
}

/**
 * A clip whose bottom edge sits `edge` em below the baseline `y`: what is below it is hidden. Use it to reveal a word
 * rising from under a line ("masked rise"). Children are positioned inside with `top: pad`, baseline at `pad + base·size`.
 */
export function Mask({x, y, size, width, edge, font = INTER, children}: {x: number; y: number; size: number; width: number; edge: number; font?: string; children: ReactNode}) {
  const pad = 1.2 * size; // invented: room above the cap height for accents and the rise start
  const side = 0.25 * size; // invented: room for overhangs and italics on both sides
  const top = y - baselineOffset(font) * size - pad;
  return (
    <div style={{position: 'absolute', left: x - side, top, width: width + 2 * side, height: pad + (baselineOffset(font) + edge) * size, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: side, top: pad}}>{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- KineticLine ---------------------------------------------------------------- */

export type Word = string | {text: string; accent?: boolean};

/**
 * Tracking stretch at the end of a headline: scale and letter-spacing opening together.
 * Defaults: lib ai-studio-voice: "two new text-to-speech models" 206–218, scale 1.02 → 1.21 and tracking −0.015 → +0.155 em
 * over 12 frames. Use it on KineticLine (`stretch` prop) or on any block (transform + letterSpacing).
 */
export function stretch(f: number, start: number, dur = 12, scale: [number, number] = [1.02, 1.21], track: [number, number] = [-0.015, 0.155], ease: Ease = IO) {
  // invented: the curve shape of the stretch was not measured; in-out between two rests (motion.md: moves between rests)
  const t = ease(clamp((f - start) / dur));
  return {scale: lerp(scale[0], scale[1], t), track: lerp(track[0], track[1], t)};
}

/**
 * KineticLine: a line of words that land one per beat.
 *
 * Each word appears at its own frame `at[i]` and, with `enter: 'rise'`, starts `dist` px below its rest and settles by
 * `rise()` (lib ai-studio-voice: 59·e^(−0.113·t) px, no opacity, no blur, sharp: words of "Create new voice" 317/319/322).
 * With `enter: 'pop'` a word appears in place in one frame (lib: the S1 sentence, Did 62 … Google? 105, gaps 5–8 frames).
 * `recentre` (centre alignment) moves the whole line to the new centre as each word lands: a jump of 45% at once, then the
 * rest by e^(−0.5·t) (lib ai-studio-voice: S1 sentence, x 702 → 674 → 662 → 653 → 650 → 646 → 644 on "audio" at 86).
 * `mask`: em below the baseline where a clip hides the rising word (false = no clip). In the reference the words arrive
 * whole, with no visible clip edge (full-res frames 318 and 516–518), so the default is false.
 * One accent word (`{text, accent: true}`) takes `accent` (a colour or a gradient). `stretch` applies the tracking stretch.
 * Defaults: Inter 485 (lib: Inter needs −15 weight to match the reference's ink), opsz 32 (display), tracking −0.02 em
 * (type.md: big sizes), the theme's ink.
 *
 *   <KineticLine words={['Create', 'new', {text: 'voice', accent: true}]} at={[0, 2, 5]} x={960} y={773} size={100}/>
 */
export function KineticLine({
  words, at, x, y, align = 'center', size, weight = 485, font = INTER, opsz = 32, track = -0.02, color, accent,
  enter = 'rise', dist = 59, k = 0.113, mask = false, recentre = false, settle = {jump: 0.45, k: 0.5}, stretch: st, blend, f: fIn, style,
}: {
  words: Word[]; at: number[]; x: number; y: number; align?: 'center' | 'left'; size: number; weight?: number; font?: string; opsz?: number;
  track?: number; color?: Fill; accent?: Fill; enter?: 'rise' | 'pop'; dist?: number; k?: number; mask?: number | false; recentre?: boolean;
  settle?: {jump: number; k: number}; stretch?: {at: number; dur?: number; scale?: [number, number]; track?: [number, number]};
  blend?: CSSProperties['mixBlendMode']; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), theme = useTheme();
  const f = fIn ?? frame;
  const ws = words.map((w) => (typeof w === 'string' ? {text: w, accent: false} : {text: w.text, accent: Boolean(w.accent)}));
  const texts = ws.map((w) => w.text);
  const css0 = typeCss({font, size, weight, track, opsz});
  const widths = useWidths([...texts, ' '], css0);
  if (!widths) return null;

  // tracking now (stretch); widths follow analytically: each character carries the letter-spacing once
  const sNow = st ? stretch(f, st.at, st.dur, st.scale ?? [1, 1], st.track ?? [track, track]) : {scale: 1, track};
  const dT = (sNow.track - track) * size;
  const wd = (i: number) => widths[i] + dT * [...texts[i]].length;
  const sp = widths[ws.length] + dT;
  const pre: number[] = [];
  let acc = 0;
  ws.forEach((_, i) => { pre.push(acc); acc += wd(i) + sp; });
  // visible width of the first n words, without the trailing letter-spacing of the last one
  const lineW = (n: number) => (n <= 0 ? 0 : pre[n - 1] + wd(n - 1) - sNow.track * size);
  const landed = at.filter((a) => f >= a).length;

  let left = x;
  if (align === 'center') {
    if (!recentre) left = x - lineW(ws.length) / 2;
    else {
      left = x - lineW(Math.max(landed, 1)) / 2;
      // each landing after the first moves the line from the old centre: the remainder decays from (1 − jump)
      for (let j = 1; j < landed; j++) left += ((lineW(j + 1) - lineW(j)) / 2) * (1 - settle.jump) * Math.exp(-settle.k * (f - at[j]));
    }
  }
  const css = {...css0, letterSpacing: `${sNow.track}em`};
  const base = baselineOffset(font) * size;

  return (
    <div data-line={texts.join(' ')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${x}px ${y}px`,
      transform: sNow.scale !== 1 ? `scale(${sNow.scale})` : undefined, mixBlendMode: blend, ...style}}>
      {ws.map((w, i) => {
        if (f < at[i]) return null;
        const dy = enter === 'rise' ? rise(f, at[i], dist, k) : 0;
        const ink = <Ink text={w.text} css={css} fill={w.accent ? accent ?? theme.accent : color ?? theme.ink}/>;
        const wx = left + pre[i];
        if (mask !== false) {
          return <Mask key={i} x={wx} y={y} size={size} width={wd(i)} edge={mask} font={font}><div style={{transform: `translateY(${dy}px)`}}>{ink}</div></Mask>;
        }
        return <div key={i} style={{position: 'absolute', left: wx, top: y - base, transform: dy ? `translateY(${dy}px)` : undefined}}>{ink}</div>;
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Karaoke ------------------------------------------------------------------ */

/**
 * Karaoke: a caption block whose words light one by one, in time with speech.
 *
 * Each word goes dim → lit linearly over `dur` frames from its own frame `at[i]` (reading order across lines). It is not a
 * wipe: words light alone, unevenly (lib ai-studio-voice: S4 "Well. This could / get interesting.", grey 46 → 232 in ~6
 * frames; S8 white at 0.285 → 0.865 alpha, ramps of 6–20 frames). `mode: 'grey'` paints opaque colours, `colors`
 * [dim, lit] (default: the theme's); `mode: 'alpha'` paints the ink at an alpha `dim` → `lit` (so a light behind shows through).
 * `enter`: the block rises `dist` px by decay with focus blur 5 → 0 and opacity rising 1.6× faster than the motion
 * (lib: S4 caption ~100 px over ~33 frames, blur 5 → 0.6; motion.md opacity rule). `exit`: the lower lines go first,
 * blurring, dropping and fading (lib: S8 exit 2556–2580, lower lines blur first).
 * Defaults: Inter 400 opsz 24 (measured: at 65 px Inter 385 inked 0.93 of the reference's line-1 coverage at frame 720, so the
 * −15 correction that holds at 85–103 px is dropped here), tracking 0, line gap 1.195 em (lib: S4 baselines 518 → 596.4 at 65.6 px).
 *
 *   <Karaoke lines={['Well. This could', 'get interesting.']} at={[12, 18, 24, 30, 36]} x={140} y={518} size={65} enter={0}/>
 */
export function Karaoke({
  lines, at, dur = 6, x, y, size, lineGap, align = 'left', mode = 'grey', colors, dim, lit, font = INTER, weight = 400, opsz = 24, track = 0,
  enter, dist = 100, k = 0.113, blur = 5, exit, f: fIn, style,
}: {
  lines: string[]; at: number[]; dur?: number | number[]; x: number; y: number; size: number; lineGap?: number; align?: 'left' | 'center';
  mode?: 'grey' | 'alpha'; colors?: [dim: string, lit: string]; dim?: number; lit?: number; font?: string; weight?: number; opsz?: number; track?: number;
  enter?: number; dist?: number; k?: number; blur?: number; exit?: number; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), theme = useTheme();
  const f = fIn ?? frame;
  const lo = dim ?? 0.285, hi = lit ?? 0.865; // lib ai-studio-voice: S8 alpha 0.285 → 0.865
  const [c0, c1] = (colors ?? theme.karaoke).map(parse), inkRgb = parse(theme.ink).join(','); // dark theme: lib S4 grey 46 → 232
  const gap = lineGap ?? 1.195 * size; // lib ai-studio-voice: S4 baselines 518 → 596.4 at 65.6 px
  const css = typeCss({font, size, weight, track, opsz});
  const base = baselineOffset(font) * size;

  // block entry: rise by decay, focus blur, opacity 1.6× faster than the motion
  let dy = 0, sig = 0, op = 1;
  if (enter !== undefined) {
    if (f < enter) return null;
    const left = decay(f - enter, k);
    dy = dist * left;
    sig = blur * left;
    op = clamp(1.6 * (1 - left)); // motion.md: opacity rises ~1.6× faster than the motion
  }

  let wi = 0;
  const n = lines.length;
  return (
    <div data-line={lines.join(' ')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: dy ? `translateY(${dy}px)` : undefined,
      filter: sig > 0.05 ? `blur(${sig}px)` : undefined, opacity: op, ...style}}>
      {lines.map((line, li) => {
        // exit: the bottom line leaves first; each line 3 frames after the one below, over 18 frames
        let lx = 0, ly = 0, lb = 0, lo2 = 1;
        if (exit !== undefined) {
          const u = clamp((f - exit - (n - 1 - li) * 3) / 18); // invented: 3-frame stagger, 18-frame line exit (lib S8 exit spans 24 frames)
          ly = 40 * u * u; // invented: 40 px drop, accelerating (motion.md: exits accelerate out)
          lb = 15 * u; // lib ai-studio-voice: exits blur to 15–18 px
          lo2 = 1 - u;
        }
        const ws = line.split(' ');
        const spans = ws.map((w, j) => {
          const i = wi++;
          const d = Array.isArray(dur) ? dur[i] ?? 6 : dur;
          const t = at[i] === undefined ? 0 : clamp((f - at[i]) / Math.max(d, 1));
          const c = mode === 'alpha' ? `rgba(${inkRgb},${lerp(lo, hi, t).toFixed(4)})` : `rgb(${c0.map((v, q) => Math.round(lerp(v, c1[q], t))).join(',')})`;
          return <span key={j} style={{color: c}}>{j > 0 ? ' ' : ''}{w}</span>;
        });
        return (
          <div key={li} style={{position: 'absolute', left: x + lx, top: y + li * gap - base + ly, ...css,
            transform: align === 'center' ? 'translateX(-50%)' : undefined, filter: lb > 0.05 ? `blur(${lb}px)` : undefined, opacity: lo2}}>{spans}</div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ TypeOn ------------------------------------------------------------------ */

/**
 * The typing rhythm measured in the reference: characters added per frame, S3 555–604 (clone s3 `N1`, tools/typesched.py).
 * 55 characters in 49 frames (1.12 per frame): mostly 1, sometimes 0 (a pause) or 2.
 */
export const TYPE_RHYTHM = [1, 0, 2, 1, 1, 1, 1, 0, 2, 2, 0, 2, 1, 1, 1, 1, 0, 2, 1, 2, 0, 2, 0, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 0, 2, 1, 1, 0, 2, 2, 1, 1, 0, 2, 1, 1, 1, 1, 0, 3];
const RHYTHM_RATE = 55 / 50; // lib ai-studio-voice: S3 average, 55 characters over the 50 frames 555–604

/** Frame at which each character of `text` appears, from the measured rhythm, scaled to `rate` chars/frame, starting at `start`. */
export function typeTimes(text: string, start: number, rate = RHYTHM_RATE, seed = 0) {
  const times: number[] = [];
  const s = RHYTHM_RATE / rate;
  // seed 0 plays the measured sequence from its start; another seed starts at a seeded phase, so two boxes differ
  const off = seed ? Math.floor(rand(seed) * TYPE_RHYTHM.length) : 0;
  let j = 0, got = 0;
  for (let i = 0; i < text.length; i++) {
    while (got <= i) { got += TYPE_RHYTHM[(j + off) % TYPE_RHYTHM.length]; j++; }
    times.push((j - 1) * s);
  }
  // the first character lands on `start`
  return times.map((t) => start + t - (times[0] ?? 0));
}

/**
 * TypeOn: text typed character by character with a caret.
 *
 * Characters follow the measured rhythm (TYPE_RHYTHM, ~1.1 per frame with irregular 0- and 2-character frames; lib
 * ai-studio-voice S3), scaled by `rate` (1.33 in the reference's later scene), or explicit `times`. Which characters show is
 * computed on the whole frame (`whole(f)`). The caret is 0.078 em wide and 1.14 em tall (lib: 4 × 58 px at 51 px), its top
 * 0.853 em above the baseline, 0.049 em after the last advance (lib: 2.5 px), the theme's caret colour (lib #f0ecf0); it blinks with a 15-frame
 * period, on 7 and off 8 (lib). `blink: 'idle'` keeps it solid while typing (the phase restarts at every keystroke) and blinks
 * when idle; `'always'` blinks from `at` on, as the reference's S3 box does (on 555–561, 569–576, 584–591, 599–605).
 * `ghost`: a placeholder at alpha 0.045 (lib) erased ahead of the typing by a soft front (220 px wide, from 7 frames before
 * the first key, ~42 px/frame, line i starting ~1.15·i² frames after line 0; lib: clone s3 ERASE/PHW, reference frame 560).
 * Defaults: Inter 385 opsz 24 (lib: typed text Inter 400 opsz 24, −15 weight for ink), tracking −0.0088 em, line gap
 * 1.418 em (lib: 72.3 px at 51 px), the theme's ink.
 *
 *   <TypeOn text={'A warm, low voice with a little rasp'} at={10} x={236} y={424} size={58}/>
 */
export function TypeOn({
  text, at, x, y, size, rate, times: tIn, seed = 0, font = INTER, weight = 385, opsz = 24, track = -0.0088, lineGap, color,
  caret = true, blink = 'idle', caretFrom, caretColor, ghost, ghostColor, f: fIn, style,
}: {
  text: string; at: number; x: number; y: number; size: number; rate?: number; times?: number[]; seed?: number; font?: string; weight?: number;
  opsz?: number; track?: number; lineGap?: number; color?: string; caret?: boolean; blink?: 'idle' | 'always'; caretFrom?: number;
  caretColor?: string; ghost?: string; ghostColor?: string; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), theme = useTheme();
  const F = whole(fIn ?? frame);
  const times = tIn ?? typeTimes(text, at, rate, seed);
  let n = 0;
  while (n < text.length && times[n] <= F + 1e-6) n++;
  const typed = text.slice(0, n);
  const lastKey = n > 0 ? Math.ceil(times[n - 1] - 1e-6) : at;
  const gap = lineGap ?? (72.3 / 51) * size; // lib ai-studio-voice: S3 line pitch 72.3 px at 51 px
  const css = typeCss({font, size, weight, track, opsz});
  const base = baselineOffset(font) * size;
  const from = caretFrom ?? at;
  const phase = F - (blink === 'always' ? from : Math.max(lastKey, from));
  const caretOn = caret && F >= from && ((phase % 15) + 15) % 15 < 7; // lib ai-studio-voice: blink period 15, on 7, off 8
  const typedLines = typed.split('\n');

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}>
      {ghost ? ghost.split('\n').map((g, i) => {
        // lib ai-studio-voice: clone s3 ERASE: the erase starts 7 frames before the first key (548 vs 555) and runs ~42 px/frame
        // (line 1: 520 → 1200 over 552–568); lower lines start later, ~1.15·i² frames behind line 1 (fronts read on frame 560)
        const front = 40 + 42 * (F - (at - 7) - 1.15 * i * i);
        const m = `linear-gradient(90deg, transparent ${front - 110}px, #000 ${front + 110}px)`; // lib: soft front 220 px (PHW)
        return <div key={'g' + i} data-decor style={{position: 'absolute', left: x, top: y + i * gap - base, ...css, color: ghostColor ?? theme.ghost,
          WebkitMaskImage: m, maskImage: m} as CSSProperties}>{g}</div>;
      }) : null}
      {typedLines.map((line, i) => (
        <div key={i} data-id={`type-${at}-${x}-${y}-${i}`} style={{position: 'absolute', left: x, top: y + i * gap - base, ...css, color: color ?? theme.ink}}>
          {line}
          {caretOn && i === typedLines.length - 1 ? (
            <span style={{display: 'inline-block', width: '0.078em', height: '1.137em', marginLeft: '0.049em', background: caretColor ?? theme.caret,
              verticalAlign: '-0.284em', letterSpacing: 0}}/>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Echo ------------------------------------------------------------------ */

/** One echo copy: peak offset above the title (em), spread rate per frame, and its vertical fill (top, bottom; default the theme's). */
export type EchoCopy = {peak: number; k: number; top?: string; bottom?: string};
/**
 * lib ai-studio-voice: "Describe it" 482–500 (clone s2 E1/E2 minus MAIN, 384 px): the near copy peaks 226 px (0.59 em) above
 * the title, spreading as 1 − 0.84·e^(−0.5 t); the far one 348 px (0.91 em), 1 − 0.84·e^(−0.25 t). Fills #262626 → #0b0b0b and
 * #101010 → #0c0c0c, top to bottom of the cap height. Both sharp (full-res frames 484–497 show no blur on the copies).
 */
export const ECHO_COPIES: EchoCopy[] = [
  {peak: 0.59, k: 0.5},
  {peak: 0.91, k: 0.25},
];

/**
 * Echo: a chapter title with dimmer copies stacked above it, which spring out of it and converge back into it.
 *
 * The title appears at `at`, `0.78 em` below its rest, and settles by e^(−0.27·t) (lib ai-studio-voice: "Describe it" MAIN
 * 479–490, 1100 → 854 → … → 578, from the floor). The copies appear 3 frames later at 16% of their offset (lib: 482),
 * spread out by decay (ECHO_COPIES), and from `merge` (default at + 13; lib 492) converge into the title on t² over
 * `mergeDur` frames (lib: 11, the near copy at 0.995 → 0.44 of its peak over 492–500). Copies are drawn farthest first, the
 * title on top. `blur` blurs the copies (default 0: sharp in the reference). `wrap` wraps the title (e.g. in a DofLayer).
 * Defaults: Inter 510 (lib: Google Sans 525, −15 for Inter's ink), opsz 32, tracking −0.02 em, the theme's ink; the copies' fills come from the theme.
 *
 *   <Echo text="Describe it" x={-5} y={830} size={384} at={0} wrap={(t) => <DofLayer focus={550} side="after">{t}</DofLayer>}/>
 */
export function Echo({
  text, x, y, size, at, font = INTER, weight = 510, opsz = 32, track = -0.02, color, copies = ECHO_COPIES, delay = 3, merge, mergeDur = 11,
  blur = 0, dist = 0.78, k = 0.27, wrap, f: fIn, style,
}: {
  text: string; x: number; y: number; size: number; at: number; font?: string; weight?: number; opsz?: number; track?: number; color?: Fill;
  copies?: EchoCopy[]; delay?: number; merge?: number; mergeDur?: number; blur?: number; dist?: number; k?: number;
  wrap?: (title: ReactNode) => ReactNode; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), theme = useTheme();
  const f = fIn ?? frame;
  if (f < at) return null;
  const css = typeCss({font, size, weight, track, opsz});
  const base = baselineOffset(font) * size;
  const yNow = y + rise(f, at, dist * size, k); // lib ai-studio-voice: 299 px of 384 left one frame in, k 0.27
  const m0 = merge ?? at + 13; // lib ai-studio-voice: copies converge from 492 (title at 479)
  const mt = clamp((f - m0) / mergeDur);
  const conv = 1 - mt * mt; // lib ai-studio-voice: 0.93, 0.84, 0.62, 0.44 of the peak at 495, 497, 499, 500 (t² fits)
  const te = f - (at + delay);
  // the copies' fill runs from the cap top to the baseline (lib: measured over the cap height); in the lineHeight-1 box
  // the cap top sits at (base − 0.727 em) and the baseline at `base` (Inter cap height 0.727 em, fonts.tsx baseline)
  const capTop = baselineOffset(font) - 0.727, baseAt = baselineOffset(font);
  const capFill = (top: string, bottom: string): Fill => ({stops: [top, top, bottom, bottom], pos: [0, capTop, baseAt, 1], angle: 180});
  const title = (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H}}>
      <div style={{position: 'absolute', left: x, top: yNow - base}}><Ink text={text} css={css} fill={color ?? theme.ink}/></div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}>
      {te >= 0 && mt < 1 ? copies.map((c, i) => ({...c, fill: capFill(c.top ?? theme.echo[Math.min(i, theme.echo.length - 1)][0], c.bottom ?? theme.echo[Math.min(i, theme.echo.length - 1)][1])})).reverse().map((c, i) => {
        const spread = 1 - 0.84 * Math.exp(-c.k * te); // lib ai-studio-voice: 16% of the peak on the first frame
        const cy = yNow - c.peak * size * spread * conv;
        return (
          <div key={i} data-decor style={{position: 'absolute', left: x, top: cy - base, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
            <Ink text={text} css={css} fill={c.fill}/>
          </div>
        );
      }) : null}
      {wrap ? wrap(title) : title}
    </div>
  );
}

/* ------------------------------------------------------------------ DofLayer ------------------------------------------------------------------ */

/** lib ai-studio-voice: depth of field on wide text, σ by distance from the focus: 0 at the focus, 1.5 at 60 px, 3 at 120,
 *  5.4 at 180, 10 at 260, 20 at 340 (S7 list and S1 headline). */
export const DOF_SIGMA: [number, number][] = [[0, 0], [60, 1.5], [120, 3], [180, 5.4], [260, 10], [340, 20]];

/**
 * DofLayer: depth of field by screen band. Draws its children once per band; band i is blurred by σ(|c_i − focus|)
 * and weighted by a triangular mask between its neighbours (weights sum to 1), and the copies are summed with
 * `plus-lighter` inside an `isolation: isolate` group, so a sharp area comes out exactly as the original and the seams do
 * not darken. Structure per band: the mask on the outer element, the blur on an inner one, so the mask cuts the
 * already-blurred image (filters run before masks on an element; masking first and blurring after would blur the band edge).
 * Band centres sit at the measured distances (DOF_SIGMA) on one or both sides of `focus` along `axis`; the outer bands
 * extend to the frame edge. `gain` scales every σ (animate it to pull focus). Children are laid out in frame coordinates.
 *
 *   <DofLayer focus={540} side="both"><MyList/></DofLayer>
 */
export function DofLayer({children, focus, axis = 'y', side = 'both', sigma = DOF_SIGMA, gain = 1, width: wIn, height: hIn, style}: {
  children: ReactNode; focus: number; axis?: 'x' | 'y'; side?: 'both' | 'after' | 'before'; sigma?: [number, number][]; gain?: number;
  width?: number; height?: number; style?: CSSProperties;
}) {
  const {width: vw, height: vh} = useVideoConfig(), width = wIn ?? vw, height = hIn ?? vh;
  const ds = sigma.map(([d]) => d);
  const sig = (d: number) => {
    const t = sigma;
    if (d <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (d <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (d - t[i - 1][0]) / (t[i][0] - t[i - 1][0]));
    return t[t.length - 1][1];
  };
  const offs = side === 'after' ? ds : side === 'before' ? ds.map((d) => -d).reverse() : [...ds.slice(1).map((d) => -d).reverse(), ...ds];
  const cs = offs.map((o) => focus + o);
  const dir = axis === 'y' ? 'to bottom' : 'to right';
  const hat = (i: number) => {
    const s: string[] = [];
    if (i > 0) s.push(`transparent ${cs[i - 1]}px`);
    s.push(`#000 ${cs[i]}px`);
    if (i < cs.length - 1) s.push(`transparent ${cs[i + 1]}px`);
    if (s.length === 1) return 'none';
    return `linear-gradient(${dir}, ${s.join(', ')})`;
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, isolation: 'isolate', ...style}}>
      {cs.map((c, i) => {
        const s = gain * sig(Math.abs(c - focus));
        const m = hat(i);
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, width, height, mixBlendMode: 'plus-lighter',
            WebkitMaskImage: m === 'none' ? undefined : m, maskImage: m === 'none' ? undefined : m} as CSSProperties}>
            <div style={{position: 'absolute', left: 0, top: 0, width, height, filter: s > 0.3 ? `blur(${s.toFixed(2)}px)` : undefined}}>{children}</div>
          </div>
        );
      })}
    </div>
  );
}
