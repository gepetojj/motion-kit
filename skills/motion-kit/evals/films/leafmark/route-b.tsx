// Route b, not chosen: everything you ever read as one wall of pages, and one line lit in it.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {IO, rand} from '../kit/core';
import {cam} from '../kit/drawn';
import {useFonts} from '../kit/fonts';
import {big, BOOK, box, C, Line, ruled, SERIF, text} from './art';
import {FPS} from './timing';
const NX = 21, NY = 11, PW = 360, PH = 500, TINT = [C.paper, C.paper, C.sky, C.pink, C.paper, C.gold, C.paper];
const Film = () => {const f = useCurrentFrame(); if (!useFonts([SERIF, BOOK])) return null; const v = cam(f, [[0, 4.6, 200, 235], [30, 4.4, 205, 235], [70, 0.36, 0, 60], [90, 0.35, 0, 60]], 1920, 1080, IO);
  return <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}><div style={{position: 'absolute', ...v.css}}>
    {Array.from({length: NX * NY}, (_, k) => {const i = (k % NX) - 10, j = Math.floor(k / NX) - 5, hero = !i && !j; return <div key={k} style={box(i * (PW + 34), j * (PH + 34), PW, PH, {background: hero ? C.paper : TINT[Math.floor(rand(k) * 7)], borderRadius: 6})}>
      {Array.from({length: 15}, (_, l) => hero && l === 7 ? null : <div key={l} style={box(36, 40 + l * 28, (PW - 72) * (rand(k * 31 + l) > 0.8 ? 0.55 : 1), 11, {...ruled(C.ink, 3.2, 1.3), opacity: 0.6})}/>)}
      {hero && <><Line pts={[[34, 253], [180, 255], [328, 252]]} u={1} w={6}/><div style={{...text(14.4, 460), color: C.ink, position: 'absolute', left: 36, top: 233}}>The sea keeps every letter we never sent.</div></>}</div>;})}
    </div>{f > 60 && <div style={box(560, 70, 800, 150, {background: C.ink, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'})}><span style={{...big(74), color: C.paper}}>Find the line again.</span></div>}
  </AbsoluteFill>;};
export const LEAFMARK_B = {id: 'leafmark-b', component: Film, durationInFrames: 90, fps: FPS, width: 1920, height: 1080};
