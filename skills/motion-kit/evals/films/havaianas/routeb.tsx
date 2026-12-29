// Route b, drawn, no 3D: the outline of the sole as a paper sign. It turns like a card and the colour underneath becomes the picture.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {IO, key} from '../kit/core';
import {useFonts} from '../kit/fonts';
import logo from './logo.json';
import {ROWS} from './sandal';

const FACE = {family: 'Manrope B', file: 'havaianas/manrope-ExtraBold.ttf', weight: '800'}, INK = '#0b2a4a', SAND = '#f3c56b', C = ['#ffc400', '#e8182a', '#ff3f8e', '#0fa85a', '#ff6a13', '#1fb5c9', '#1b3a93', '#9b6bd3', '#8fce1c'];
const pts = [[0.45, 0], ...ROWS.map(([y, , b]) => [b, y]), [0.35, 10], ...[...ROWS].reverse().map(([y, a]) => [a, y])], D = `M${pts.map((p, i) => {const q = pts[(i + 1) % pts.length]; return `${i ? 'Q' + p.join(' ') + ' ' : ''}${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2}`;}).join('')}Q${pts[0].join(' ')} ${(pts[0][0] + pts[1][0]) / 2} ${(pts[0][1] + pts[1][1]) / 2}Z`;
const Sole = ({x, y, s, turn, col, rot = 0}: {x: number; y: number; s: number; turn: number; col: string; rot?: number}) => {const k = Math.cos(Math.PI * turn), up = k < 0, w = Math.max(0.03, Math.abs(k));
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><g transform="translate(.28 .35)" opacity={0.2}><path d={D} transform={`scale(${k} 1) translate(0 -5)`} fill={INK}/></g><g transform={`scale(${up ? -w : w} 1) translate(0 -5)`}><path d={D} fill={up ? col : '#fbf8f0'}/><path d={D} fill="url(#rice)" opacity={0.35}/></g>
    <g transform="translate(.3 -5)" fill="none" stroke={up ? INK : col} strokeOpacity={up ? 0.25 : 1} strokeLinecap="round"><path d="M0 1.75L0 2.2" strokeWidth={0.36}/><path d="M0 2.3C-.8 3-1.9 4.3-1.75 5.6C-1.7 6.2-1.4 6.8-1.2 7.1M0 2.3C.8 3 1.6 4.3 1.35 5.6C1.3 6.2 1.1 6.8.9 7.1" strokeWidth={0.62}/></g>
    {up && <g transform="translate(.3 -5)" fill="none" stroke={col} strokeLinecap="round" style={{filter: 'brightness(1.12)'}}><path d="M0 1.75L0 2.2" strokeWidth={0.3}/><path d="M0 2.3C-.8 3-1.9 4.3-1.75 5.6C-1.7 6.2-1.4 6.8-1.2 7.1M0 2.3C.8 3 1.6 4.3 1.35 5.6C1.3 6.2 1.1 6.8.9 7.1" strokeWidth={0.52}/></g>}</g>;};
const Film = () => {const f = useCurrentFrame(); if (!useFonts([FACE])) return null; const t = key(f, [[4, 0], [34, 1]], IO), end = f >= 45;
  return <AbsoluteFill style={{background: SAND}}><svg width={1080} height={1920}><defs><pattern id="rice" width={0.37} height={0.275} patternUnits="userSpaceOnUse"><path d="M.07.07Q.18 0 .3.07Q.18.14.07.07M-.11.207Q0 .14.11.207Q0 .28-.11.207M.26.207Q.37.14.48.207Q.37.28.26.207" fill="#8a8577"/></pattern></defs>
    {!end ? <Sole x={540} y={780} s={150} turn={t} col="#319dc6" rot={-8}/> : <>{Array.from({length: 35}, (_, i) => {const c = i % 5, r = Math.floor(i / 5); return <Sole key={i} x={108 + c * 216 + (r % 2 ? 30 : -30)} y={120 + r * 285} s={27} turn={1} col={C[(i * 4 + r) % 9]} rot={((i * 37) % 24) - 12}/>;})}<rect x={90} y={690} width={900} height={400} rx={40} fill="#fbf8f0"/><g transform="translate(180 960) scale(.195 -.195) translate(-100 -650)" fill="#ff0303">{(logo as string[]).slice(0, 10).map((d) => <path key={d} d={d}/>)}</g></>}
  </svg><div style={{position: 'absolute', width: 1080, top: end ? 985 : 1590, textAlign: 'center', font: `800 ${end ? 54 : 92}px/1 "${FACE.family}"`, letterSpacing: '-.04em', color: INK}}>{end ? 'Top. Desde 1994.' : <>Até os surfistas<br/>virarem.</>}</div></AbsoluteFill>;};
export const HAVAIANAS_B = {id: 'havaianas-b', component: Film, durationInFrames: 60, fps: 30, width: 1080, height: 1920};
