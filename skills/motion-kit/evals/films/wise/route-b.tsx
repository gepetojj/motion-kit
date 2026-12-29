// Route b, two stills: the film lasts as long as the transfer. Numerals from 20 down; the coin leaves at 20 and lands before zero.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {IO, key} from '../kit/core';
import {INTER_FACE, inter, useFonts} from '../kit/fonts';
import {C, Coin, colour, Engraving, FACE, heavy, ON_BRIGHT, ON_DARK, plain, Well} from './art';
const B = () => {const f = useCurrentFrame(); if (!useFonts([FACE, INTER_FACE])) return null; const end = f >= 30, p = end ? ON_DARK : ON_BRIGHT, n = end ? '04' : '20';
  return <AbsoluteFill style={{background: p.ground, overflow: 'hidden'}}><Engraving p={p} x={f * 3} y={0}/>
    <div style={{position: 'absolute', left: end ? 620 : -60, top: -260, ...heavy(1720, -0.02), color: p.ink}}>{n}</div>
    <div style={{position: 'absolute', left: 96, bottom: 90, ...heavy(118), color: end ? '#fff' : C.ink}}>{end ? 'JÁ CHEGOU' : ''}</div>
    {end && <div style={{position: 'absolute', left: 100, bottom: 236, ...inter(40, 560), color: p.ink}}>Lisboa, 474,55 EUR</div>}
    {end ? <Coin x={330} y={420} r={230} sym="€" skin={colour(p, 1)}/> : <><Well x={1560} y={300} r={210} sym="R$" p={p}/><Coin x={1500} y={760} r={300} sym="R$" up={1} skin={{...plain(p), fill: C.maroon, mark: C.orange, side: '#170202'}} rot={key(f, [[0, 0], [30, 1]], IO)}/></>}</AbsoluteFill>;};
export const WISE_B = {id: 'wise-b', component: B, durationInFrames: 60, fps: 30, width: 1920, height: 1080};
