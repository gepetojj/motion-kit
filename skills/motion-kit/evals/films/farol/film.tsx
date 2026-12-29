/* Farol, monitoring for small teams (fictional). Concept: a lighthouse. The dark is full of services; light finds the one about to fail.
   One light carries the whole film: it sweeps the words on, stops on a dot, the dot opens into the alert, closes, and ends as the full stop
   of the name. Devices: karaoke light (ai 720), push to the target (ai S3 620-651), shape morph (ai 1570), recede to the name (ai 2655). */
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Camera, camAt} from '../kit/camera';
import type {CamKey} from '../kit/camera';
import {clamp, IO, key, lerp, OUT, rand} from '../kit/core';
import {inter, useFonts} from '../kit/fonts';
import {Headline} from '../kit/headline';
import {ShapeMorph} from '../kit/morph';
import {Ground, makeTheme, mix, ThemeProvider} from '../kit/theme';
import {Karaoke, KineticLine} from '../kit/type';
import {AGAIN, CLOSE, DRAW, DURATION, END, FAULT, FIX, FPS, OPEN, PULL, PUSH, SWEEP, WAVE} from './timing';

const T = makeTheme({ground: '#070b18', ink: '#f5f1e6', accent: '#ffb547'});
const SRC = {x: 960, y: 1240}, HIT = {x: 1248, y: 756};
const MAX = 66; // invented: degrees either side, so the beam enters and leaves off the frame
const angle = (x: number, y: number) => (Math.atan2(x - SRC.x, SRC.y - y) * 180) / Math.PI;
const beam = (f: number) => lerp(-MAX, MAX, (f - SWEEP[0]) / (SWEEP[1] - SWEEP[0])); // constant speed: a lamp turns, it does not ease
const passes = (x: number, y: number) => SWEEP[0] + ((angle(x, y) + MAX) / (2 * MAX)) * (SWEEP[1] - SWEEP[0]);
const DOTS = Array.from({length: 21 * 12}, (_, i) => ({x: (i % 21) * 96 + 24 + 26 * (rand(i) - 0.5), y: Math.floor(i / 21) * 96 + 16 + 26 * (rand(i + 900) - 0.5), k: rand(i + 40)}))
  .filter((d) => Math.hypot(d.x - HIT.x, d.y - HIT.y) > 60);
const KEYS: CamKey[] = [[PUSH[0], 1, 960, 540], [PUSH[1], 5, HIT.x, HIT.y], [PULL[0], 5, HIT.x, HIT.y], [PULL[1], 1, 960, 540]];

const Field = ({f}: {f: number}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {DOTS.map((d, i) => {
      const since = f - passes(d.x, d.y), swept = since < 0 ? 0 : Math.exp(-since / 22);
      const w = f - WAVE - Math.hypot(d.x - HIT.x, d.y - HIT.y) / 34, wave = w < 0 ? 0 : key(w, [[0, 0], [4, 1], [40, 0.45]]);
      const quiet = 1 - 0.75 * clamp((f - END + 14) / 20), nearText = f < 100 && Math.abs(d.y - 480) < 110 ? 0.25 : f > WAVE && Math.abs(d.y - 540) < 170 ? 0.18 : 1;
      return <circle key={i} cx={d.x} cy={d.y} r={3 + 2.4 * d.k + 2 * wave} fill={T.ink} opacity={clamp(0.1 + 0.85 * swept + 0.8 * wave) * quiet * nearText}/>;
    })}
  </svg>
);

const Alert = ({f}: {f: number}) => {
  // latency over a minute: climbs, then the fix brings it down. Drawn as it happens.
  const p = clamp((f - DRAW[0]) / (DRAW[1] - DRAW[0])), q = clamp((f - FIX) / 26), y = (u: number) => (u < 0.62 ? 210 - 170 * IO(clamp((u - 0.12) / 0.5)) : 40 + 160 * IO((u - 0.62) / 0.3));
  const upTo = 0.62 * p + 0.38 * q, pts = Array.from({length: 121}, (_, i) => (i / 120) * upTo).map((u) => `${(u * 1080).toFixed(1)},${y(Math.min(u, 0.92)).toFixed(1)}`);
  const tone = mix(T.accent, T.ink, IO(q));
  return (
    <>
      <div style={{position: 'absolute', left: 80, top: 72, ...inter(84, 520, -0.015, 28), color: T.ink}}>Pagamentos lentos</div>
      <div style={{position: 'absolute', left: 80, top: 184, ...inter(50, 400), color: T.inkSoft}}>{q > 0.5 ? 'corrigido agora' : 'visto há 40 segundos'}</div>
      <svg width={1260} height={303} viewBox="0 0 1080 260" style={{position: 'absolute', left: 80, top: 320, overflow: 'visible'}}>
        <line x1={0} y1={228} x2={1080} y2={228} stroke={T.ink} strokeOpacity={0.14} strokeWidth={2}/>
        <polyline points={pts.join(' ')} fill="none" stroke={tone} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={upTo * 1080} cy={y(Math.min(upTo, 0.92))} r={15} fill={tone}/>
      </svg>
    </>
  );
};

const Film = () => {
  useFonts();
  const f = useCurrentFrame(), second = f >= AGAIN[0], a = second ? lerp(-MAX, MAX, (f - AGAIN[0]) / (AGAIN[1] - AGAIN[0])) : beam(f);
  const lamp = second ? key(f, [[AGAIN[0], 0], [AGAIN[0] + 14, 0.6], [AGAIN[1] - 14, 0.6], [AGAIN[1], 0]]) : key(f, [[0, 0.75], [48, 0.75], [64, 0]]);
  const at = [-640, -300, 10, 260, 600].map((dx) => passes(960 + dx, 500));
  const amber = key(f, [[FAULT, 0], [FAULT + 5, 1]]), ring = ((f - FAULT) % 24) / 24;
  const [s, cx, cy] = camAt(f, KEYS), hx = 960 + (HIT.x - cx) * s, hy = 540 + (HIT.y - cy) * s;
  // the dot flies to the end of the name
  const go = IO(clamp((f - END) / 24)), dot = {x: lerp(hx, 1183, go), y: lerp(hy, 548, go), r: lerp(4 + 1.2 * s, 15, go)};
  const card = {x: 250, y: 190, w: 1420, h: 700, r: 52, fill: '#111830'}, small = {x: hx - 20, y: hy - 20, w: 40, h: 40, r: 20, fill: T.accent};
  return (
    <ThemeProvider theme={T}>
      <AbsoluteFill><Ground/>
        <AbsoluteFill style={{opacity: key(f, [[OPEN, 1], [OPEN + 14, 0.3], [CLOSE, 0.3], [CLOSE + 14, 1]])}}><Camera keys={KEYS} f={f}><Field f={f}/></Camera></AbsoluteFill>
        {lamp > 0 ? <AbsoluteFill style={{opacity: lamp, mixBlendMode: 'plus-lighter', background: `conic-gradient(from ${a - 12}deg at ${SRC.x}px ${SRC.y}px, transparent 0deg, rgba(255,214,150,0.07) 5deg, rgba(255,224,170,0.42) 12deg, rgba(255,214,150,0.07) 19deg, transparent 24deg)`,
          maskImage: `radial-gradient(circle at ${SRC.x}px ${SRC.y}px, #000 300px, transparent 1500px)`}}/> : null}
        {f < 100 ? <AbsoluteFill style={{opacity: key(f, [[84, 1], [96, 0]])}}>
          <Karaoke lines={['Alguma coisa vai cair hoje.']} at={at} dur={7} colors={[mix(T.ground, T.ink, 0.03), T.ink]} x={960} y={520} size={124} weight={500} opsz={32} track={-0.025} align="center" f={f}/>
        </AbsoluteFill> : null}
        {amber > 0 && (f < OPEN || f >= CLOSE + 16) ? <>
          {f < END ? <div style={{position: 'absolute', left: hx - 90, top: hy - 90, width: 180, height: 180, borderRadius: 90, border: `3px solid ${T.accent}`, boxSizing: 'border-box', transform: `scale(${0.1 + 0.9 * OUT(ring)})`, opacity: 0.7 * (1 - ring) * (f < OPEN ? 1 : 0)}}/> : null}
          <div style={{position: 'absolute', left: dot.x - dot.r, top: dot.y - dot.r, width: 2 * dot.r, height: 2 * dot.r, borderRadius: 60, background: T.accent, opacity: amber}}/>
        </> : null}
        {f >= OPEN && f < CLOSE ? <ShapeMorph start={OPEN} from={small} to={card} f={f}><Alert f={f}/></ShapeMorph> : null}
        {f >= CLOSE && f < CLOSE + 16 ? <ShapeMorph start={CLOSE} dur={16} from={card} to={small} control={<Alert f={f}/>} f={f}/> : null}
        {f >= WAVE + 4 && f < END + 12 ? <Headline text={'Resolvido antes da\nprimeira reclamação.'} at={WAVE + 6} beat={4} y={540} size={132} f={f} style={{opacity: key(f, [[END - 6, 1], [END + 6, 0]])}}/> : null}
        {f >= END + 8 ? <><KineticLine words={['Farol']} at={[END + 8]} x={950} y={562} size={190} weight={560} f={f}/>
          <div style={{position: 'absolute', left: 0, width: 1920, textAlign: 'center', top: 660, ...inter(46, 400), color: T.inkSoft, opacity: clamp((f - END - 20) / 10)}}>farol.exemplo</div></> : null}
      </AbsoluteFill>
    </ThemeProvider>
  );
};
export const FAROL = {id: 'farol', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
