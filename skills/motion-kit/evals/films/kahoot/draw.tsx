// The players of the film: one body that becomes one of the four answer shapes. Vector, a pure function of its props.
import type {ReactNode} from 'react';
import {clamp, lerp} from '../kit/core';
import {align, mixP, resample} from '../kit/drawing';
import type {P} from '../kit/drawing';

// colours read from kahoot.com and kahoot.it (join-game-buttons.svg, site css)
export const C = {red: '#e21b3c', blue: '#1368ce', yellow: '#ffa602', green: '#26890c', purple: '#46178f', deep: '#25076b', night: '#1a0550', violet: '#864cbf', bright: '#8a24e0', ink: '#333333', white: '#ffffff'};
export type Kind = 'tri' | 'dia' | 'cir' | 'squ';
export const TINT: Record<Kind, string> = {tri: C.red, dia: C.blue, cir: C.yellow, squ: C.green};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, u: number) => {const p = hex(a), q = hex(b); return `#${p.map((v, i) => Math.round(lerp(v, q[i], clamp(u))).toString(16).padStart(2, '0')).join('')}`;};

/** A polygon with round corners. */
export const rounded = (p: P, r: number, per = 20): [number, number][] => p.flatMap((c, i) => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
  const s = [c[0] + ((a[0] - c[0]) * r) / la, c[1] + ((a[1] - c[1]) * r) / la], e = [c[0] + ((b[0] - c[0]) * r) / lb, c[1] + ((b[1] - c[1]) * r) / lb];
  return Array.from({length: per + 1}, (_, k) => {const t = k / per, u = 1 - t; return [u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]] as [number, number];});
});
/** The kit's pathOf keeps two decimals: at a player's scale (one unit is up to 450 px) that shows as facets. */
const pathOf = (...p: P[]) => p.map((c) => `M${c.map(([x, y]) => `${x.toFixed(4)} ${y.toFixed(4)}`).join('L')}Z`).join('');
const N = 240, ring = (fn: (a: number) => [number, number]) => Array.from({length: 360}, (_, i) => fn((i / 360) * Math.PI * 2));
// unit bodies, standing on y = 1
const BLOB = resample(ring((a) => {const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.8 * 0.9, s > 0 ? Math.abs(s) ** 0.55 : -(Math.abs(s) ** 0.95) * 0.98];}), N);
export const FORM: Record<Kind, [number, number][]> = {
  tri: align(BLOB, resample(rounded([[0, -1.12], [1.22, 1], [-1.22, 1]], 0.34), N)),
  dia: align(BLOB, resample(rounded([[0, -1.3], [1.16, -0.15], [0, 1], [-1.16, -0.15]], 0.26), N)),
  cir: align(BLOB, resample(ring((a) => [Math.cos(a) * 1.02, Math.sin(a) * 1.02 - 0.02]), N)),
  squ: align(BLOB, resample(rounded([[-0.93, -0.86], [0.93, -0.86], [0.93, 1], [-0.93, 1]], 0.24), N)),
};
const FACE_Y: Record<Kind, number> = {tri: 0.34, dia: -0.16, cir: -0.08, squ: -0.04};
export type Extra = 'none' | 'glasses' | 'cap' | 'bun' | 'phones' | 'tuft' | 'bow';

/** One player. (x, y) is where it stands; r its half width; u 0 the shy body, 1 its answer; look -1..1; lid 0 open, 1 shut; duck 0..1; mouth -1 worried, 0 flat, 1 open. */
export const Player = ({x, y, r, kind, u = 0, look = [0, 0], lid = 0, duck = 0, mouth = 0, stretch = 0, rot = 0, body, extra = 'none', dim = 0, phone = 0, tap = 0, wide = 0}: {x: number; y: number; r: number; kind: Kind; u?: number; look?: readonly [number, number]; lid?: number; duck?: number; mouth?: number; stretch?: number; rot?: number; body: string; extra?: Extra; dim?: number; phone?: number; tap?: number; wide?: number}) => {
  const fill = blend(blend(body, TINT[kind], u * 6), C.night, dim), dark = blend(fill, '#140338', 0.34), light = blend(fill, '#ffffff', 0.3);
  const p = pathOf(mixP(BLOB, FORM[kind], u)), fy = lerp(-0.18, FACE_Y[kind], clamp(u)), sy = (1 + stretch) * (1 - 0.34 * duck), sx = (1 - stretch * 0.6) * (1 + 0.12 * duck);
  const key = `${Math.round(x)}-${Math.round(r * 10)}-${kind}`, eye = 0.235 * (1 + 0.16 * wide), white = blend('#ffffff', '#5a35a0', dim * 0.75);
  const Eye = ({s}: {s: number}) => <g transform={`translate(${s * 0.285} 0)`}>
    {lid < 0.82 ? <ellipse rx={eye} ry={eye * 1.16 * (1 - lid)} fill={white}/> : <path d="M-.2-.02Q0 .1 .2-.02" fill="none" stroke={blend('#1b0b3a', C.night, dim)} strokeWidth={0.06} strokeLinecap="round"/>}
    {lid < 0.82 && <><circle cx={look[0] * 0.1} cy={look[1] * 0.11 * (1 - lid)} r={0.118 * (1 - 0.12 * wide)} fill="#1b0b3a"/><circle cx={look[0] * 0.1 - 0.035} cy={look[1] * 0.11 * (1 - lid) - 0.045} r={0.034} fill="#fff" opacity={1 - dim}/></>}
  </g>;
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={r * 0.02} rx={r * 0.95} ry={r * 0.13} fill="#12033c" opacity={0.42}/>
    <g transform={`rotate(${rot}) scale(${r * sx} ${r * sy}) translate(0 -1)`}>
      <clipPath id={`b${key}`}><path d={p}/></clipPath>
      <path d={p} fill={dark}/>
      {/* the thickness below, as on the brand's buttons, and one soft light from above */}
      <g clipPath={`url(#b${key})`}><path d={p} fill={fill} transform="translate(0 -0.13)"/><ellipse cx={-0.3} cy={-1} rx={0.75} ry={0.42} fill={light} opacity={0.28 * (1 - dim)}/></g>
      {extra === 'cap' && <g transform={`translate(0 ${fy - 0.42}) rotate(-7)`}><path d="M-.55 0C-.55-.62.55-.62.55 0Z" fill={blend('#ffffff', C.night, dim)}/><path d="M.1-.06H.98C1 .08.9.1.8.1H.1Z" fill={blend('#e6dcf7', C.night, dim)}/></g>}
      {extra === 'bun' && <g transform={`translate(0 ${lerp(-0.98, kind === 'tri' ? -1.06 : kind === 'dia' ? -1.2 : -0.98, u)})`}><circle cy={-0.2} r={0.27} fill={blend('#2b1250', C.night, dim)}/><rect x={-0.17} y={-0.02} width={0.34} height={0.1} rx={0.05} fill={blend('#ffdd33', C.night, dim)}/></g>}
      {extra === 'tuft' && <path transform={`translate(0 ${lerp(-0.95, kind === 'tri' ? -0.98 : kind === 'dia' ? -1.12 : -0.92, u)})`} d="M-.24 .1C-.3-.2-.1-.34-.02-.5C.02-.3.1-.28.2-.4C.18-.2.26-.06.2 .1Z" fill={blend('#2b1250', C.night, dim)}/>}
      {extra === 'bow' && <g transform={`translate(.42 ${lerp(-0.72, kind === 'tri' ? -0.36 : -0.7, u)}) rotate(24)`} fill={blend('#ffdd33', C.night, dim)}><path d="M0 0L-.3-.17V.17ZM0 0L.3-.17V.17Z" strokeLinejoin="round" strokeWidth={0.06} stroke={blend('#ffdd33', C.night, dim)}/></g>}
      <g transform={`translate(${look[0] * 0.05} ${fy + look[1] * 0.04})`}>
        <Eye s={-1}/><Eye s={1}/>
        {extra === 'glasses' && <g fill="none" stroke={blend('#1b0b3a', C.night, dim)} strokeWidth={0.06}><circle cx={-0.285} r={0.3}/><circle cx={0.285} r={0.3}/></g>}
        <g transform={`translate(0 ${kind === 'tri' ? lerp(0.44, 0.4, u) : 0.44})`}>{mouth > 0.08 ? <><path d={`M${-0.2 - 0.06 * mouth} 0H${0.2 + 0.06 * mouth}C${0.24} ${0.34 * mouth} ${-0.24} ${0.34 * mouth} ${-0.2 - 0.06 * mouth} 0Z`} fill="#1b0b3a" strokeLinejoin="round"/><ellipse cy={0.2 * mouth} rx={0.11} ry={0.05 * mouth} fill="#ff6d86"/></> : <path d={`M-.13 0Q0 ${mouth * 0.13} .13 0`} fill="none" stroke="#1b0b3a" strokeWidth={0.055} strokeLinecap="round" opacity={0.85}/>}</g>
      </g>
      {extra === 'phones' && <g fill="none" stroke={blend('#ffffff', C.night, dim)} strokeWidth={0.11}><path d={`M-.86 ${fy + 0.02}C-.95-1.35.95-1.35.86 ${fy + 0.02}`}/><rect x={-1.02} y={fy - 0.12} width={0.2} height={0.36} rx={0.1} fill={blend('#ffffff', C.night, dim)} stroke="none"/><rect x={0.82} y={fy - 0.12} width={0.2} height={0.36} rx={0.1} fill={blend('#ffffff', C.night, dim)} stroke="none"/></g>}
    </g>
    {phone > 0.02 && <g transform={`translate(0 ${-r * 0.2 + r * 0.9 * (1 - phone)}) rotate(-5) scale(${r * 0.86 * (1 - 0.1 * tap)})`} opacity={clamp(phone * 3)}><Phone hot={tap > 0 ? kind : undefined} tap={tap}/>
      <circle cx={-0.4} cy={0.18} r={0.15} fill={light}/><circle cx={0.4} cy={0.18} r={0.15} fill={light}/></g>}
  </g>;
};

const GLYPH: Record<Kind, string> = {tri: 'M0-.62L.72.56H-.72Z', dia: 'M0-.78L.78 0 0 .78-.78 0Z', cir: 'M-.64 0A.64.64 0 1 0 .64 0A.64.64 0 1 0-.64 0Z', squ: 'M-.58-.58H.58V.58H-.58Z'};
/** The white sign of an answer, as on the brand's buttons. */
export const Glyph = ({kind, s, fill = '#fff'}: {kind: Kind; s: number; fill?: string}) => <path d={GLYPH[kind]} transform={`scale(${s})`} fill={fill} stroke={fill} strokeWidth={0.1} strokeLinejoin="round"/>;
export const ORDER: Kind[] = ['tri', 'dia', 'cir', 'squ'];
/** The phone of a player: only the four buttons, as in the real game. Unit: a player's half width. */
const Phone = ({hot, tap}: {hot?: Kind; tap: number}) => <g><rect x={-0.42} y={-0.56} width={0.84} height={1.12} rx={0.1} fill="#14062e"/><rect x={-0.37} y={-0.49} width={0.74} height={0.98} rx={0.05} fill="#f2f2f2"/>
  {ORDER.map((k, i) => <g key={k} transform={`translate(${-0.18 + 0.36 * (i % 2)} ${-0.24 + 0.48 * Math.floor(i / 2)})`}><rect x={-0.165} y={-0.225} width={0.33} height={0.45} rx={0.03} fill={hot && hot !== k ? blend(TINT[k], '#14062e', 0.6 * tap) : TINT[k]}/><Glyph kind={k} s={0.11}/></g>)}</g>;

export const poly = (p: P) => pathOf(p);
export const Layer = ({children, blendMode}: {children: ReactNode; blendMode?: 'multiply' | 'screen'}) => <svg style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible', mixBlendMode: blendMode}}>{children}</svg>;
