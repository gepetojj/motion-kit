// Blur and compositing primitives. Every value is a pure function of the props (the caller passes frame-derived numbers).
// Read effects.md § Blur before tuning: never derive blur from speed; check blur on the encoded video, not only on stills.
import React, {useId} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {useTheme} from './theme';

const fill: CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'};
/** A React id usable inside `url(#…)` (React's ids carry colons). */
export const useSafeId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '');

/**
 * Blur: focus blur of its children by σ (px, standard deviation).
 *
 * Mode `svg` (default): SVG `feGaussianBlur` with `colorInterpolationFilters="sRGB"` and `edgeMode="duplicate"`.
 *   - sRGB: the SVG default linearRGB turns near-black into 0 and crushes blacks // lib ai-studio-voice: findings S5, "Filtro agora em sRGB".
 *   - duplicate edges: a full-frame layer blurred at 40 px keeps its colour at the frame edge instead of pulling in transparent
 *     black (a dark 80 px vignette at every edge of a wash). // invented: checked on the test film's wash, the reference has no edge vignette.
 *   - anisotropic: `sx`/`sy` give a horizontal and vertical σ (a vertical exit blur, depth bands).
 * Mode `css`: CSS `filter: blur(σ)` (Chrome blurs it in sRGB too). Cheaper; edges fade to transparent. Use it for objects that sit
 *   inside the frame (a card, a word), not for full-frame layers.
 * Below 0.05 px it renders the children unwrapped. The filter box is the element box: give the wrapper the size of what it blurs
 * (default: fills its positioned parent).
 *
 * Usage: <Blur sigma={key(f, [[0, 40], [9, 0]])}><Scene/></Blur>
 */
export function Blur({sigma = 0, sx, sy, mode = 'svg', edge = 'duplicate', style, children}: {
  sigma?: number; sx?: number; sy?: number; mode?: 'svg' | 'css'; edge?: 'duplicate' | 'none'; style?: CSSProperties; children: ReactNode;
}) {
  const id = useSafeId('blur');
  const bx = sx ?? sigma, by = sy ?? sigma;
  if (Math.max(bx, by) < 0.05) return <div style={{...fill, ...style}}>{children}</div>;
  if (mode === 'css') return <div style={{...fill, filter: `blur(${Math.max(bx, by).toFixed(2)}px)`, ...style}}>{children}</div>;
  // duplicate edges: the filter region is exactly the element (0..100%), so the edge pixels are what get repeated.
  // none: the region grows by 3σ so the blur is not clipped.
  const pad = edge === 'duplicate' ? '0%' : '-25%', size = edge === 'duplicate' ? '100%' : '150%';
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          <filter id={id} x={pad} y={pad} width={size} height={size} colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} edgeMode={edge === 'duplicate' ? 'duplicate' : 'none'}/>
          </filter>
        </defs>
      </svg>
      <div style={{...fill, filter: `url(#${id})`, ...style}}>{children}</div>
    </>
  );
}

/**
 * MotionBlur: directional shutter blur, a running average of `samples` copies of the children shifted along (dx, dy).
 * Copy i has opacity 1/(i+1) with normal compositing, so the stack is an exact average where the content is opaque (alpha at
 * transparent edges comes out a little above the average). Never opacity 1/N with plus-lighter: every copy rounds in 8 bits, black
 * 1/255 goes to 0 and alpha sums to 250/255. // lib ai-studio-voice: findings S5, cost 0.04–0.08 SSIM even at 3 px.
 * `center` picks the segment: 0.5 centred (−v/2..+v/2), 1 trail behind (−v..0), 0 ahead. Does nothing under 0.5 px.
 * Rare in this style: kinetic type and camera moves come in sharp (measurements § Word and line motion). Ported from the clone's lib.tsx.
 *
 * Usage: <MotionBlur dx={0.25 * vx} dy={0}><Panel/></MotionBlur>
 */
export function MotionBlur({dx, dy, samples = 10, center = 0.5, style, children}: {
  dx: number; dy: number; samples?: number; center?: number; style?: CSSProperties; children: ReactNode;
}) {
  if (Math.hypot(dx, dy) < 0.5) return <div style={{...fill, ...style}}>{children}</div>;
  const n = Math.max(2, Math.round(samples)); // lib ai-studio-voice: 10 samples in the clone (s5.tsx)
  return (
    <div style={{...fill, isolation: 'isolate', ...style}}>
      {Array.from({length: n}, (_, i) => {
        const t = i / (n - 1) - center;
        return <div key={i} style={{...fill, transform: `translate(${(t * dx).toFixed(2)}px, ${(t * dy).toFixed(2)}px)`, opacity: 1 / (i + 1)}}>{children}</div>;
      })}
    </div>
  );
}

/**
 * Additive: an `isolation: isolate` group whose children each composite with `mix-blend-mode: plus-lighter` (light adds, seams
 * between depth bands do not darken). With `onto` (default) the summed group is itself added to what lies below it, so text drawn
 * this way shows the floor light through its letters. // lib ai-studio-voice: "Text over light is additive"; DoF bands summed with plus-lighter.
 * On a light ground there is no room to add light, so the children are simply stacked (multiply glows still tint what is under them).
 * Without the isolation, a mask or filter on a parent stops applying (build.md § Traps).
 *
 * Usage: <Additive><Glow {...GLOW.horizon} intensity={0.8}/><Word/></Additive>
 */
export function Additive({onto = true, style, children}: {onto?: boolean; style?: CSSProperties; children: ReactNode}) {
  const {light} = useTheme();
  if (light) return <>{children}</>;
  return (
    <div style={{...fill, isolation: 'isolate', mixBlendMode: onto ? 'plus-lighter' : undefined, ...style}}>
      {React.Children.map(children, (c, i) => c == null || c === false ? null : (
        <div key={i} style={{...fill, mixBlendMode: 'plus-lighter'}}>{c}</div>
      ))}
    </div>
  );
}
