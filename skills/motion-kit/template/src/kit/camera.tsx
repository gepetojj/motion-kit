// Camera: a per-frame map from a fixed world to the screen (references/camera.md). Draw the scene once in world coordinates
// (the 1920x1080 layout at its resting framing) and move only the camera.
import React from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {camCss, clamp, frameOn, homCss, IO, lerp} from './core';
import type {Ease} from './core';
import {Blur} from './blur';
import {kf} from './light';
import type {Kf} from './light';

/**
 * A camera keyframe [frame, s, x, y]: scale s, and (x, y) the world point shown at the screen centre. An optional fifth element is the
 * easing of the segment that arrives at this key (default In-out). // lib ai-studio-voice: camera moves between rests ease in and out (motion.md § Curves)
 */
export type CamKey = readonly [number, number, number, number] | readonly [number, number, number, number, Ease];

/**
 * The camera [s, x, y] at frame f. Scale is interpolated in log space, so a push has an even perceived rate (linear scale would
 * look fast at the start of a zoom-in and slow at its end). // invented: a zoom is perceived in ratios. Holds the end keys outside the range.
 */
export function camAt(f: number, keys: readonly CamKey[], ease: Ease = IO): [number, number, number] {
  const k0 = keys[0], kn = keys[keys.length - 1];
  if (f <= k0[0]) return [k0[1], k0[2], k0[3]];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (f <= b[0]) {
      const e = (b.length > 4 ? b[4] : ease) as Ease;
      const t = e((f - a[0]) / (b[0] - a[0]));
      return [a[1] * Math.pow(b[1] / a[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
    }
  }
  return [kn[1], kn[2], kn[3]];
}

/** 3x3 product (row by row). */
const mul3 = (A: readonly number[], B: readonly number[]) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]));

/**
 * Camera: a world container. `keys` [frame, s, x, y] put world point (x, y) at the screen centre at scale s, eased per segment.
 * `drift` adds the slow continuous push the reference keeps on almost every shot: scale × (1 → 1 + amount), linear over [from, to]
 * (default the whole sequence) about the screen centre. // lib ai-studio-voice: drift 1.00 → ~1.06 over the shot.
 * `hom` (a 3x3 world-to-world homography, row by row, or a function of the frame) tilts the plane before the camera: screen = S·H·world
 * (a panel in perspective). `blur` (σ px, number or keyframes) defocuses the world at the fastest part of a push
 * // lib ai-studio-voice: push to the target, blur 0 → 10 px and back (S3 620–651); never motion blur on camera moves.
 * World size defaults to the composition size.
 *
 * Usage: <Camera keys={[[0, 1, 960, 540], [25, 3.2, 1210, 600]]} drift><World/></Camera>
 */
export function Camera({keys, ease = IO, drift, hom, blur = 0, f: fIn, style, children}: {
  keys: readonly CamKey[]; ease?: Ease; drift?: boolean | {amount?: number; from?: number; to?: number};
  hom?: readonly number[] | ((f: number) => readonly number[]); blur?: Kf; f?: number; style?: CSSProperties; children: ReactNode;
}) {
  const fr = useCurrentFrame(), f = fIn ?? fr;
  const {width: VW, height: VH, durationInFrames} = useVideoConfig();
  let [s, x, y] = camAt(f, keys, ease);
  if (drift) {
    const d = drift === true ? {} : drift;
    const amount = d.amount ?? 0.06; // lib ai-studio-voice: drift 1.00 → ~1.06 over the shot
    const from = d.from ?? 0, to = d.to ?? durationInFrames;
    s *= 1 + amount * clamp((f - from) / (to - from));
  }
  const S = frameOn(s, x, y, VW / 2, VH / 2);
  let t: CSSProperties;
  if (hom) {
    const H = typeof hom === 'function' ? hom(f) : hom;
    t = homCss(mul3([S[0], 0, S[1], 0, S[0], S[2], 0, 0, 1], H));
  } else t = camCss(S);
  const sigma = kf(blur, f);
  const world = <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, ...t, ...style}}>{children}</div>;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, overflow: 'hidden'}}>
      {sigma > 0.05 ? <Blur sigma={sigma} mode="css">{world}</Blur> : world}
    </div>
  );
}
