// Someone in a drawn film: a body with eyes, that looks, blinks, ducks, jumps and can turn into another shape. references/drawn.md § Characters says when, and when not.
// There is no default body on purpose. It comes from the brand: a letter or a sign of the logo, the product seen from the front, the thing the company sells. A body from this file's
// examples in two films is the same film twice.
import type {ReactNode} from 'react';
import {useId} from 'react';
import {clamp, lerp} from './core';
import {boxOf, mixP, pathOf} from './drawing';
import type {P} from './drawing';

const tint = (a: string, b: string, u: number) => (u <= 0 ? a : `color-mix(in srgb, ${b} ${(100 * clamp(u)).toFixed(1)}%, ${a})`);
/** Where the face is on the body, in the body's own units: middle of the eyes, half their distance, their size. `round`: white eyes with a pupil, they tell where it looks. `dot`: two points, quieter. */
export type Face = {x?: number; y: number; apart: number; size: number; kind: 'round' | 'dot'; mouth?: number};
export type Pose = {
  /** where it looks, -1 to 1 each way: a look is what makes a crowd react to a thing */ look?: readonly [number, number];
  /** eyes shut, 0 to 1 (kit/play.ts `blink`) */ lid?: number;
  /** wide eyes, 0 to 1 */ wide?: number;
  /** -1 worried, 0 flat, 1 open and glad; leave it out for a face with no mouth */ mouth?: number;
  /** 0 to 1: makes itself small */ duck?: number;
  /** from its feet: below 0 squashed, above 0 stretched (kit/play.ts `jump`) */ stretch?: number;
  /** degrees, from its feet */ lean?: number;
  /** px off the ground: the body rises, its shadow stays and shrinks */ up?: number;
};
/**
 * Inside an <svg>. (x, y) is where its feet are, `r` the px of one unit of `body`. `body`: outline in units of about 1, its lowest point at y = 0, up is negative.
 * `into` + `u`: another outline (same number of points, `align`ed) and how much of it, 0 to 1. `on`: what it wears or holds, drawn in the body's units and following the squash.
 */
export const Character = ({x, y, r, body, into, u = 0, face, faceInto, skin, ink = '#17121f', edge = 0.07, shade = '#000000', dim = 0, night = '#0b0714', pose = {}, on, behind}: {x: number; y: number; r: number; body: P; into?: P; u?: number; face: Face; faceInto?: Face; skin: string; ink?: string; edge?: number; shade?: string; dim?: number; night?: string; pose?: Pose; on?: ReactNode; behind?: ReactNode}) => {
  const {look = [0, 0], lid = 0, wide = 0, mouth, duck = 0, stretch = 0, lean = 0, up = 0} = pose, id = useId().replace(/:/g, ''), p = into && u ? mixP(body, into, u) : body, b = boxOf(p), d = pathOf(p);
  const sy = (1 + stretch) * (1 - 0.34 * duck), sx = (1 - 0.6 * stretch) * (1 + 0.12 * duck), v = faceInto ? clamp(u) : 0, F = {...face, x: lerp(face.x ?? 0, faceInto?.x ?? face.x ?? 0, v), y: lerp(face.y, faceInto?.y ?? face.y, v), apart: lerp(face.apart, faceInto?.apart ?? face.apart, v), size: lerp(face.size, faceInto?.size ?? face.size, v)};
  const fill = tint(skin, night, dim), dark = tint(ink, night, dim * 0.6), white = tint('#ffffff', night, dim * 0.6), s = F.size * (1 + 0.16 * wide), shut = lid > 0.82, far = clamp(up / (r * b.h * 1.5));
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx={(b.x0 + b.w / 2) * r} cy={r * 0.02} rx={r * b.w * 0.46 * (1 - 0.35 * far)} ry={r * b.w * 0.06 * (1 - 0.35 * far)} fill={shade} opacity={0.3 * (1 - 0.6 * far)}/>
    <g transform={`translate(0 ${-up}) rotate(${lean}) scale(${r * sx} ${r * sy})`}>
      {behind}
      <clipPath id={id}><path d={d}/></clipPath>
      <path d={d} fill={edge ? tint(fill, shade, 0.28) : fill}/>
      {edge > 0 && <g clipPath={`url(#${id})`}><path d={d} fill={fill} transform={`translate(0 ${-edge * b.h})`}/></g>}
      <g transform={`translate(${F.x + look[0] * 0.05} ${F.y + look[1] * 0.04})`}>
        {[-1, 1].map((k) => <g key={k} transform={`translate(${k * F.apart} 0)`}>{shut ? <path d={`M${-0.85 * s} ${-0.05 * s}Q0 ${0.45 * s} ${0.85 * s} ${-0.05 * s}`} fill="none" stroke={dark} strokeWidth={0.26 * s} strokeLinecap="round"/>
          : F.kind === 'dot' ? <ellipse cx={look[0] * 0.5 * s} cy={look[1] * 0.45 * s} rx={0.5 * s} ry={0.62 * s * (1 - lid)} fill={dark}/>
          : <><ellipse rx={s} ry={1.14 * s * (1 - lid)} fill={white}/><circle cx={look[0] * 0.42 * s} cy={look[1] * 0.45 * s * (1 - lid)} r={0.5 * s * Math.min(1, 1.5 * (1 - lid)) * (1 - 0.12 * wide)} fill={dark}/><circle cx={look[0] * 0.42 * s - 0.15 * s} cy={look[1] * 0.45 * s * (1 - lid) - 0.19 * s} r={0.14 * s * (1 - lid)} fill="#fff" opacity={1 - dim}/></>}</g>)}
        {mouth !== undefined && <g transform={`translate(0 ${F.mouth ?? 2 * s})`}>{mouth > 0.08 ? <path d={`M${-s * (0.85 + 0.25 * mouth)} 0H${s * (0.85 + 0.25 * mouth)}C${s} ${1.45 * s * mouth} ${-s} ${1.45 * s * mouth} ${-s * (0.85 + 0.25 * mouth)} 0Z`} fill={dark} strokeLinejoin="round"/> : <path d={`M${-0.55 * s} 0Q0 ${mouth * 0.55 * s} ${0.55 * s} 0`} fill="none" stroke={dark} strokeWidth={0.24 * s} strokeLinecap="round"/>}</g>}
      </g>
      {on}
    </g>
  </g>;
};
