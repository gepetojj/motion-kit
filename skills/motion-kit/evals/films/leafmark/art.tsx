// Leafmark: the world. Everything is flat colour shaded with ruled lines, like the lines of a page. Only one line is coral and drawn by hand: the reader's.
import type {CSSProperties, ReactNode} from 'react';
import {clamp, lerp, rand} from '../kit/core';
import {Marker, curve} from '../kit/hand';

export const C = {ground: '#e2ecbf', deep: '#cfdf9c', ink: '#1b2358', soft: '#5b628c', line: '#ff4b3a', paper: '#fffef6', shade: '#e9ebda', cobalt: '#3d5be0', sky: '#a9c8f8', gold: '#f6bc3c', pink: '#f7abc4', green: '#1d7a59', plum: '#6d3068'};
export const SERIF = {family: 'Young Serif Film', file: 'fonts/youngserif.woff2', weight: '400'}, BOOK = {family: 'Literata Film', file: 'fonts/literata.woff2', weight: '200 900'};
export const big = (size: number, track = -0.02): CSSProperties => ({fontFamily: `"${SERIF.family}"`, fontSize: size, letterSpacing: `${track}em`, lineHeight: 1, whiteSpace: 'nowrap', WebkitFontSmoothing: 'antialiased'});
export const text = (size: number, wght = 440, track = 0): CSSProperties => ({fontFamily: `"${BOOK.family}"`, fontSize: size, fontWeight: wght, letterSpacing: `${track}em`, lineHeight: 1, whiteSpace: 'nowrap', WebkitFontSmoothing: 'antialiased'});
export const box = (x: number, y: number, w?: number, h?: number, more: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...more});
/** Ruled shading: lines `t` thick every `gap` px of the drawing. */
export const ruled = (colour: string, gap: number, t: number, deg = 0): CSSProperties => ({backgroundImage: `repeating-linear-gradient(${deg}deg, ${colour} 0 ${t}px, transparent ${t}px ${gap}px)`});

/** The reader's line. */
export const Line = ({pts, u, w = 10, seed = 3, dry = 0.55, c = C.line}: {pts: [number, number][]; u: number; w?: number; seed?: number; dry?: number; c?: string}) => <Marker line={curve(pts)} width={w} u={u} colour={c} seed={seed} dry={dry}/>;

/** A pencil whose point is at (0, 0). */
export const Pencil = () => <svg style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible'}}>
  <g transform="rotate(38)">
    <path d="M0 0 L-30 -88 L30 -88Z" fill="#fbe3b8"/><path d="M0 0 L-9.5 -28 Q0 -22 9.5 -28Z" fill={C.line}/>
    <path d="M-30 -88 Q-20 -104 -10 -88 Q0 -104 10 -88 Q20 -104 30 -88 L30 -760 L-30 -760Z" fill={C.ink}/>
    <path d="M10 -88 Q20 -104 30 -88 L30 -760 L10 -760Z" fill="#111741"/>
    {Array.from({length: 40}, (_, i) => <path key={i} d={`M-30 ${-118 - i * 16} H-12`} stroke="#5f6ab0" strokeWidth="2.4"/>)}
    <path d="M6 -40 L30 -88 L14 -88Z" fill="#e7bd7c"/></g></svg>;

/** Half the width of a leaf at height y. */
const leafW = (y: number) => {let a = 0, b = 1; for (let i = 0; i < 20; i++) {const m = (a + b) / 2, q = 1 - m; if (3 * q * q * m * 50 + 3 * q * m * m * 140 + m ** 3 * 230 < y) a = m; else b = m;} const q = 1 - a; return 3 * q * q * a * 58 + 3 * q * a * a * 66;};
export const Leaf = ({x, y, s, rot, c = C.green, vein = C.ink, o = 0.5}: {x: number; y: number; s: number; rot: number; c?: string; vein?: string; o?: number}) => s <= 0.002 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <path d="M0 0 C58 -50 66 -140 0 -230 C-66 -140 -58 -50 0 0Z" fill={c}/>
  <g stroke={vein} strokeWidth="3.4" opacity={o} fill="none">{Array.from({length: 13}, (_, i) => {const yy = -230 * ((i + 1) / 14), w = 0.84 * leafW(9 - yy); return <path key={i} d={`M0 ${yy} L${w} ${yy - 9}`}/>;})}<path d="M0 0 V-196" strokeWidth="4.5"/></g></g>;

export const Plant = ({g, sway}: {g: number; sway: number}) => {
  const L: [number, number, number, number][] = [[0, -40, 1.5, -58], [0, -60, 1.6, 52], [-6, -190, 1.75, -40], [4, -260, 1.85, 38], [-4, -400, 1.8, -28], [6, -480, 1.8, 30], [0, -600, 1.9, -4]];
  return <svg style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible'}}>
    <g transform="translate(0 -400)"><path d={`M0 20 C${10 * sway} ${-200 * g} ${-14 * sway} ${-400 * g} 0 ${-600 * g}`} stroke={C.green} strokeWidth="16" fill="none"/>
      {L.map(([x, y, s, r], i) => {const u = clamp(g * 1.9 - i * 0.14); return <Leaf key={i} x={x} y={y * g + 6} s={s * u * (0.7 + 0.3 * g)} rot={r + sway * (3 + i)}/>;})}</g>
    <path d="M-230 -400 H230 L180 0 H-180Z" fill={C.pink}/><path d="M-250 -430 H250 V-340 H-250Z" fill={C.pink}/><path d="M-250 -340 H250" stroke={C.ink} strokeWidth="6"/>
    {Array.from({length: 11}, (_, i) => <path key={i} d={`M${40 + i * 2} ${-310 + i * 28} H${218 - i * 3.6}`} stroke={C.ink} strokeWidth="6" opacity=".75"/>)}</svg>;};

export type Spine = {x: number; w: number; h: number; c: string; i: string; kind: number; title: string; tabs: number[]; lean: number};
const TITLES = ['Ninety Harbours', 'Moth Weather', 'The Cartographer’s Aunt', 'Half a Map of Rain', 'Tin and Thunder', 'The Slowest Comet', 'Plum Street, Upstairs', 'Nine Winters Out', 'A Ladder for Owls', 'The Borrowed Field', 'Small Hours, Large Rooms', 'What the Baker Knew', 'The Understudy’s Moon', 'Gravel Songs', 'Mostly Weather', 'The Ferry to Elsewhere', 'Quiet as Bread', 'An Atlas of Kitchens', 'The Last Umbrella Shop', 'Goodnight, Engineer', 'Pigeon Arithmetic', 'The Orchard Key', 'Everyone Else’s Dog', 'A Short Walk to March', 'Copper Rivers', 'The Hour of Kettles', 'Snow on the Stove', 'Two Aunts and a Ladder', 'The Paper Lighthouse Keeper', 'Not That River', 'Leave the Porch Light', 'Seven Slow Trains', 'Honey for the Tax Man', 'The Winter Tuba', 'A Field Guide to Sighs', 'Brother of the Fog', 'Ink Before Breakfast', 'The Upholsterer', 'Oranges in January', 'The Bell Mender', 'Salt for the Goats', 'An Unfinished Staircase', 'Wool and Iron', 'The Neighbour’s Piano', 'Miles of Elm', 'One Blue Suitcase'];
const INKS: [string, string][] = [[C.cobalt, C.paper], [C.sky, C.ink], [C.gold, C.ink], [C.pink, C.ink], [C.green, C.paper], [C.plum, C.pink], [C.paper, C.ink], [C.ink, C.sky], [C.cobalt, C.gold], [C.green, C.gold], [C.sky, C.plum]];
/** A row of books from x0 to x1, leaving `gap` free. */
export const row = (seed: number, x0: number, x1: number, gap?: [number, number]): Spine[] => {
  const out: Spine[] = []; let x = x0, last = -1;
  for (let k = 0; x < x1; k++) {const r = (j: number) => rand(seed * 1009 + k * 17 + j), w = Math.round(120 + 150 * r(1) ** 1.4);
    if (gap && x + w > gap[0] && x < gap[1]) {if (gap[0] - x > 90) out.push({x, w: gap[0] - x - 4, h: 1010, c: C.pink, i: C.ink, kind: 1, title: TITLES[(k + seed * 5) % TITLES.length], tabs: [], lean: 0}); x = gap[1]; continue;}
    let c = Math.floor(r(2) * INKS.length); if (INKS[c][0] === (last < 0 ? '' : INKS[last][0])) c = (c + 3) % INKS.length; last = c;
    out.push({x, w: w - 4, h: Math.round(930 + 330 * r(3)), c: INKS[c][0], i: INKS[c][1], kind: Math.floor(r(4) * 4), title: TITLES[(k + seed * 5) % TITLES.length], tabs: r(5) > 0.5 ? [0.3 + 0.4 * r(6), ...(r(7) > 0.6 ? [0.72] : [])] : [], lean: 0}); x += w;}
  return out;};

/** One spine standing on y = 0. */
export const Book = ({b, tab = 1}: {b: Spine; tab?: number}) => {const room = b.h - (b.kind === 1 ? 195 : 170) - [165, 40, 215, b.h * 0.28 + 30][b.kind], fs = Math.min(84, b.w * 0.5, room / (b.title.length * 0.57)); return <div style={box(b.x, -b.h, b.w, b.h, {})}>
  {tab > 0.02 && b.tabs.map((t, i) => <div key={i} style={box(b.w * t - 13, -58 * tab - i * 14 * tab, 26, 90, {background: C.line})}/>)}
  <div style={box(0, 0, b.w, b.h, {background: b.c, borderRadius: '10px 10px 0 0', overflow: 'hidden'})}>
    <div style={box(b.w * 0.76, 0, b.w * 0.24, b.h, {...ruled(b.c === C.ink ? '#5f6ab0' : C.ink, 22, 6), opacity: 0.8})}/>
    {b.kind === 0 && <>{[70, 104, b.h - 130, b.h - 96].map((y) => <div key={y} style={box(0, y, b.w, 14, {background: b.i})}/>)}</>}
    {b.kind === 1 && <div style={box(0, 0, b.w, 150, {background: b.i, opacity: 0.92})}/>}
    {b.kind === 2 && <div style={box(b.w / 2 - 34, b.h - 170, 68, 68, {borderRadius: 40, background: b.i})}/>}
    {b.kind === 3 && <div style={box(0, b.h * 0.72, b.w, b.h * 0.28, {background: b.i, opacity: 0.9})}/>}
    <div data-decor style={{...big(fs, -0.01), color: b.i, position: 'absolute', left: b.w * 0.42, top: b.kind === 1 ? 195 : 170, transformOrigin: '0 0', transform: `rotate(90deg) translateY(-50%)`}}>{b.title}</div>
  </div></div>;};

export const HERO_TITLE = 'The Tin at Low Tide', BLUE = C.cobalt;
/** The front cover, 900 x 1240 at (0, 0). */
export const Cover = ({children}: {children?: ReactNode}) => <div style={box(0, 0, 900, 1240, {background: BLUE, borderRadius: '6px 16px 16px 6px', overflow: 'hidden'})}>
  <svg style={box(0, 0, 900, 1240)} viewBox="0 0 900 1240"><circle cx="620" cy="560" r="170" fill={C.gold}/>
    <rect y="600" width="900" height="640" fill={BLUE}/>
    {Array.from({length: 24}, (_, i) => <path key={i} d={`M-20 ${612 + i * 27} ${Array.from({length: 12}, (_, k) => `q40 ${(k % 2 ? 1 : -1) * (6 + i * 0.9)} 80 0`).join(' ')}`} stroke={C.sky} strokeWidth={5 + i * 0.25} fill="none" transform={`translate(${-(i * 37) % 80} 0)`}/>)}
    <rect x="0" width="46" height="1240" fill={C.ink} opacity=".35"/></svg>
  <div data-decor style={{...big(150), color: C.paper, position: 'absolute', left: 110, top: 110, whiteSpace: 'pre', lineHeight: 1.02}}>{'The Tin\nat Low\nTide'}</div>{children}</div>;

/** The hero's spine, w wide, 1240 tall. */
export const HeroSpine = ({w}: {w: number}) => <div style={box(0, 0, w, 1240, {background: BLUE, overflow: 'hidden', borderRadius: '10px 10px 0 0'})}><div style={box(w * 0.76, 0, w * 0.24, 1240, {...ruled(C.ink, 22, 6), opacity: 0.8})}/><div style={box(0, 1090, w, 150, ruled(C.sky, 30, 9))}/><div style={box(w / 2 - 50, 960, 100, 100, {borderRadius: 60, background: C.gold})}/>
  <div data-decor style={{...big(80), color: C.paper, position: 'absolute', left: w * 0.46, top: 80, transformOrigin: '0 0', transform: 'rotate(90deg) translateY(-50%)'}}>{HERO_TITLE}</div></div>;

/** A cup seen from above. */
export const Cup = () => <svg style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible'}}><circle r="330" fill={C.paper}/><circle r="262" fill="none" stroke={C.ink} strokeWidth="5"/>
  <path d="M150 130 L300 270" stroke={C.pink} strokeWidth="58" strokeLinecap="round"/><circle r="212" fill={C.pink}/><circle r="176" fill={C.plum}/>
  <clipPath id="tea"><circle r="176"/></clipPath><g clipPath="url(#tea)" stroke={C.pink} strokeWidth="5" opacity=".6">{Array.from({length: 14}, (_, i) => <path key={i} d={`M${-20 + i * 6} ${-150 + i * 22} H200`}/>)}</g></svg>;

export const wave = (x0: number, x1: number, y: number, amp: number, len: number): [number, number][] => Array.from({length: Math.round((x1 - x0) / (len / 4)) + 1}, (_, i) => [lerp(x0, x1, i / Math.round((x1 - x0) / (len / 4))), y + amp * Math.sin((i * Math.PI) / 2)]);
