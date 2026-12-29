// Route b, two stills for the comparison (look.md § Routes): the thumb and the four colours. Every answer in the world is a tile, and the tiles draw the "!".
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from '../kit/core';
import {Grain} from '../kit/drawn';
import {C, Glyph, Layer, ORDER, TINT, blend} from './draw';
import {LOGO} from './logo';
const inside = (p: readonly (readonly [number, number])[], x: number, y: number) => {let c = false; p.forEach(([a, b], i) => {const [d, e] = p[(i + p.length - 1) % p.length]; if ((b > y) !== (e > y) && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;}); return c;};
const Film = () => {const f = useCurrentFrame();
  if (f < 30) return <AbsoluteFill style={{background: '#14062e'}}><Layer><g transform="rotate(-9 960 540)">{ORDER.map((k, i) => <g key={k} transform={`translate(${430 + 1010 * (i % 2)} ${130 + 760 * Math.floor(i / 2)})`}><rect x={-490} y={-365} width={980} height={730} rx={36} fill={blend(TINT[k], '#14062e', i === 0 ? 0 : 0.35)}/><rect x={-490} y={325} width={980} height={40} rx={20} fill="#000" opacity={0.2}/><Glyph kind={k} s={190}/></g>)}</g>
    <path d="M720 1200C640 860 420 620 470 440C500 340 640 340 700 440C800 610 1100 820 1240 1200Z" fill="#8a4a2c"/><path d="M500 470C520 390 620 390 660 455C680 500 660 560 610 565C550 570 490 530 500 470Z" fill="#e9b79b"/></Layer><Grain f={f}/></AbsoluteFill>;
  const n = 32, s = 60; return <AbsoluteFill style={{background: C.purple}}><Layer>{Array.from({length: n * 18}, (_, i) => {const x = i % n, y = Math.floor(i / n), u = 122.5 + ((x + 0.5) * s - 960) / 24, v = 24 + ((y + 0.5) * s - 540) / 24, on = inside(LOGO.wedge[0], u, v) || inside(LOGO.dot[0], u, v), k = ORDER[Math.floor(rand(i) * 4)];
    return <g key={i} transform={`translate(${(x + 0.5) * s} ${(y + 0.5) * s})`}><rect x={-28} y={-28} width={56} height={56} rx={6} fill={on ? '#fff' : blend(TINT[k], C.deep, 0.25 * rand(i + 9))}/><Glyph kind={k} s={17} fill={on ? TINT[k] : '#fff'}/></g>;})}</Layer><Grain f={f}/></AbsoluteFill>;};
export const KAHOOT_B = {id: 'kahoot-b', component: Film, durationInFrames: 60, fps: 30, width: 1920, height: 1080};
