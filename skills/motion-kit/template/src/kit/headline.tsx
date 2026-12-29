// Headline: a sentence that sets itself. It breaks into balanced lines inside `maxWidth`, shrinks when a word or the line count does not
// fit, and its words land one per beat (KineticLine's rise). Use it wherever the copy or the format can change; use KineticLine for one
// line at measured positions.
import type {CSSProperties} from 'react';
import {useCurrentFrame} from 'remotion';
import {useWidths, typeCss, KineticLine} from './type';
import type {Fill, Word} from './type';
import {baselineOffset, INTER} from './fonts';
import {useFormat} from './layout';
import {useTheme} from './theme';
import {balance} from './wrap';

/**
 * `text`: words in *asterisks* take the accent; "\n" forces a break. (`x`, `y`) is the centre of the block, or with `align="left"` its left
 * edge and vertical centre; default: the centre of the safe area. `at`: frame of the first word; `beat`: frames between words (or one
 * frame per word). `lines`: the most lines allowed (default 3).
 *   <Headline text="The clinic closed. *WhatsApp* did not." at={0}/>
 */
export function Headline({text, at, beat = 5, x, y, size, maxWidth, lines = 3, lineGap = 1.12, align = 'center', weight = 485, font = INTER, track = -0.02,
  color, accent, enter = 'rise', f: fIn, style}: {
  text: string; at: number; beat?: number | number[]; x?: number; y?: number; size?: number; maxWidth?: number; lines?: number; lineGap?: number;
  align?: 'center' | 'left'; weight?: number; font?: string; track?: number; color?: Fill; accent?: Fill; enter?: 'rise' | 'pop'; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), f = fIn ?? frame, F = useFormat(), t = useTheme();
  const paras: {text: string; accent: boolean}[][] = text.split('\n').map((p) => {
    let on = false;
    return p.split(' ').filter(Boolean).map((w) => {
      const opens = w.startsWith('*'), closes = /\*[.,!?:;]*$/.test(w.slice(opens ? 1 : 0));
      if (opens) on = true;
      const word = {text: w.replace(/\*/g, ''), accent: on};
      if (closes) on = false;
      return word;
    });
  });
  const flat = paras.flat(), S = 100; // measured once at 100 px, then scaled: width is linear in size
  const widths = useWidths([...flat.map((w) => w.text), ' '], typeCss({font, size: S, weight, track}));
  if (!widths) return null;
  const max = (maxWidth ?? (align === 'left' ? F.w - F.safe.right - (x ?? F.safe.left) : F.col));
  let px = size ?? F.size.title, rows: number[][] = [];
  for (; px > 12; px *= 0.96) {
    const k = px / S, sp = widths[flat.length] * k;
    rows = [];
    let o = 0;
    for (const p of paras) { rows.push(...balance(p.map((_, i) => widths[o + i] * k), sp, max).map((r) => r.map((i) => i + o))); o += p.length; }
    const widest = Math.max(...rows.map((r) => r.reduce((s, i) => s + widths[i] * k, 0) + sp * (r.length - 1)));
    if (rows.length <= Math.max(lines, paras.length) && widest <= max + 0.5) break;
  }
  const gap = lineGap * px, X = x ?? (align === 'left' ? F.safe.left : F.cx), Y = y ?? F.cy;
  // capitals of the first line to the baseline of the last, centred on Y
  const first = Y - ((rows.length - 1) * gap) / 2 + 0.727 * px / 2;
  const when = (i: number) => (Array.isArray(beat) ? at + (beat[i] ?? 0) : at + i * beat);
  return (
    <div data-line={flat.map((w) => w.text).join(' ')} style={{position: 'absolute', inset: 0, ...style}}>
      {rows.map((r, li) => <KineticLine key={li} words={r.map((i) => flat[i] as Word)} at={r.map(when)} x={X} y={first + li * gap} align={align} size={px}
        weight={weight} font={font} track={track} color={color ?? t.ink} accent={accent ?? t.accent} enter={enter} dist={0.59 * px} f={f}/>)}
    </div>
  );
}
/** Height a headline's lines take, to place what comes under it. */
export const headlineHeight = (rows: number, size: number, lineGap = 1.12) => (rows - 1) * lineGap * size + baselineOffset() * size;
