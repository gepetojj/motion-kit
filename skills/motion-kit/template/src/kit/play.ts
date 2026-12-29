// Playful motion: overshoot, jump, hop, blink. Not the default. The references of the library never bounce (references/motion.md): use these when the brand plays (a game, food, children,
// a mascot) or when a body has to be alive. Interface, prices and captions still arrive with `decay`. Values: film `kahoot` (scored 10), invented there, not measured from a reference.
import {rand} from './core.ts';

/** 0 -> 1 from frame `a`: passes its place once (`over` 1: by about 8%), exactly at rest 32 frames later. `over` 0 only arrives. */
export const pop = (f: number, a: number, over = 1) => (f <= a ? 0 : 1 - Math.exp(-0.26 * (f - a)) * Math.cos(0.38 * over * (f - a)) * Math.min(1, Math.max(0, (32 - f + a) / 12)));

/** A jump of `h` px that leaves the ground at `a` and is `d` frames in the air: it gathers before, stretches on the way, lands heavy. Give `stretch` to the body, from its feet. */
export function jump(f: number, a: number, h: number, d = 13): {up: number; stretch: number} {
  const u = (f - a) / d;
  if (u <= -0.4 || u >= 1.8) return {up: 0, stretch: 0};
  if (u < 0) return {up: 0, stretch: -0.2 * Math.sin((Math.PI * (u + 0.4)) / 0.4)};
  if (u <= 1) return {up: h * 4 * u * (1 - u), stretch: 0.16 * Math.sin(Math.PI * Math.min(1, 4 * u, 4 * (1 - u)) / 2) * Math.abs(1 - 2 * u)};
  return {up: 0, stretch: -0.2 * Math.sin((Math.PI * (u - 1)) / 0.8) * Math.exp(-2.2 * (u - 1))};
}

/** Hopping in time: 0 on each beat (`every` frames), 1 half-way. A crowd shifted by whole or half beats keeps the pulse without moving as one. */
export const hop = (f: number, every = 15) => Math.abs(Math.sin((Math.PI * f) / every));

/** How shut the eyes are, 0 to 1: a blink of 6 frames every 2 to 5 seconds, at its own times for each `seed`. */
export function blink(f: number, seed = 0) {
  const slot = 105, k = Math.floor(f / slot), at = k * slot + 8 + rand(seed * 131 + k * 7 + 3) * (slot - 16);
  return Math.max(0, 1 - Math.abs(f - at) / 3);
}
