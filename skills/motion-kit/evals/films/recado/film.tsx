/* Recado, a receptionist for clinics on WhatsApp (fictional). Concept: the sign on the door. It says closed; the same shape becomes the
   patient's message, the booking, and comes back saying open. One shape carries the film, on paper, with one green.
   Devices: shape cut between UI states (notion-calendar-ios), bubbles that push the stack (dot-assistant), title then proof. */
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {ReactNode} from 'react';
import {clamp, IO, key, rise} from '../kit/core';
import {inter, useFonts} from '../kit/fonts';
import {Headline} from '../kit/headline';
import {useFormat} from '../kit/layout';
import {ShapeMorph} from '../kit/morph';
import {Ground, makeTheme, ThemeProvider} from '../kit/theme';
import {Glow, GLOW} from '../kit/light';
import {BACK, BOOK, DURATION, FPS, NAME, OK, REPLY, TURN} from './timing';

const T = makeTheme({ground: '#f4eee3', ink: '#1b2a25', accent: '#0b7f61'});
const PAPER = '#ffffff';
const SIGN = {x: 190, y: 420, w: 700, h: 250, r: 44};
/** A sign on a string: a damped swing about the nail. */
const Hang = ({f, from, amp, start = false, string = 1, calm = 1, children}: {f: number; from: number; amp: number; start?: boolean; string?: number; calm?: number; children?: ReactNode}) => {
  const t = Math.max(0, f - from), w = (2 * Math.PI * t) / 44, a = calm * (amp * Math.exp(-t / 34) * (start ? Math.cos(w) : Math.sin(w)) + 0.5 * Math.sin(f / 19)); // invented: a 1.5 s swing that never quite stops
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 300px', transform: `rotate(${a}deg)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: string}}><path d="M300 424 L540 304 L780 424" fill="none" stroke={T.ink} strokeWidth={7} strokeLinejoin="round"/><circle cx={540} cy={302} r={13} fill={T.ink}/></svg>{children}</div>;
};
const Word = ({children, color}: {children: string; color: string}) => <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...inter(116, 640, 0.01, 32), color}}>{children}</div>;
const Say = ({f, at, x, y, w, mine = false, children}: {f: number; at: number; x: number; y: number; w: number; mine?: boolean; children: string}) => f < at ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 150, borderRadius: 48, background: mine ? T.accent : PAPER, boxShadow: T.shadow, transformOrigin: mine ? '100% 100%' : '0 100%',
    transform: `translateY(${rise(f, at, 60, 0.2)}px) scale(${1 - 0.12 * Math.exp(-0.25 * (f - at))})`, opacity: clamp((f - at + 1) / 4)}}>
    <div style={{position: 'absolute', left: 52, top: 47, ...inter(54, 480), color: mine ? '#fff' : T.ink}}>{children}</div></div>
);

const Film = () => {
  useFonts();
  const f = useCurrentFrame(), F = useFormat();
  const bubble = {x: 100, y: 420, w: 800, h: 150, r: 48, fill: PAPER}, okB = {x: 530, y: 800, w: 430, h: 150, r: 48, fill: PAPER};
  const slot = {x: 260, y: 716, w: 650, h: 130, r: 30, fill: T.accent};
  const chat = 1 - clamp((f - BOOK) / 9), day = clamp((f - BOOK - 6) / 10) * (1 - clamp((f - BACK) / 9));
  return (
    <ThemeProvider theme={T}>
      <AbsoluteFill><Ground/>
        <Glow {...GLOW.horizon} intensity={key(f, [[0, 0.1], [BOOK, 0.1], [BOOK + 24, 0.3], [BACK, 0.2], [BACK + 30, 0.42]], IO)} color="#7fcfae" f={f}/>
        {/* the door; its glass is also the phone and the page of the diary, so the handle leaves while they are read */}
        <div style={{position: 'absolute', left: 48, top: 196, width: 984, height: 1900, borderRadius: 56, background: '#fbf7ef', border: `3px solid ${T.cardBorder[0]}`, boxSizing: 'border-box'}}/>
        <div style={{position: 'absolute', left: 850, top: 1390, opacity: key(f, [[0, 1], [TURN, 1], [TURN + 12, 0], [BACK + 8, 0], [BACK + 20, 1]])}}>
          <div style={{position: 'absolute', left: 20, top: -60, width: 60, height: 220, borderRadius: 30, background: T.cardBorder[0]}}/>
          <div style={{position: 'absolute', left: -90, top: -8, width: 156, height: 32, borderRadius: 16, background: T.ink, transformOrigin: '140px 16px', transform: `rotate(${key(f, [[0, 0], [BACK + 40, 0], [BACK + 47, -24], [BACK + 58, -24], [BACK + 68, 0]], IO)}deg)`}}/>
        </div>
        {/* closed */}
        {f < TURN ? <Hang f={f} from={0} amp={9} start><div style={{position: 'absolute', left: SIGN.x, top: SIGN.y, width: SIGN.w, height: SIGN.h, borderRadius: SIGN.r, background: T.ink}}><Word color={T.ground}>FECHADO</Word></div></Hang> : null}
        {f < TURN + 8 ? <Headline text={'A clínica fechou.\nO paciente, não.'} at={6} beat={[0, 4, 8, 28, 33, 39]} y={960} size={112} f={f} style={{opacity: key(f, [[TURN - 4, 1], [TURN + 6, 0]])}}/> : null}
        {/* the sign is the message */}
        {f >= TURN && chat > 0 ? <AbsoluteFill style={{opacity: chat}}>
          <Hang f={f} from={0} amp={9} start string={1 - clamp((f - TURN + 1) / 8)} calm={1 - IO(clamp((f - TURN + 1) / 12))}><ShapeMorph start={TURN} from={{...SIGN, fill: T.ink}} to={bubble} control={<Word color={T.ground}>FECHADO</Word>} f={f}><div style={{position: 'absolute', left: 52, top: 47, ...inter(54, 480), color: T.ink}}>Tem horário amanhã cedo?</div></ShapeMorph></Hang>
          <div style={{position: 'absolute', left: 104, top: 346, ...inter(42, 460), color: T.inkSoft, opacity: clamp((f - TURN - 12) / 8)}}>Ana, 21h47</div>
          <Say f={f} at={REPLY} x={200} y={610} w={760} mine>Tenho às 9h20. Marco?</Say>
        </AbsoluteFill> : null}
        {f >= OK && f < BOOK ? <Say f={f} at={OK} x={okB.x} y={okB.y} w={okB.w}>Pode marcar!</Say> : null}
        {/* her yes is the booking */}
        {day > 0 ? <AbsoluteFill style={{opacity: day}}>
          <div style={{position: 'absolute', left: 90, top: 330, ...inter(84, 560, -0.02, 32), color: T.ink}}>Terça</div>
          <div style={{position: 'absolute', left: 92, top: 434, ...inter(46, 440), color: T.accent, opacity: clamp((f - BOOK - 40) / 6), transform: `translateY(${rise(f, BOOK + 40, 24, 0.2)}px)`}}>Marcado às 21h48</div>
          {['8h', '9h', '10h', '11h'].map((h, i) => <div key={h} style={{position: 'absolute', left: 90, top: 520 + i * 170, width: 850, borderTop: `3px solid ${T.cardBorder[0]}`, transform: `translateY(${rise(f, BOOK + 4 + i * 5, 50, 0.12)}px)`}}><div style={{paddingTop: 18, ...inter(44, 440), color: T.inkSoft}}>{h}</div></div>)}
        </AbsoluteFill> : null}
        {f >= BOOK && f < BACK ? <ShapeMorph start={BOOK} dur={20} from={okB} to={slot} control={<div style={{position: 'absolute', left: 52, top: 47, ...inter(54, 480), color: T.ink}}>Pode marcar!</div>} f={f}>
          <div style={{position: 'absolute', left: 42, top: 38, ...inter(54, 540), color: '#fff'}}>Ana, 9h20</div>
          {/* the tick draws itself, then the light of the day crosses the booking */}
          <svg width={64} height={64} viewBox="0 0 64 64" style={{position: 'absolute', right: 40, top: 33}}><path d="M10 34 L26 50 L54 16" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - IO(clamp((f - BOOK - 26) / 14))} opacity={f > BOOK + 26 ? 1 : 0}/></svg></ShapeMorph> : null}
        {/* the booking is the sign, open */}
        {f >= BACK ? <Hang f={f} from={BACK + 18} amp={-6} string={clamp((f - BACK - 8) / 10)} calm={clamp((f - BACK) / 20)}><ShapeMorph start={BACK} dur={20} from={slot} to={{...SIGN, fill: T.accent}} control={<div style={{position: 'absolute', left: 42, top: 38, ...inter(54, 540), color: '#fff'}}>Ana, 9h20</div>} f={f}><Word color="#fff">ABERTO</Word></ShapeMorph></Hang> : null}
        {f >= BACK + 12 ? <Headline text="A recepção que não fecha." at={BACK + 14} beat={4} y={860} size={112} f={f}/> : null}
        {f >= NAME ? <div style={{position: 'absolute', left: 0, width: F.w, top: 1080, textAlign: 'center', ...inter(62, 560, -0.01, 24), color: T.accent, opacity: clamp((f - NAME) / 8), transform: `translateY(${rise(f, NAME, 30, 0.2)}px)`}}>Recado</div> : null}
        {f >= NAME + 8 ? <div style={{position: 'absolute', left: 0, width: F.w, top: 1168, textAlign: 'center', ...inter(46, 420), color: T.inkSoft, opacity: clamp((f - NAME - 8) / 8)}}>recado.exemplo</div> : null}
      </AbsoluteFill>
    </ThemeProvider>
  );
};
export const RECADO = {id: 'recado', component: Film, durationInFrames: DURATION, fps: FPS, width: 1080, height: 1920};
