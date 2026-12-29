// Matched cut: the outgoing shot speeds up, the cut lands at top speed, the incoming shot carries on the same way and slows down.
// Origin: lib notion-notetaker, measured at 30 scene changes (27 follow it): the step grows ×2.4 per pose before the cut and shrinks ×2.4 per
// pose after it, at 12 poses per second. That is an exponential with k = 12·ln 2.4 = 10.5 per second, whatever the frame rate.

export const MATCH_K = 12 * Math.log(2.4);

/** 0 long before the cut, 1 at the cut. `f`, `cut` in frames. Nothing moves until about 8 frames at 24 fps (0.35 s) before it. */
export const matchOut = (f: number, cut: number, fps: number) => (f >= cut ? 1 : Math.exp((-MATCH_K * (cut - f)) / fps));
/** 1 at the cut (first incoming frame), falling to 0. Settled about 0.35 s later. */
export const matchIn = (f: number, cut: number, fps: number) => (f < cut ? 1 : Math.exp((-MATCH_K * (f - cut)) / fps));

/**
 * Offsets for a move of `v` px (or scale units) across a cut: the outgoing shot travels 0 → v, the incoming one comes from −v·`gain` to rest, so both move
 * towards +v. The last pose before the cut has reached v / 2.4 (for a last step of 40 px, as measured, v is about 165). Keep the direction the same on both sides. `gain` 1–3 in the reference (the new shot may start faster). For the held look pass a held
 * frame: `Math.floor(f / hold) * hold`.
 *
 *   const {x, side} = matchedCut(f, 90, 30, -70);   // slide left across frame 90
 *   side === 'out' ? <A style={{transform: `translateX(${x}px)`}}/> : <B style={{transform: `translateX(${x}px)`}}/>
 *   zoom in: scale = 1 + matchedCut(f, cut, fps, 0.04).x
 */
export function matchedCut(f: number, cut: number, fps: number, v: number, gain = 1.5): {x: number; side: 'out' | 'in'} {
  return f < cut ? {x: v * matchOut(f, cut, fps), side: 'out'} : {x: -v * gain * matchIn(f, cut, fps), side: 'in'};
}
