// The hand in a drawn film: a marker, a pen, printed dots, and a brand's own drawings drawn on along their line. All of it is vector or in the drawing's px, sharp in a macro.
// The hand is for what happens (it marks, strikes, counts, signs), in the brand's own colour. A brand whose world is exact and has no hand in it does not get one. references/drawn.md
import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {CSSProperties} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {clamp, lerp, rand} from './core';
import {along, bristles, lengthOf} from './drawing';
import type {P} from './drawing';

/** A smooth line through a few points, as a wrist draws it. */
export const curve = (p: P, per = 14): [number, number][] => p.length < 3 ? p.map(([x, y]) => [x, y]) : p.slice(1).flatMap((b, i) => {const a = p[i], z = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 2)]; return Array.from({length: per + (i === p.length - 2 ? 1 : 0)}, (_, k) => {const t = k / per, h = (j: 0 | 1) => 0.5 * (2 * a[j] + (b[j] - z[j]) * t + (2 * z[j] - 5 * a[j] + 4 * b[j] - c[j]) * t * t + (3 * a[j] - z[j] - 3 * b[j] + c[j]) * t ** 3); return [h(0), h(1)] as [number, number];});});
/** `line` moved sideways by `off`. */
const beside = (line: P, off: number): [number, number][] => line.map(([x, y], i) => {const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (off * (b[1] - a[1])) / l, y + (off * (b[0] - a[0])) / l];});
const d = (p: P, close = false) => p.length ? `M${p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}${close ? 'Z' : ''}` : '';
const sheet: CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible', pointerEvents: 'none'};
/** Points close enough together for a sideways shift to stay smooth. */
const dense = (p: P, step: number) => {const n = Math.max(2, Math.ceil(lengthOf(p) / step)); return Array.from({length: n + 1}, (_, i) => {const q = along(p, 0, (i + 1e-6) / n); return q.length ? q[q.length - 1] : ([p[0][0], p[0][1]] as [number, number]);});};

/** A marker stroke along `line` (the drawing's px), drawn to `u`: streaks along the way, a darker edge, dry at its end. `dry` 0 is a full tip. Under or over type use blend="multiply". */
export const Marker = ({line, width, u, colour, seed = 0, dry = 1, blend, style}: {line: P; width: number; u: number; colour: string; seed?: number; dry?: number; blend?: CSSProperties['mixBlendMode']; style?: CSSProperties}) => {
  const road = useMemo(() => dense(line, Math.max(4, width / 6)), [JSON.stringify(line), width]), len = lengthOf(road); // eslint-disable-line react-hooks/exhaustive-deps
  if (u <= 0) return null;
  const b = bristles(len, width, u, seed, dry), w = (width / b.length) * 1.5;
  return <svg style={{...sheet, mixBlendMode: blend, ...style}} fill="none" strokeLinecap="round" strokeLinejoin="round">{b.map(({o, tone, runs}, i) => {const side = beside(road, (o * (width - w)) / 2); return <path key={i} stroke={`color-mix(in srgb, ${colour}, #000 ${(tone * 9).toFixed(1)}%)`} strokeWidth={w} d={runs.map(([p, q]) => d(along(side, p / len, q / len))).join('')}/>;})}</svg>;
};

/** A pen line drawn to `u`: it swells and thins with the pressure and is thin at both ends. For ticks, circles, arrows, underlines, signatures. */
export const Pen = ({line, width, u, colour, seed = 0, style}: {line: P; width: number; u: number; colour: string; seed?: number; style?: CSSProperties}) => {
  const road = useMemo(() => dense(line, Math.max(1, width * 0.7)), [JSON.stringify(line), width]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = Math.round(clamp(u) * (road.length - 1)); if (n < 1) return null;
  const press = (i: number) => {const x = (i * width * 0.7) / (width * 9) + seed * 13, k = Math.floor(x), t = x - k, s = t * t * (3 - 2 * t), v = lerp(rand(k + seed * 101), rand(k + 1 + seed * 101), s); return width * 0.5 * (0.72 + 0.4 * v) * Math.min(1, 0.45 + 0.09 * i, u >= 1 ? 0.35 + 0.08 * (n - i) : 1);};
  const at = road.slice(0, n + 1), side = (k: 1 | -1) => at.map((q, i) => beside(at, k * press(i))[i]);
  return <svg style={{...sheet, ...style}}><path fill={colour} stroke={colour} strokeWidth={width * 0.12} strokeLinejoin="round" d={d([...side(1), ...side(-1).reverse()], true)}/></svg>;
};

/** Printed dots (a risograph's half-tone) as a background: `gap` between rows, `r` the dot. Give it to a div and cut it with clipPath. */
export const dots = (colour: string, gap = 5.5, r = 1.6): CSSProperties => {const one = `radial-gradient(circle, ${colour} 0 ${r}px, transparent ${r * 1.35}px)`; return {background: `${one} 0 0/${gap}px ${gap}px, ${one} ${gap / 2}px ${gap / 2}px/${gap}px ${gap}px`};};

const held = new Map<string, Promise<ImageData>>();
const pixels = (src: string) => {let p = held.get(src); if (!p) {p = (async () => {const i = new Image(); i.src = staticFile(src); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', {willReadFrequently: true})!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height);})(); held.set(src, p);} return p;};
/** A line drawing drawn on along its own line, `u` 0 to 1. `src` is a file made by `python scripts/ink.py drawing.png public/<id>/drawing.png` (from the brand's own illustration; never from a reference). */
export const Ink = ({src, x, y, w, u, colour, style}: {src: string; x: number; y: number; w: number; u: number; colour: string; style?: CSSProperties}) => {
  const ref = useRef<HTMLCanvasElement>(null), [hold] = useState(() => delayRender(`drawing: ${src}`)), [p, set] = useState<ImageData | null>(null);
  useEffect(() => {pixels(src).then(set);}, [src]);
  useLayoutEffect(() => {
    if (!p) return; const c = ref.current;
    if (c) {const g = c.getContext('2d', {willReadFrequently: true})!; g.fillStyle = colour; g.fillRect(0, 0, 1, 1); const [r, gr, b] = g.getImageData(0, 0, 1, 1).data, o = g.createImageData(p.width, p.height), soft = 6, t = clamp(u) * (255 + soft);
      for (let i = 0; i < p.data.length; i += 4) {const k = clamp((t - p.data[i + 1]) / soft); if (!p.data[i] || !k) continue; o.data[i] = r; o.data[i + 1] = gr; o.data[i + 2] = b; o.data[i + 3] = p.data[i] * k;} g.putImageData(o, 0, 0);}
    continueRender(hold);
  }, [p, u, colour, hold]);
  return <canvas ref={ref} width={p?.width ?? 1} height={p?.height ?? 1} style={{position: 'absolute', left: x, top: y, width: w, ...style}}/>;
};
