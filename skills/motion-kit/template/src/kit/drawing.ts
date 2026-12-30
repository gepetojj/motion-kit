// The maths of a drawn film (kit/drawn.tsx, kit/hand.tsx): the camera's road, lines drawn on by a hand, shapes that open into shapes. No browser needed.
import {clamp, IO, lerp, rand} from './core.ts';
import type {Ease} from './core.ts';

export type P = readonly (readonly [number, number])[];

/**
 * The camera of a drawing by keyframes [frame, zoom, x, y]: zoom is px of picture for each px of the drawing, (x, y) the drawing's point at the centre. -> [zoom, x, y] at f.
 * The zoom runs on its logarithm and the centre follows 1/zoom, so a move closes on its target in a straight line. With `keys` on the same rows the two run apart, and in a zoom
 * of over 2 times the subject leaves the frame half-way and the picture crosses empty paper.
 */
export function travel(f: number, pts: readonly (readonly [number, number, number, number])[], ease: Ease = IO): [number, number, number] {
  const n = pts.findIndex((p) => f <= p[0]), i = n < 0 ? pts.length - 1 : n, b = pts[i];
  if (i === 0 || n < 0) return [b[1], b[2], b[3]];
  const a = pts[i - 1], u = ease((f - a[0]) / (b[0] - a[0])), z = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), u));
  const q = Math.abs(Math.log(b[1] / a[1])) < 1e-3 ? u : (1 / a[1] - 1 / z) / (1 / a[1] - 1 / b[1]);
  return [z, lerp(a[2], b[2], q), lerp(a[3], b[3], q)];
}

/** One smooth flight through every row of [frame, zoom, x, y], for `tour`: slows where two rows are alike, never overshoots a row. */
export function flight(f: number, pts: readonly (readonly [number, number, number, number])[]): [number, number, number] {
  const n = pts.length; if (n < 2 || f <= pts[0][0]) return [pts[0][1], pts[0][2], pts[0][3]]; if (f >= pts[n - 1][0]) return [pts[n - 1][1], pts[n - 1][2], pts[n - 1][3]];
  const v = (i: number, k: number) => (k === 1 ? Math.log(pts[i][1]) : pts[i][k]); let i = 0; while (pts[i + 1][0] <= f) i++;
  const slope = (j: number, k: number) => {if (j <= 0 || j >= n - 1) return 0; const a = (v(j, k) - v(j - 1, k)) / (pts[j][0] - pts[j - 1][0]), b = (v(j + 1, k) - v(j, k)) / (pts[j + 1][0] - pts[j][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b);};
  const d = pts[i + 1][0] - pts[i][0], t = (f - pts[i][0]) / d, at = (k: number) => (2 * t ** 3 - 3 * t * t + 1) * v(i, k) + (t ** 3 - 2 * t * t + t) * d * slope(i, k) + (3 * t * t - 2 * t ** 3) * v(i + 1, k) + (t ** 3 - t * t) * d * slope(i + 1, k);
  return [Math.exp(at(1)), at(2), at(3)];
}

const steps = (p: P) => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
export const lengthOf = (p: P) => steps(p).reduce((s, d) => s + d, 0);
/** The part of an open line between the shares `from` and `to` of its length (0 to 1). */
export function along(p: P, from: number, to: number): [number, number][] {
  const d = steps(p), total = d.reduce((s, v) => s + v, 0), a = clamp(from) * total, b = clamp(to) * total, out: [number, number][] = [];
  if (b <= a) return out;
  let s = 0;
  const point = (i: number, at: number): [number, number] => {const t = d[i] ? (at - s) / d[i] : 0; return [lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t)];};
  for (let i = 0; i < d.length; i++) {
    if (s + d[i] >= a && s <= b && d[i]) {if (!out.length) out.push(point(i, Math.max(a, s))); out.push(point(i, Math.min(b, s + d[i])));}
    s += d[i];
  }
  return out.filter((q, i) => !i || Math.hypot(q[0] - out[i - 1][0], q[1] - out[i - 1][1]) > 1e-9);
}

/**
 * The fibres of a marker's tip over a stroke `len` long and `width` wide, drawn to u: for each, its place across (-1 to 1), its tone (0 to 1, darker) and the runs [from, to] where it leaves ink.
 * Both ends are round; the ink breaks up over the last third. Only the tip changes with u: what is down stays down.
 */
export function bristles(len: number, width: number, u: number, seed = 0, dry = 1): {o: number; tone: number; runs: [number, number][]}[] {
  const n = Math.max(9, Math.min(41, Math.round(width / 2.5))), tip = len * clamp(u), R = Math.min(width / 2, len / 2);
  return Array.from({length: n}, (_, i) => {
    const o = (2 * i) / (n - 1) - 1, r = (k: number) => rand(seed * 977 + i * 31 + k), end = 0.55 * R * (1 - Math.sqrt(1 - Math.min(1, Math.abs(o)) ** 3)), a = end + 0.08 * R * r(1), z = tip - end - (u >= 1 ? 0.14 * R * r(2) : 0), runs: [number, number][] = [];
    // where this fibre lifts off the paper, decided for the whole stroke, not for the part drawn so far
    let s = a, k = 10; const thirst = dry * (0.35 + 0.9 * r(3));
    for (let at = len * (0.64 + 0.2 * r(4)); at < len && thirst > 0.5; k += 2) {
      const share = clamp((at / len - 0.6) / 0.4), gap = len * 0.09 * thirst * share * (0.4 + r(k)), g0 = Math.min(at, z); if (g0 > s) runs.push([s, g0]); s = at + gap; at = s + len * 0.1 * (1.15 - share) * (0.4 + r(k + 1));
    }
    if (z > s) runs.push([s, z]);
    return {o, tone: clamp(0.3 + 0.45 * r(5) + 0.4 * Math.abs(o) ** 6), runs};
  });
}

/** An outline cut by a line: `a` is the direction (radians) and `d` how far from the origin; what lies beyond goes. With `piece`, only what the cut took. Convex shapes: a coin, a card, a slice. */
export const cutBy = (p: P, a: number, d: number, piece = false): [number, number][] => {
  const c = Math.cos(a), s = Math.sin(a), k = piece ? -1 : 1, h = (q: readonly [number, number]) => k * (d - (q[0] * c + q[1] * s)), out: [number, number][] = [];
  p.forEach((q, i) => {const n = p[(i + 1) % p.length], x = h(q), y = h(n); if (x >= 0) out.push([q[0], q[1]]); if (x * y < 0) {const t = x / (x - y); out.push([lerp(q[0], n[0], t), lerp(q[1], n[1], t)]);}});
  return out;
};
/** How far down an outline turned by `rot` goes from its origin: put its centre that high over a floor and it rolls on its real edge, also with a piece missing. Rolling without sliding: rot = distance / radius. */
export const reach = (p: P, rot: number) => Math.max(...p.map(([x, y]) => x * Math.sin(rot) + y * Math.cos(rot)));

const area = (p: P) => p.reduce((s, [x, y], i) => {const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y;}, 0) / 2;
export const boxOf = (p: P) => {const x = p.map((q) => q[0]), y = p.map((q) => q[1]), x0 = Math.min(...x), y0 = Math.min(...y); return {x0, y0, w: Math.max(...x) - x0, h: Math.max(...y) - y0};};
/** A closed outline as n points at equal steps. Both sides of a morph need the same n; 120 to 240 for a letter. */
export const resample = (p: P, n: number): [number, number][] => {const ring = [...p, p[0]], d = steps(ring), total = d.reduce((s, v) => s + v, 0); let i = 0, s = 0; return Array.from({length: n}, (_, k) => {const at = (k / n) * total; while (i < d.length - 1 && s + d[i] < at) s += d[i++]; const t = d[i] ? (at - s) / d[i] : 0; return [lerp(ring[i][0], ring[i + 1][0], t), lerp(ring[i][1], ring[i + 1][1], t)];});};
/** A bar with round ends as n points: from (x, y), the middle of its first end, `len` long, `half` its half width; `rot` 0 points down. */
export const capsule = (x: number, y: number, len: number, half: number, rot: number, n: number): [number, number][] => {
  const s = len - 2 * half, p: [number, number][] = [[half, half], [half, half + s]]; for (let i = 1; i < 24; i++) {const a = (Math.PI * i) / 24; p.push([half * Math.cos(a), half + s + half * Math.sin(a)]);} p.push([-half, half + s], [-half, half]); for (let i = 1; i < 24; i++) {const a = (Math.PI * i) / 24; p.push([-half * Math.cos(a), half - half * Math.sin(a)]);}
  return resample(p, n).map(([a, b]) => [x + a * Math.cos(rot) - b * Math.sin(rot), y + a * Math.sin(rot) + b * Math.cos(rot)]);
};
/** `b` turned (and reversed when it runs the other way) so that each of its points pairs with the nearest of `a`: without it a morph tangles. Same n in both. */
export const align = (a: P, b: P): [number, number][] => {
  const fit = (p: P) => {const q = boxOf(p); return p.map(([x, y]) => [(x - q.x0 - q.w / 2) / (q.h || 1), (y - q.y0 - q.h / 2) / (q.h || 1)]);}, same = area(a) * area(b) < 0 ? [...b].reverse() : [...b], A = fit(a), B = fit(same), n = same.length;
  let best = 0, least = Infinity; for (let s = 0; s < n; s++) {let d = 0; for (let i = 0; i < n; i += 4) {const q = B[(i + s) % n]; d += (A[i][0] - q[0]) ** 2 + (A[i][1] - q[1]) ** 2;} if (d < least) {least = d; best = s;}}
  return same.map((_, i) => [...same[(i + best) % n]] as [number, number]);
};
export const mixP = (a: P, b: P, u: number): [number, number][] => a.map(([x, y], i) => [lerp(x, b[i][0], u), lerp(y, b[i][1], u)]);
/** A polygon with its corners rounded by r (less than half of its shortest side). */
export const rounded = (p: P, r: number, per = 12): [number, number][] => p.flatMap((c, i) => {
  const to = (q: readonly [number, number]) => {const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + ((q[0] - c[0]) * r) / l, c[1] + ((q[1] - c[1]) * r) / l];}, s = to(p[(i + p.length - 1) % p.length]), e = to(p[(i + 1) % p.length]);
  return Array.from({length: per + 1}, (_, k): [number, number] => {const t = k / per, u = 1 - t; return [u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]];});
});
/** How large an outline drawn around (0, 0) must be, set down at (x, y), to cover a w × h picture: its nearest point to the centre has to pass the farthest corner. */
export const coverOf = (p: P, x: number, y: number, w: number, h: number) => {
  const ring = [...p, p[0]], near = Math.min(...ring.slice(1).map((b, i) => {const a = ring[i], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(-(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(a[0] + u * dx, a[1] + u * dy);}));
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / near;
};
/** Outlines as one SVG path, at any scale (a shape in units of 1 gets more decimals than one in px); draw it with fillRule="evenodd" and a hole stays a hole. */
export const pathOf = (...p: P[]) => {const b = boxOf(p.flat()), n = Math.max(2, Math.min(8, 5 - Math.floor(Math.log10(Math.max(b.w, b.h, 1e-3))))); return p.map((c) => `M${c.map(([x, y]) => `${x.toFixed(n)} ${y.toFixed(n)}`).join('L')}Z`).join('');};
