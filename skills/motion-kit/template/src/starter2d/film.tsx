// Starter for a drawn film (references/drawn.md): type, interface and light in the browser, no 3D. One take over one large drawing: a word as big as the
// frame turns out to be the heading of a real week; a booking leaves its day, and the camera goes with it. Everything on screen is an example.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CSSProperties} from 'react';
import {clamp, IO, key, lerp, OUT} from '../kit/core';
import {useFonts} from '../kit/fonts';
import {cam, Grain, focusBlur, lift, LightField} from '../kit/drawn';
import {curve, Marker, Pen} from '../kit/hand';
import {DURATION, FPS, LAND, LIFT, PULL, YES} from './timing';

// Example values, all of them: a film starts by replacing the face, the colours and the hand with the brand's own (references/direction.md § 4)
const FACE = {family: 'Bricolage Film', file: 'fonts/bricolage.woff2', weight: '200 800'};
const type = (size: number, wght = 480, track = 0): CSSProperties => ({fontFamily: `"${FACE.family}"`, fontSize: size, fontWeight: wght, letterSpacing: `${track}em`, lineHeight: 1, whiteSpace: 'nowrap', WebkitFontSmoothing: 'antialiased'});
const C = {paper: '#f3efe8', ink: '#1c1726', soft: '#7d7686', line: 'rgba(28,23,38,.10)', hot: '#ff4b2b', warm: '#ffb45c', cool: '#b9a4ff'};
// the drawing, in its own px: five days, 09:00 to 17:00
const GUT = 150, COL = 520, HEAD = 190, HOUR = 210, W = GUT + COL * 5, H = HEAD + HOUR * 8;
const DAYS = [['Monday', 9], ['Tuesday', 10], ['Wednesday', 11], ['Thursday', 12], ['Friday', 13]] as const;
// day, start, hours, who, what
const BOOKED: [number, number, number, string, string][] = [
  [0, 9, 1, 'Bruno Sales', 'Cut'], [0, 10.5, 1.5, 'Lia Moura', 'Cut and colour'], [0, 13, 1, 'Davi Leal', 'Beard'], [0, 15, 1.5, 'Nina Rocha', 'Treatment'],
  [1, 9.5, 1, 'Caio Lins', 'Cut'], [1, 11, 1, 'Rita Paes', 'Fringe'], [1, 15.5, 1.25, 'Teo Braga', 'Cut and beard'],
  [2, 9, 2, 'Iara Melo', 'Highlights'], [2, 11.5, 1, 'Hugo Dantas', 'Cut'], [2, 14, 1.5, 'Sara Nunes', 'Blow-dry'], [2, 16, 1, 'Joel Reis', 'Beard'],
  [3, 9, 1.25, 'Vera Pinto', 'Cut'], [3, 10.75, 1.5, 'Aline Sá', 'Colour'], [3, 15.5, 1.25, 'Ivo Campos', 'Cut'],
  [4, 9.5, 1.5, 'Marta Luz', 'Highlights'], [4, 11.5, 1, 'Beto Vidal', 'Beard'], [4, 14, 1, 'Clara Dias', 'Fringe'], [4, 15.5, 1.5, 'Ravi Costa', 'Cut and colour']];
const TINT = ['#ece6fb', '#fbe9d6', '#e2efe6', '#e5ecf7'], INK = ['#4d3a8c', '#8a4a12', '#23614a', '#2b4d82'];
const box = (d: number, h: number, len: number) => ({x: GUT + d * COL + 14, y: HEAD + (h - 9) * HOUR + 6, w: COL - 28, h: len * HOUR - 12});
const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

const MARK = curve([[GUT + 3 * COL + 6, 112], [GUT + 3 * COL + 130, 98], [GUT + 3 * COL + 290, 101], [GUT + 3 * COL + 452, 88]]), TICK = curve([[3, 17], [13, 28], [36, 2]]);

const Film = () => {
  useFonts([FACE]);
  const f = useCurrentFrame();
  const from = box(1, 13, 1.25), to = box(3, 13, 1.25), u = key(f, [[LIFT, 0], [LAND, 1]], IO), up = key(f, [[LIFT - 6, 0], [LIFT + 6, 1], [LAND - 5, 1], [LAND + 3, 0]], IO), yes = key(f, [[YES, 0], [YES + 14, 1]], OUT);
  const at = {x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u) - 70 * Math.sin(Math.PI * u)}; // an arc, as a hand carries it
  // the camera names what it looks at: [frame, zoom, x, y of the drawing at the centre of the picture]. It drifts between moves, and rests once: when the booking has landed, before the yes
  const v = cam(f, [[0, 3.9, 1948, 92], [PULL, 3.7, 1966, 92], [LIFT - 4, 0.86, 1190, 640], [LIFT + 4, 0.9, 1190, 690], [LAND - 2, 1.95, 1930, 1085], [YES, 1.952, 1931, 1085], [DURATION, 2.2, 1960, 1100]], 1920, 1080), near = key(f, [[0, 1], [PULL, 1], [LIFT - 6, 0], [LIFT + 8, 0.25], [LAND, 1]], IO);
  const hero = {x: f < LIFT ? 1960 : at.x + to.w / 2, y: f < LIFT ? 92 : at.y + to.h / 2}, soft = (x: number, y: number) => focusBlur(Math.hypot(x - hero.x, (y - hero.y) * 1.2), 330, 900, 9 * near, v.s);
  const glow = key(f, [[YES, 0], [YES + 12, 1]], IO);
  return <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
    <div style={{position: 'absolute', width: W, height: H, ...v.css}}>
      {/* light lies on the paper, under everything drawn, and comes once: with the yes */}
      <LightField x={to.x + to.w / 2} y={to.y + to.h + 30} spread={760} on={glow} colours={[C.hot, C.warm, C.cool]} f={f}/>
      {/* the hand marks the day that matters, in the first second and in macro: its streaks are the matter of the opening */}
      <Marker line={MARK} width={74} u={key(f, [[3, 0], [PULL - 2, 1]], IO)} colour="#ffc56e" seed={4} dry={0.8}/>
      {DAYS.map(([d, n], i) => <div key={d}>
        {i > 0 && <div style={{position: 'absolute', left: GUT + i * COL, top: 40, width: 2, height: H, background: C.line}}/>}
        <div data-decor={i === 3 ? undefined : true} style={{position: 'absolute', left: GUT + i * COL + 24, top: 40, display: 'flex', alignItems: 'baseline', gap: 18, color: C.ink, filter: soft(GUT + (i + 0.5) * COL, 92)}}>
          <span data-bleed style={type(92, 640, -0.045)}>{d}</span><span data-bleed style={{...type(44, 480, -0.02), color: i === 3 ? '#b81f06' : C.soft}}>{n}</span></div></div>)}
      {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, top: HEAD + i * HOUR, width: W, height: 2, background: C.line}}><span data-decor style={{...type(26, 480), color: C.soft, position: 'absolute', left: 40, top: 14}}>{hhmm(9 + i)}</span></div>)}
      {BOOKED.map(([d, h, n, who, what], i) => {const b = box(d, h, n), k = (i * 3 + d) % 4; return <div key={i} data-decor style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 18, background: TINT[k], color: INK[k], padding: '22px 26px', boxSizing: 'border-box', boxShadow: `inset 0 0 0 1.5px ${INK[k]}1c, 0 2px 5px rgba(28,23,38,.05)`, filter: soft(b.x + b.w / 2, b.y + b.h / 2)}}>
        <div data-bleed style={type(34, 640, -0.02)}>{who}</div><div data-bleed style={{...type(26, 480, -0.005), opacity: 0.78, marginTop: 12}}>{what} · {hhmm(h)}</div></div>;})}
      {/* the place it leaves, then the place that waits for it */}
      {[from, to].map((b, i) => <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', borderRadius: 18, border: `3px dashed ${C.ink}`, opacity: 0.22 * (i ? key(f, [[LIFT - 14, 0], [LIFT, 1]]) : up)}}/>)}
      <div style={{position: 'absolute', left: at.x, top: at.y, width: to.w, height: to.h, boxSizing: 'border-box', borderRadius: 18, padding: '26px 28px', background: `color-mix(in srgb, ${C.hot} ${yes * 100}%, #fffdfa)`, color: `color-mix(in srgb, #fff ${yes * 100}%, ${C.ink})`, transform: `scale(${1 + 0.05 * up}) rotate(${-2.2 * up * Math.sin(Math.PI * clamp(u * 1.1))}deg)`, boxShadow: `inset 0 0 0 1.5px rgba(28,23,38,.08), ${lift(up)}`}}>
        <div data-bleed style={type(44, 660, -0.03)}>Ana Prado</div>
        <div data-bleed style={{...type(28, 480, -0.01), opacity: 0.82, marginTop: 14}}>Cut and colour · 13:00</div>
        <div style={{position: 'absolute', left: 28, bottom: 26, display: 'flex', alignItems: 'center', gap: 12, opacity: yes}}>
          <div style={{position: 'relative', width: 38, height: 34}}><Pen line={TICK} width={7} u={key(f, [[YES + 3, 0], [YES + 13, 1]], OUT)} colour="#fff" seed={2}/></div>
          <span data-bleed style={type(30, 620, -0.015)}>Confirmed</span></div>
      </div>
    </div>
    <Grain f={f}/>
  </AbsoluteFill>;
};
export const STARTER2D = {id: 'starter2d', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
