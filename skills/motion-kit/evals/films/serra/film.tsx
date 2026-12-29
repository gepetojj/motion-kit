/* Serra Alta, coffee roasted within 48 h (fictional; a product, no screen). Concept: one circle. It rises as the sun over the farm, is the
   cup seen from above, and ends as the seal on the bag: from the hill to the door. Flat colour, no gradient light, no UI.
   Devices: zoom through a shape (dot-assistant), match cut on the circle, payoff after two close shots (fragments first, whole later). */
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp, IO, key, lerp, rise} from '../kit/core';
import {inter, useFonts} from '../kit/fonts';
import {Headline} from '../kit/headline';
import {Ground, makeTheme, mix, ThemeProvider} from '../kit/theme';
import {BAG, CUP, DIVE, DURATION, FPS, NAME, SHRINK} from './timing';

const SKY = '#f3c892', SUN = '#d9482b', HILL = ['#c98a5b', '#8c4a2f', '#4b2417'], CREAM = '#fbf1df', COFFEE = '#2c130b';
const T = makeTheme({ground: CREAM, ink: '#2c130b', accent: SUN});
const W = 1080, H = 1350;
/** A ridge: a sum of slow sines, closed at the bottom. */
const ridge = (y: number, a: number, k: number, ph: number) => `M-80 ${H + 80} ` + Array.from({length: 64}, (_, i) => { const x = -80 + i * 20; return `L${x} ${(y + a * Math.sin(x / k + ph) + 0.45 * a * Math.sin(x / (k * 0.43) + 2 * ph)).toFixed(1)}`; }).join(' ') + ` L${W + 100} ${H + 80} Z`;

const Hills = ({f}: {f: number}) => {
  const up = (d: number) => 60 * d * (1 - IO(clamp((f + 6) / 80))) + 520 * d * IO(clamp((f - DIVE[0]) / 26));
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {[[850, 46, 210, 0.4], [960, 56, 170, 2.1], [1090, 48, 230, 4]].map(([y, a, k, ph], i) => <path key={i} d={ridge(y, a, k, ph)} fill={HILL[i]} transform={`translate(${(i + 1) * -0.10 * f} ${up((i + 1) / 2.4)})`}/>)}
    {/* rows of coffee on the near hill */}
    {Array.from({length: 6}, (_, r) => Array.from({length: 30}, (_, c) => <circle key={`${r}-${c}`} cx={c * 42 - 40 + (r % 2) * 21 - 0.3 * f} cy={1180 + r * 34 + 10 * Math.sin(c / 3)} r={13} fill="#6d3a24" transform={`translate(0 ${up(3 / 2.4)})`}/>))}
  </svg>;
};

const Film = () => {
  useFonts();
  const f = useCurrentFrame();
  // the circle: sun → (dive) → cup → (pull back) → seal
  const dive = IO(clamp((f - DIVE[0]) / (DIVE[1] - DIVE[0]))), back = IO(clamp((f - SHRINK[0]) / (SHRINK[1] - SHRINK[0])));
  const sunY = lerp(980, 640, IO(clamp((f + 14) / 74))), cx = 540, cy = f < SHRINK[0] ? lerp(sunY, 600, dive) : lerp(600, 760, back);
  const r = f < SHRINK[0] ? 190 * Math.pow(1150 / 190, dive) : 0;
  const cup = f < CUP ? 0 : f < SHRINK[0] ? 400 - 400 * Math.exp(-0.16 * (f - CUP)) : lerp(400, 118, back);
  const swirl = f * 1.6, bag = clamp((f - BAG + 6) / 22), bagY = 900 * (1 - IO(bag));
  const seal = clamp((back - 0.55) / 0.45), drift = 1 + 0.03 * clamp((f - SHRINK[1]) / 130);
  return (
    <ThemeProvider theme={T}>
      <AbsoluteFill><Ground color={f < DIVE[1] ? SKY : f < SHRINK[0] ? SUN : mix(SUN, CREAM, IO(clamp((f - SHRINK[0]) / 20)))}/>
        {f < DIVE[1] ? <>
          <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: SUN}}/>
          {f < DIVE[0] + 28 ? <Hills f={f}/> : null}
          <Headline text={'Colhido a\n1.200 metros.'} at={8} beat={6} y={250} size={132} weight={640} color={COFFEE} f={f} style={{opacity: key(f, [[DIVE[0] - 4, 1], [DIVE[0] + 8, 0]])}}/>
        </> : null}
        <AbsoluteFill style={{transform: `scale(${drift})`, transformOrigin: '540px 760px'}}>
          {/* the bag comes up to meet its seal */}
          {bag > 0 ? <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateY(${bagY}px)`, overflow: 'visible'}}>
            <path d="M300 420 L780 420 L812 500 L812 1130 Q812 1160 782 1160 L298 1160 Q268 1160 268 1130 L268 500 Z" fill={COFFEE}/>
            <path d="M300 420 L780 420 L812 500 L268 500 Z" fill="#46210f"/><path d="M268 500 L330 560 L330 1160 L298 1160 Q268 1160 268 1130 Z" fill="#3a1a0e"/>
            <rect x={470} y={446} width={140} height={14} rx={7} fill="#6d3a24"/></svg> : null}
          {bag > 0 ? <div style={{position: 'absolute', left: 268, width: 544, textAlign: 'center', top: 950 + bagY, ...inter(76, 680, -0.02, 32), color: CREAM}}>Serra Alta</div> : null}
          {cup > 0.5 ? <div style={{position: 'absolute', left: cx - cup, top: cy - cup, width: 2 * cup, height: 2 * cup, borderRadius: '50%', background: mix(CREAM, SUN, seal), boxShadow: seal < 1 ? `0 ${0.08 * cup}px ${0.2 * cup}px rgba(44,19,11,${(0.35 * (1 - seal)).toFixed(3)})` : undefined}}>
            <div style={{position: 'absolute', inset: '9%', borderRadius: '50%', background: COFFEE, opacity: 1 - seal, overflow: 'hidden'}}>
              <svg viewBox="-100 -100 200 200" style={{position: 'absolute', inset: 0, transform: `rotate(${swirl}deg)`}}>
                {[0, 1, 2].map((i) => <path key={i} d={Array.from({length: 70}, (_, j) => { const a = j * 0.11 + (i * 2 * Math.PI) / 3, q = 8 + j * 1.18; return `${j ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; }).join('')} fill="none" stroke={i ? '#7a4023' : '#c98a5b'} strokeWidth={i ? 5 : 8} strokeLinecap="round" opacity={0.9}/>)}
              </svg></div>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...inter(84, 720, -0.03, 32), color: CREAM, opacity: seal}}>48 h</div>
          </div> : null}
        </AbsoluteFill>
        {f >= CUP + 10 && f < SHRINK[0] + 8 ? <Headline text="Torrado há 48 horas." at={CUP + 14} beat={5} y={1170} size={108} weight={640} color={CREAM} lines={1} f={f} style={{opacity: key(f, [[SHRINK[0] - 4, 1], [SHRINK[0] + 6, 0]]) }}/> : null}
        {f >= SHRINK[1] - 4 ? <Headline text={'Na sua porta\nainda fresco.'} at={SHRINK[1]} beat={5} y={230} size={128} weight={640} f={f}/> : null}
        {f >= NAME ? <div style={{position: 'absolute', left: 0, width: W, textAlign: 'center', top: 1222, ...inter(48, 520), color: SUN, opacity: clamp((f - NAME) / 8), transform: `translateY(${rise(f, NAME, 24, 0.2)}px)`}}>serraalta.exemplo</div> : null}
      </AbsoluteFill>
    </ThemeProvider>
  );
};
export const SERRA = {id: 'serra', component: Film, durationInFrames: DURATION, fps: FPS, width: W, height: H};
