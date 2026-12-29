// ShapeMorph: a control becomes a surface (a button opens into a card, a card into the whole frame), on any ground. The shape is one box
// whose place, size, corner and colour run together, so the eye follows it; what was on it leaves first, what belongs on the new one
// arrives last. NeonMorph (hero.tsx) is the dark-ground version, with the glowing rim.
import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, IO, lerp} from './core';
import {mix, useTheme} from './theme';

export type Shape = {x: number; y: number; w: number; h: number; r?: number; fill?: string};
/**
 * Starts at `start`, lasts `dur` (default 18: lib notion-calendar-ios and dot-assistant morph their shapes in 14-20 frames).
 * `control`: drawn in the start box, gone by 30%. `children`: drawn in the end box, in from 55%.
 *   <ShapeMorph start={60} from={{x: 300, y: 900, w: 480, h: 120, r: 60, fill: ACCENT}} to={{x: 90, y: 600, w: 900, h: 700, r: 48}} control={…}>…</ShapeMorph>
 */
export function ShapeMorph({start, dur = 18, from, to, control, children, f: fIn, style}: {
  start: number; dur?: number; from: Shape; to: Shape; control?: ReactNode; children?: ReactNode; f?: number; style?: CSSProperties;
}) {
  const frame = useCurrentFrame(), f = fIn ?? frame, t = useTheme();
  const u = clamp((f - start) / dur), p = IO(u), L = (k: 'x' | 'y' | 'w' | 'h') => lerp(from[k], to[k], p);
  const w = L('w'), h = L('h'), r = lerp(from.r ?? from.h / 2, to.r ?? 37.5, p);
  const inn = clamp((u - 0.55) / 0.45);
  return (
    <div style={{position: 'absolute', left: L('x'), top: L('y'), width: w, height: h, borderRadius: Math.min(r, w / 2, h / 2), overflow: 'hidden',
      background: mix(from.fill ?? t.accent, to.fill ?? t.result, p), boxShadow: t.shadow, ...style}}>
      {u < 0.3 ? <div style={{position: 'absolute', left: (w - from.w) / 2, top: (h - from.h) / 2, width: from.w, height: from.h, opacity: 1 - u / 0.3}}>{control}</div> : null}
      {inn > 0 ? <div style={{position: 'absolute', left: (w - to.w) / 2, top: 0, width: to.w, height: to.h, opacity: inn, transform: `translateY(${(24 * (1 - IO(inn))).toFixed(2)}px)`}}>{children}</div> : null}
    </div>
  );
}
