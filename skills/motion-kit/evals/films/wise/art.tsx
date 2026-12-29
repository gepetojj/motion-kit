// The matter of the film: coins that can be cut, the engraved ground, the brand's flag as one outline.
import {memo} from 'react';
import type {CSSProperties} from 'react';
import {clamp, rand} from '../kit/core';
import {pathOf} from '../kit/drawing';
import type {P} from '../kit/drawing';

// Wise's own tokens (wise.com css: --color-bright-*, --color-dark-*)
export const C = {bright: '#9fe870', forest: '#163300', orange: '#ffc091', yellow: '#ffeb69', blue: '#a0e1e1', pink: '#ffd7ef', purple: '#260a2f', gold: '#3a341c', maroon: '#320707', charcoal: '#21231d', ink: '#0e0f0c', grey: '#454745'};
export type Pal = {ground: string; ink: string; side: string; bright: boolean};
export const ON_BRIGHT: Pal = {ground: C.bright, ink: C.forest, side: '#071500', bright: true}, ON_DARK: Pal = {ground: C.forest, ink: C.bright, side: '#5fa837', bright: false};
export type Skin = {fill: string; mark: string; side: string};
export const plain = (p: Pal): Skin => ({fill: p.ink, mark: p.ground, side: p.side});
const DARKS: Skin[] = [{fill: C.maroon, mark: C.orange, side: '#170202'}, {fill: C.purple, mark: C.pink, side: '#11031a'}, {fill: C.gold, mark: C.yellow, side: '#1c180a'}, {fill: '#0b3b3b', mark: C.blue, side: '#041d1d'}];
const LIGHTS: Skin[] = [{fill: C.orange, mark: C.maroon, side: '#d98c55'}, {fill: C.yellow, mark: C.gold, side: '#cdb52f'}, {fill: C.blue, mark: '#0b3b3b', side: '#63b1b1'}, {fill: C.pink, mark: C.purple, side: '#dd9dc6'}];
export const colour = (p: Pal, i: number): Skin => (p.bright ? DARKS : LIGHTS)[((i % 4) + 4) % 4];

export const FACE = {family: 'Wise Sans Film', file: 'wise/heavy.woff2', weight: '800'};
export const heavy = (size: number, track = -0.005): CSSProperties => ({fontFamily: `"${FACE.family}"`, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: `${track}em`, whiteSpace: 'nowrap', WebkitFontSmoothing: 'antialiased'});

/** A cut: the part of the coin beyond `d` (share of the radius) in direction `a` (in the coin's own frame) is gone. */
export type Cut = {a: number; d: number};
const RING: [number, number][] = Array.from({length: 180}, (_, i) => [Math.cos((i * Math.PI) / 90), Math.sin((i * Math.PI) / 90)]);
const half = (p: [number, number][], a: number, d: number, keep: 1 | -1): [number, number][] => {const c = Math.cos(a), s = Math.sin(a), h = (q: readonly [number, number]) => keep * (d - (q[0] * c + q[1] * s)), out: [number, number][] = [];
  p.forEach((q, i) => {const n = p[(i + 1) % p.length], x = h(q), y = h(n); if (x >= 0) out.push(q); if (x * y < 0) {const t = x / (x - y); out.push([q[0] + (n[0] - q[0]) * t, q[1] + (n[1] - q[1]) * t]);}}); return out;};
/** The coin without its cut pieces, radius 1; with `piece`, only what the last cut took. */
export const outline = (cuts: Cut[], piece = false): [number, number][] => cuts.reduce((p, c, i) => half(p, c.a, c.d, piece && i === cuts.length - 1 ? -1 : 1), RING);
/** How far the outline turned by `rot` reaches down: the height of its centre over a floor. */
export const reach = (p: P, rot: number) => Math.max(...p.map(([x, y]) => x * Math.sin(rot) + y * Math.cos(rot)));

const TICKS = Array.from({length: 96}, (_, i) => {const a = (i * Math.PI) / 48; return `M${(95.5 * Math.cos(a)).toFixed(2)} ${(95.5 * Math.sin(a)).toFixed(2)}L${(89.5 * Math.cos(a)).toFixed(2)} ${(89.5 * Math.sin(a)).toFixed(2)}`;}).join('');
// engraved rosette, as on a banknote: closed waves around the middle
const ROSE = Array.from({length: 7}, (_, k) => 'M' + Array.from({length: 241}, (_, i) => {const a = (i * Math.PI) / 120, r = 74 + 9.5 * Math.sin(12 * a + (k * 2 * Math.PI) / 7); return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;}).join('L') + 'Z').join('');
const FULL = pathOf(RING.map(([x, y]) => [x * 100, y * 100]));
let uid = 0;
type CoinP = {x: number; y: number; r: number; sym: string; skin: Skin; rot?: number; cuts?: Cut[]; piece?: boolean; up?: number; fine?: boolean; o?: number; thick?: number};
/** A coin with an edge below it (thickness), a milled rim, an engraved ring and the sign of its currency. `up` 0..1 lifts it off the ground. */
export const Coin = memo(({x, y, r, sym, skin, rot = 0, cuts, piece = false, up = 0, fine = true, o = 1, thick = 0.07}: CoinP) => {
  const shape = cuts?.length ? pathOf(outline(cuts, piece).map(([a, b]) => [a * 100, b * 100])) : FULL, id = `c${sym.charCodeAt(0)}${cuts?.length ?? 0}${piece ? 'p' : ''}${skin.fill.slice(1)}${Math.round(x)}`, deg = (rot * 180) / Math.PI, size = sym.length > 2 ? 62 : sym.length > 1 ? 84 : 118; uid++;
  return <svg style={{position: 'absolute', left: x, top: y, width: 1, height: 1, overflow: 'visible', opacity: o}}>
    {up > 0.01 && <ellipse cx={r * 0.12 * up} cy={r * (0.2 + 0.5 * up)} rx={r * (1 - 0.1 * up)} ry={r * (1 - 0.1 * up)} fill="#071500" opacity={0.2 * Math.min(1, up * 3)} />}
    <g transform={`translate(0 ${r * thick}) scale(${r / 100}) rotate(${deg})`}><path d={shape} fill={skin.side}/></g>
    <g transform={`scale(${r / 100}) rotate(${deg})`}>
      {cuts?.length ? <clipPath id={id}><path d={shape}/></clipPath> : null}
      <path d={shape} fill={skin.fill}/>
      <g clipPath={cuts?.length ? `url(#${id})` : undefined}>
        {fine && <><path d={TICKS} stroke={skin.mark} strokeWidth={1.5} opacity={0.75}/><path d={ROSE} fill="none" stroke={skin.mark} strokeWidth={0.55} opacity={0.6}/></>}
        <circle r={86.5} fill="none" stroke={skin.mark} strokeWidth={1.6} opacity={0.9}/>
        <circle r={61.5} fill={skin.fill} stroke={skin.mark} strokeWidth={1.6}/>
        <g data-decor><text data-decor textAnchor="middle" y={size * 0.35} fontFamily={`"${FACE.family}"`} fontWeight={800} fontSize={size} fill={skin.mark}>{sym}</text></g>
      </g>
    </g></svg>;
});
/** The empty place that waits for a coin: a well in the ground, with the sign it expects. */
export const Well = ({x, y, r, sym, p, o = 1, fine = true}: {x: number; y: number; r: number; sym: string; p: Pal; o?: number; fine?: boolean}) => <svg style={{position: 'absolute', left: x, top: y, width: 1, height: 1, overflow: 'visible', opacity: o}}>
  <circle r={r * 1.06} fill={p.bright ? '#7fc94f' : '#0c2000'}/><circle r={r} cy={r * 0.06} fill={p.bright ? '#8dd85e' : '#102800'}/>
  {fine && <><circle r={r * 0.9} cy={r * 0.03} fill="none" stroke={p.ink} strokeWidth={r * 0.02} strokeDasharray={`${r * 0.09} ${r * 0.0985}`} opacity={0.6}/>
  <text data-decor textAnchor="middle" y={r * 0.4} fontFamily={`"${FACE.family}"`} fontWeight={800} fontSize={r * 1.05} fill={p.ink} opacity={0.32}>{sym}</text></>}</svg>;

// the engraved ground: waves that repeat every 960 × 520 px, so the picture is one small tile
const wave = (ink: string, o: number) => {const TW = 960, TH = 520, n = 26, s = Array.from({length: n * 3}, (_, j) => {const k = j - n; return 'M' + Array.from({length: 49}, (_, i) => {const x = i * 20, a = (x / TW) * 2 * Math.PI; return `${x} ${((k * TH) / n + 34 * Math.sin(a + (k * 2 * Math.PI) / n) + 20 * Math.sin(2 * a - (k * 4 * Math.PI) / n)).toFixed(1)}`;}).join('L');}).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 ${TW} ${TH}"><path d="${s}" fill="none" stroke="${ink}" stroke-width="1.3" stroke-opacity="${o}"/></svg>`)}")`;};
const WAVE_B = wave(C.forest, 0.17), WAVE_D = wave(C.bright, 0.17);
/** `x`, `y`: how far the ground has moved, in px of the picture. */
export const Engraving = ({p, x, y, o = 1}: {p: Pal; x: number; y: number; o?: number}) => <div style={{position: 'absolute', inset: 0, opacity: o, backgroundImage: p.bright ? WAVE_B : WAVE_D, backgroundPosition: `${(x % 960).toFixed(2)}px ${(y % 520).toFixed(2)}px`}}/>;

export const jitter = (i: number) => rand(i * 17 + 3);
export {clamp};
