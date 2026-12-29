// Curves, keyframes and camera maths. Every value in a film is a pure function of the frame: f -> number.
// Defaults come from references/library/ai-studio-voice/measurements.md.
import type {CSSProperties} from 'react';

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Cubic Bézier (x1, y1, x2, y2), as in CSS. Returns an easing t -> eased t on [0, 1]. */
export function bez(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = (3 * ax * t + 2 * bx) * t + cx;
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-6 || d === 0) break;
      t -= e / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}
export type Ease = (t: number) => number;
export const LIN: Ease = (t) => t;
/** CSS `ease`. */
export const EASE = bez(0.25, 0.1, 0.25, 1);
/** Material "decelerate": the default for things arriving. lib ai-studio-voice: UI moves, camera pushes. */
export const OUT = bez(0, 0, 0.2, 1);
/** Material "standard": things that travel from rest to rest. lib ai-studio-voice: camera moves between framings. */
export const IO = bez(0.4, 0, 0.2, 1);

/** Value by keyframes [frame, value]; `ease` applies to each segment. Holds the end values outside the range. */
export function key(f: number, pts: readonly (readonly [number, number])[], ease: Ease = LIN) {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [f1, v1] = pts[i], [f0, v0] = pts[i - 1];
    if (f <= f1) return lerp(v0, v1, ease((f - f0) / (f1 - f0)));
  }
  return pts[pts.length - 1][1];
}

/** Several values per keyframe [frame, a, b, c, ...] -> [a, b, c, ...] at f. Same rules as `key`. */
export function keys(f: number, pts: readonly (readonly number[])[], ease: Ease = LIN): number[] {
  if (f <= pts[0][0]) return pts[0].slice(1);
  for (let i = 1; i < pts.length; i++) {
    const b = pts[i], a = pts[i - 1];
    if (f <= b[0]) {
      const t = ease((f - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, j) => lerp(v, b[j + 1], t));
    }
  }
  return pts[pts.length - 1].slice(1);
}

/** A table measured per whole frame from f0 (rows of numbers), interpolated between frames and held at the ends. */
export type Table = {f0: number; v: number[][]};
export function at(t: Table, f: number): number[] {
  const x = clamp(f - t.f0, 0, t.v.length - 1);
  const i = Math.floor(x), k = x - i;
  const a = t.v[i], b = t.v[Math.min(i + 1, t.v.length - 1)];
  return a.map((v, j) => lerp(v, b[j], k));
}

/**
 * Exponential settle: 1 at t = 0 falling to 0, per frame rate k. lib ai-studio-voice: words rise with offset 59·e^(−0.113·t) px,
 * so `decay(t)` with the default k = 0.113 is the shape of every arrival in that film (90% settled in ~20 frames).
 */
export const decay = (t: number, k = 0.113) => (t <= 0 ? 1 : Math.exp(-k * t));

/**
 * Offset of a rising element at frame f for an entry starting at `start`: `dist` px below its rest, settling by decay.
 * Before `start` it sits at `dist` (hide it with the mask or opacity). lib ai-studio-voice: dist 59 px at 1080p, k 0.113.
 */
export const rise = (f: number, start: number, dist = 59, k = 0.113) => dist * decay(f - start, k);

/** The whole frame. Anything picked per frame (a letter typed, a digit shown, a face) uses it, so samples agree. */
export const whole = (f: number) => Math.floor(f + 1e-6);

/** Similarity camera: screen = s·world + (tx, ty). Apply to a world container whose top-left is the world origin. */
export const camCss = ([s, tx, ty]: readonly number[]): CSSProperties => ({
  transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`,
});

/** Perspective camera: a 3x3 homography (row by row) from world to screen, as matrix3d. */
export const homCss = (h: readonly number[]): CSSProperties => ({
  transformOrigin: '0 0',
  transform: `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,${h[8]})`,
});

/**
 * The similarity that shows world point (cx, cy) at screen point (sx, sy) with scale s: [s, tx, ty] for `camCss`.
 * Frame a target by naming where it should land, not by guessing translations (the frame's centre: width / 2, height / 2 of useVideoConfig).
 */
export const frameOn = (s: number, cx: number, cy: number, sx: number, sy: number): [number, number, number] => [s, sx - s * cx, sy - s * cy];

/** Seeded pseudo-random in [0, 1): stable across renders (never Math.random in a frame). */
export function rand(seed: number) {
  let t = (seed * 0x6d2b79f5 + 0x9e3779b9) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Smooth noise in [-1, 1] over time (sum of sines with seeded phases): for drift and breathing, never for jitter. */
export function wobble(f: number, seed = 0, period = 90) {
  const p = (i: number) => rand(seed * 7 + i) * Math.PI * 2;
  const w = (2 * Math.PI) / period;
  return (Math.sin(f * w + p(1)) * 0.6 + Math.sin(f * w * 2.3 + p(2)) * 0.3 + Math.sin(f * w * 4.1 + p(3)) * 0.1);
}
