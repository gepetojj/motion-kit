// Re-synthesis of measured moments from the five references studied 2026-12-28, with placeholder content. Study check, not a film.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Extruded, Lifted, Plane} from '../kit/plane';
import type {Pose} from '../kit/plane';
import {INTER, inter, useFonts} from '../kit/fonts';
import {bez, clamp, key, lerp, rand} from '../kit/core';
import {matchedCut} from '../kit/match';
import {CUTS, DURATION, FPS} from './timing';

const V = 'rgb(78,48,214)';
const Vig = ({c, m, e}: {c: string; m: string; e: string}) => <AbsoluteFill style={{background: `radial-gradient(75% 85% at 50% 50%, ${c}, ${m} 60%, ${e})`}}/>;

// lib clerk-agent-metrics 844–1080: list macro. Pose fitted on 9 text anchors (frame 1000).
const ROWS: [string, string, number][] = [['Harbor', 'harbor.example.com', 301], ['Lanterns', 'lanterns.example.com', 196], ['Meridi', 'meridi.example.com', 114], ['Working groups', '', 57], ['Northern Post', 'northern-post.example.com', 50]];
const Rows = ({f}: {f: number}) => <>{ROWS.map(([a, b, w], i) => {
  const y = 703 + i * 36.8, x = 572 - i, t = clamp((f - 4 - i * 7) / 40), per = 2 * (w + 29);
  return <div key={a} style={{position: 'absolute', left: x, top: y}}>
    <div style={{position: 'absolute', width: w, height: 29, borderRadius: 6, background: 'linear-gradient(90deg, rgba(70,40,190,.30), rgba(70,40,190,.2))', opacity: t}}/>
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 0 1.2px rgba(80,50,255,.9))'}} width={w} height={29}>
      <mask id={`m${i}`} maskUnits="userSpaceOnUse" x={-5} y={-5} width={w + 10} height={40}><rect width={w} height={29} rx={6} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray={`${per * t} ${per}`}/></mask>
      <rect width={w} height={29} rx={6} fill="none" stroke={V} strokeWidth={0.75} strokeDasharray="3 2" strokeDashoffset={-f * 0.06} mask={`url(#m${i})`}/>
    </svg>
    <div style={{position: 'absolute', left: 6, top: 6.5, width: 16, height: 16, borderRadius: 8, background: 'rgb(66,62,80)', ...inter(5, 500), color: '#ccc', display: 'grid', placeItems: 'center'}}>{a[0]}</div>
    <Lifted style={{position: 'absolute', left: 28.5, top: 7.6}}><span style={{...inter(13, 510, .012), color: '#fff'}}>{a}<span style={{...inter(10.8, 440, .012), color: '#c4c1cc', marginLeft: 8}}>{b}</span></span></Lifted>
  </div>;
})}<div style={{position: 'absolute', left: 300, top: 948, width: 1400, height: 60, background: 'rgb(16,16,19)', boxShadow: '0 -1px 2px #000'}}/></>;
const S1 = ({f}: {f: number}) => {
  const pose: Pose = {x: 613.4 + f * 0.05, y: 790.8, scale: 10.828, tilt: 65.5, spin: -51.7, roll: 0, focal: 3389};
  return <><Vig c="rgb(27,26,31)" m="rgb(23,22,27)" e="rgb(20,20,22)"/><Plane pose={pose} focus={[640, 800]} aperture={34} max={14}><Rows f={f}/></Plane></>;
};

// lib clerk-agent-metrics 2164–2220: words slide in from the right with focus.
const SX = [[0, 90], [2, 72], [4, 55], [6, 42], [8, 31], [10, 22], [12, 16], [14, 10], [18, 3], [22, 1], [40, 0]] as const;
const Word = ({f, at, children, color}: {f: number; at: number; children: string; color: string}) => {
  const t = f - at;
  return <span style={{display: 'inline-block', color, opacity: key(t, [[-1, 0], [0, .16], [8, .8], [13, 1]]), transform: `translateX(${key(t, SX)}px)`,
    filter: t < 13 ? `blur(${key(t, [[0, 5], [4, 3], [8, 1.5], [13, 0]])}px)` : undefined, marginRight: '.26em'}}>{children}</span>;
};
const S2 = ({f}: {f: number}) => <><Vig c="rgb(27,26,31)" m="rgb(23,22,27)" e="rgb(20,20,22)"/>
  <div style={{position: 'absolute', left: 308, top: 466, ...inter(76, 500, -.02, 32), lineHeight: '78px', textShadow: '-1px -1px 0 rgba(255,60,60,.35), 1px 1px 0 rgba(60,120,255,.35), 0 0 24px rgba(255,255,255,.18)'}}>
    <div><Word f={f} at={2} color="#8f8d97">Workload</Word><Word f={f} at={5} color="#8f8d97">reports</Word></div><div><Word f={f} at={8} color="#fff">in</Word><Word f={f} at={11} color="#fff">one</Word><Word f={f} at={14} color="#fff">place</Word></div></div></>;

// lib linear-loops 310–360: light pulse on a ring; the head travels with ease in-out, the tail thins to a hairline.
const R = 500, pt = (a: number, r = R) => [r * Math.cos(a), r * Math.sin(a)];
const arc = (a: number, b: number, r = R) => { const [x, y] = pt(a, r), [u, v] = pt(b, r); return `M${x} ${y}A${r} ${r} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} 1 ${u} ${v}`; };
const S3 = ({f}: {f: number}) => {
  const node = 1.18, head = lerp(-0.2, node - 0.03, bez(.45, 0, .3, 1)(clamp((f - 5) / 46))), tail = lerp(-0.4, node - 0.03, bez(.6, 0, .5, 1)(clamp((f - 14) / 52)));
  const on = clamp((f - 48) / 8);
  const pose: Pose = {x: 170 + f * 1.1, y: 455, scale: 2.35, tilt: 57, spin: 0, roll: -14, focal: 2500};
  const [nx, ny] = pt(node);
  return <><AbsoluteFill style={{background: 'radial-gradient(60% 70% at 47% 45%, rgb(24,24,24), rgb(10,10,10) 60%, rgb(2,2,2))'}}/>
    <Plane pose={pose} focus={[nx, ny]} aperture={14} max={9} res={2}>
      <svg style={{position: 'absolute', overflow: 'visible'}} width={1} height={1} fill="none">
        <circle r={R} stroke="#777" strokeWidth={1.4}/>
        {Array.from({length: 120}, (_, i) => { const a = i / 120 * 6.2832, [x, y] = pt(a, 530), [u, v] = pt(a, 640); return <line key={i} x1={x} y1={y} x2={u} y2={v} stroke="#555" strokeWidth={1.4}/>; })}
        {Array.from({length: 90}, (_, i) => { const [x, y] = pt(i / 90 * 6.2832, 420); return <circle key={i} cx={x} cy={y} r={i % 3 ? 2 : 3} fill={i % 3 ? '#777' : '#ccc'}/>; })}
        <path d={arc(0.5, 1.4, 720)} stroke="#444"/><path d={arc(1.6, 2.2, 740)} stroke="#444"/>
        <path d={arc(tail, head)} stroke="#fff" strokeWidth={7} style={{filter: 'drop-shadow(0 0 14px rgba(255,255,255,.55))'}}/>
        <circle cx={nx} cy={ny} r={lerp(7, 12, on)} fill={on > .5 ? '#0a0a0a' : '#fff'} stroke="#fff" strokeWidth={3}/>{on > .5 ? <circle cx={nx} cy={ny - 14} r={6} fill="#fff"/> : null}
      </svg>
      <div style={{position: 'absolute', left: nx + 20, top: ny + 6, font: '500 23px "DejaVu Sans Mono", monospace', whiteSpace: 'nowrap', color: `rgb(${lerp(150, 255, on)},${lerp(150, 255, on)},${lerp(155, 255, on)})`, transform: 'rotate(24deg) skewX(16deg) scaleY(1.75)', transformOrigin: '0 0'}}>OPEN BUILD SESSION</div>
    </Plane></>;
};

// lib clerk-userbutton 598–779: extruded button, fast pull that settles (scale 1 -> .62) and creeps.
const S4 = ({f}: {f: number}) => {
  const pull = lerp(1, .6, bez(.41, 1, .26, .94)(clamp((f + 40) / 169)));
  const pose: Pose = {x: 215, y: 118, scale: 6.4 * pull, tilt: 54, spin: 120, roll: -111.7, focal: 2600};
  const box = (w: number, h: number, bg: string, edge: string) => (k: number, face: boolean) => <div style={{position: 'absolute', width: w, height: h, borderRadius: 26, boxSizing: 'border-box', background: face ? bg : `color-mix(in srgb, ${edge} ${30 + 60 * k}%, #0a0820)`, border: face ? '1.2px solid rgba(190,180,255,.35)' : undefined}}/>;
  const word = (x: number, y: number, s: number, t: string, grad: string) => (k: number, face: boolean) => <div style={{position: 'absolute', left: x, top: y, ...inter(s, 550), ...(face ? {backgroundImage: grad, WebkitBackgroundClip: 'text', color: 'transparent'} : {color: `rgb(${50 + 60 * k},${44 + 50 * k},${90 + 60 * k})`})}}>{t}</div>;
  const at = {x: 0, y: 0};
  return <><AbsoluteFill style={{background: 'radial-gradient(70% 80% at 62% 45%, rgb(29,27,34), rgb(14,10,34) 65%, rgb(3,0,34))'}}/>
    <Extruded pose={{...pose, ...{x: pose.x + at.x}}} depth={9} side={box(430, 116, 'linear-gradient(100deg, rgb(46,36,110), rgb(38,35,52) 60%)', 'rgb(88,60,230)')}/>
    <Extruded pose={{...pose, y: pose.y - 134}} depth={12} side={box(760, 420, 'rgb(4,4,6)', 'rgb(110,100,150)')}/>
    <Extruded pose={pose} z={14} depth={8} side={word(120, 28, 60, 'Harbor', 'linear-gradient(90deg, rgb(160,100,250), rgb(225,220,240))')}/>
    <Extruded pose={pose} z={14} depth={8} side={word(150, 180, 60, 'Harbor', 'linear-gradient(90deg, #d8d6de, #c9c2ec)')}/></>;
};

// lib linear-orbit 0–855 and 934–980: ink on paper under a macro lens; then a frosted pane rises over the flat word.
const S5 = ({f}: {f: number}) => {
  const t = bez(.4, 0, .4, 1)(clamp((f + 10) / 110)), pose: Pose = {x: 300 + f * .6, y: 265, scale: 3.4, tilt: 62, spin: -30, roll: 4, focal: 2200};
  const L = 'M120 470C120 180 420 130 560 260S600 560 380 560';
  return <><AbsoluteFill style={{background: 'radial-gradient(75% 90% at 50% 48%, rgb(230,230,229), rgb(216,216,215) 60%, rgb(176,176,176))'}}/>
    <Plane pose={pose} focus={[330, 230]} aperture={26} max={14} res={2}><svg width={2400} height={1800} style={{position: 'absolute', left: -900, top: -900, opacity: .42}}>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="4" seed="9" result="n"/><feDiffuseLighting in="n" surfaceScale="1.6" lightingColor="#fff"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting></filter><rect width={2400} height={1800} filter="url(#paper)"/></svg>
      <svg width={1200} height={900} fill="none" style={{position: 'absolute', overflow: 'visible'}}>
      <filter id="ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
      <g stroke="#9a9a9a" strokeWidth={3} opacity={.6}><path d={L} transform="translate(-12 -10)"/><path d="M-200 260H1200M560 -200V900" strokeDasharray="5 6"/></g>
      <path d={L} pathLength={1} strokeDasharray={`${t} 1`} stroke="rgba(0,0,0,.28)" strokeWidth={9} transform="translate(3 5)" style={{filter: 'blur(5px)'}}/>
      <path d={L} pathLength={1} strokeDasharray={`${t} 1`} stroke="#161616" strokeWidth={9} filter="url(#ink)"/></svg></Plane>
    <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: .16}} width={1920} height={1080}><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width={1920} height={1080} filter="url(#g)"/></svg></>;
};
const S6 = ({f}: {f: number}) => {
  const p = bez(.2, .7, .3, 1)(clamp((f - 34) / 12)), clear = clamp((f - 46) / 34), s = 1 - f * .00047;
  const word = <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...inter(390, 480, -.02, 32), color: '#111', transform: `scale(${s})`}}>Tidal</div>;
  return <><AbsoluteFill style={{background: 'rgb(237,237,237)'}}/>{word}
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - p) * 100}% 0 0 0)`}}><AbsoluteFill style={{background: 'rgb(238,238,238)'}}/><div style={{position: 'absolute', inset: 0, filter: 'blur(16px)', opacity: lerp(.36, .13, clear)}}>{word}</div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 522, textAlign: 'center', ...inter(34, 450, -.01, 32), color: '#222', opacity: clamp((f - 80) / 14)}}>14 Mar 2027</div></>;
};

// lib notion-notetaker 63–115 and 480–490: held twos (12 poses/s), words typed while rising, motion-matched cut.
const S7 = ({f}: {f: number}) => {
  const q = Math.floor(f / 5) * 5, n = q / 5; // one pose per 5 frames of 60 = 12/s
  const LINES = ['Every note finds', 'its own way home.'];
  const {x: mx, side} = matchedCut(q, 45, 60, -165); // cut at pose 9; both shots travel left
  if (side === 'in') {
    return <AbsoluteFill style={{background: '#fff'}}><div style={{position: 'absolute', left: 360 + mx, top: 240, width: 1200, height: 600, borderRadius: 28, boxShadow: '0 0 0 2px #e6e6e4, 0 30px 80px rgba(0,0,0,.08)'}}>{[0, 1, 2, 3].map(i => <div key={i} style={{position: 'absolute', left: 80, top: 90 + i * 110, width: 500 + 420 * rand(i + 3), height: 36, borderRadius: 10, background: i ? '#eceBe8' : '#222'}}/>)}</div></AbsoluteFill>; }
  let c = (n + 1) * 8;
  return <AbsoluteFill style={{background: 'rgb(246,246,244)'}}>{LINES.map((l, i) => { let k = i * LINES[0].length;
    return <div key={l} style={{position: 'absolute', left: mx, right: -mx, top: 420 + i * 122, textAlign: 'center', ...inter(118, 600, -.04, 32), color: '#111'}}>{l.split(' ').map((w, j) => { const s = k; k += w.length + 1; const age = (c - s) / 8; return <span key={j} style={{display: 'inline-block', marginRight: '.24em', transform: `translateY(${key(age, [[0, 40], [1, 12], [2, 5], [3, 1], [4, 0]])}px)`}}>{[...w].map((ch, m) => <span key={m} style={{opacity: s + m < c ? 1 : 0}}>{ch}</span>)}</span>; })}</div>; })}</AbsoluteFill>;
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7];
const Film = () => {
  useFonts();
  const f = useCurrentFrame(), i = CUTS.filter(c => f >= c).length, S = SCENES[i];
  return <AbsoluteFill style={{fontFamily: INTER, overflow: 'hidden'}}><S f={f - (i ? CUTS[i - 1] : 0)}/></AbsoluteFill>;
};
// The same plane in 9:16, to check that it reads the frame size.
const Tall = () => { useFonts(); return <AbsoluteFill><Vig c="rgb(27,26,31)" m="rgb(23,22,27)" e="rgb(20,20,22)"/><Plane pose={{x: 625, y: 780, scale: 9, tilt: 60, spin: -40, roll: 0, focal: 3000}} focus={[620, 780]} aperture={34} max={14}><Rows f={60}/></Plane></AbsoluteFill>; };
export const TALL = {id: 'tall', component: Tall, durationInFrames: 1, fps: FPS, width: 1080, height: 1920};
export const RESYNTH = {id: 'resynth', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
