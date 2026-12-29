import {AbsoluteFill, getInputProps, useCurrentFrame} from 'remotion';
import {clamp, decay} from '../kit/core';
import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS, SAY} from './timing';

const Film = () => {
  const f = useCurrentFrame(), quiet = (getInputProps() as {wordless?: boolean}).wordless;
  return <AbsoluteFill style={{background: '#08080d'}}><Lens build={build} glow={0.55} vignette={0.45}/>
    {!quiet && SAY.map(({at, to, text}) => f >= at && f < to && <div key={text} style={{position: 'absolute', left: 90, bottom: 92, fontFamily: 'Clash', fontWeight: 600, fontSize: 70, lineHeight: 1.08, letterSpacing: '-0.01em', color: '#fff', opacity: clamp((to - f) / 5), WebkitFontSmoothing: 'antialiased'}}>
      {text.split('\n').map((l, j) => <div key={j}>{l.split(' ').map((w, n) => {const i = n + 2 * j; const k = decay(f - at - 2.5 * i, 0.2); return <span key={n} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp(1.15 - k), transform: `translateY(${k * 46}px)`, color: k > 0.12 ? '#b9b2ff' : '#fff'}}>{w} </span>;})}</div>)}</div>)}
  </AbsoluteFill>;
};
export const PIX = {id: 'pix', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
