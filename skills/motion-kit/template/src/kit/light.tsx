// Light: off-frame glows, smooth colour fields, the wash and flash transitions, the light sweep and the glow ring.
// Read references/light-color.md and effects.md § Light effects first. Light is a soft field with no visible shape, texture or
// smoke; it rises at a turn (~10–20 frames) and recedes (~30–60), and its colour is a function of its intensity (a chapter colour
// that saturates, then goes to a tinted white). Every value is a pure function of the frame.
import React, {useLayoutEffect, useRef} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, IO, key, lerp, LIN} from './core';
import type {Ease} from './core';
import {Blur, useSafeId} from './blur';
import {useTheme} from './theme';

/* ------------------------------------------------------------------ values by keyframes and colours */

/** A number, or keyframes [frame, value] (linear between them; pass an eased number if you need a curve). */
export type Kf = number | readonly (readonly [number, number])[];
export type RGB = readonly [number, number, number];
/** A colour ('#rrggbb', '#rgb', 'rgb(r,g,b)' or [r,g,b]), or keyframes [frame, colour] blended in linear light. */
export type KfColor = string | RGB | readonly (readonly [number, string | RGB])[];

export const kf = (v: Kf, f: number, ease: Ease = LIN) => (typeof v === 'number' ? v : key(f, v, ease));

export function rgbOf(c: string | RGB): RGB {
  if (typeof c !== 'string') return c;
  const s = c.trim();
  if (s[0] === '#') {
    const h = s.length === 4 ? s.slice(1).split('').map((x) => x + x).join('') : s.slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const m = s.match(/[\d.]+/g);
  if (!m || m.length < 3) throw new Error(`light: cannot read colour ${c}`);
  return [+m[0], +m[1], +m[2]];
}
const toLin = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const toSrgb = (l: number) => 255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.max(0, l) ** (1 / 2.4) - 0.055);
/** Mix two colours in linear light (a mix of two lights; sRGB mixing makes red + green a muddy olive). */
export const mixLight = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => toSrgb(lerp(toLin(a[i]), toLin(b[i]), t))) as unknown as RGB;
export function kfColor(v: KfColor, f: number): RGB {
  if (typeof v === 'string' || typeof v[0] === 'number') return rgbOf(v as string | RGB);
  const pts = v as readonly (readonly [number, string | RGB])[];
  if (f <= pts[0][0]) return rgbOf(pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) return mixLight(rgbOf(pts[i - 1][1]), rgbOf(pts[i][1]), (f - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  }
  return rgbOf(pts[pts.length - 1][1]);
}
export const css = (c: RGB, a = 1) => `rgba(${c.map((x) => Math.round(clamp(x, 0, 255))).join(',')},${a})`;

/* ------------------------------------------------------------------ ramps: colour as a function of intensity */

/**
 * Intensity → colour: rows [I, r, g, b], I increasing. Interpolated with a monotone cubic (no Mach bands at the stops).
 * I is the light's mean brightness (r + g + b) / 765, so intensities read the same in every ramp: 0.5 is a saturated mid tone,
 * 0.85–0.95 a tinted white. With that unit the reference's lights fit exp(−d^p) closely (frame 30: p 2.2, RMS error 0.009).
 */
export type Ramp = readonly (readonly [number, number, number, number])[];

/** Green chapter light: the path from black through saturated green and mint to cream, read down the left edge of the flash.
 * // lib ai-studio-voice: frame 309, column x 96–104, rows every 60 px (I = mean brightness); dark tail from 306 and 142 */
export const RAMP_GREEN: Ramp = [
  [0, 0, 0, 0], [0.02, 2, 9, 4], [0.038, 1, 20, 8], [0.077, 3, 40, 16], [0.112, 5, 57, 24], [0.14, 6, 72, 29], [0.18, 8, 94, 36],
  [0.231, 10, 121, 46], [0.293, 12, 155, 57], [0.362, 18, 188, 71], [0.429, 30, 212, 86], [0.497, 47, 231, 102], [0.57, 71, 244, 121],
  [0.638, 97, 252, 139], [0.703, 126, 255, 157], [0.761, 153, 255, 174], [0.816, 180, 255, 189], [0.858, 201, 254, 201],
  [0.897, 220, 253, 213], [0.925, 234, 253, 221], [0.945, 243, 253, 227], [0.956, 249, 253, 229],
];
/** Blue chapter light: the hook's horizon glow from black through saturated blue to a pale blue white.
 * // lib ai-studio-voice: frame 30, column x 96–104 (clear of the orb), rows every 60 px; the last stop extends the path toward white (invented) */
export const RAMP_BLUE: Ramp = [
  [0, 0, 0, 0], [0.016, 1, 3, 8], [0.034, 2, 7, 17], [0.059, 2, 13, 30], [0.089, 3, 20, 45], [0.133, 5, 29, 68], [0.192, 7, 43, 97],
  [0.28, 15, 63, 136], [0.387, 27, 88, 181], [0.494, 45, 115, 218], [0.6, 72, 142, 245], [0.69, 111, 167, 250], [0.765, 146, 189, 250],
  [0.82, 172, 204, 251], [0.859, 189, 215, 253], [0.95, 226, 236, 254],
];
const meanI = (c: RGB) => (c[0] + c[1] + c[2]) / 765;
/**
 * A ramp for any chapter colour `c` (its saturated mid tone), shaped like the measured ones: c scaled toward black below it (hue kept),
 * then mixed in linear light toward a white tinted by c (0.8 then 0.95 of the way). // lib ai-studio-voice: frame 30 top (189,215,253)
 * ≈ mix(c, white, 0.8); frame 309 bottom (249,253,229) ≈ mix(green, white, 0.95)
 */
export function rampFrom(color: string | RGB): Ramp {
  const c = rgbOf(color), white: RGB = [255, 255, 255];
  const rows: RGB[] = [0.04, 0.1, 0.2, 0.35, 0.55, 0.78].map((k) => c.map((v) => v * k) as unknown as RGB);
  rows.push(c, mixLight(c, white, 0.3), mixLight(c, white, 0.55), mixLight(c, white, 0.8), mixLight(c, white, 0.95));
  return [[0, 0, 0, 0], ...rows.map((r) => [meanI(r), ...r] as const)] as unknown as Ramp;
}

/** The most colourful stop of a ramp: its chapter colour. */
const saturated = (r: Ramp): RGB => { const s = [...r].sort((a, b) => (Math.max(b[1], b[2], b[3]) - Math.min(b[1], b[2], b[3])) - (Math.max(a[1], a[2], a[3]) - Math.min(a[1], a[2], a[3])))[0]; return [s[1], s[2], s[3]]; };

const LUT_N = 1024;
const lutCache = new WeakMap<Ramp, {max: number; lut: Float32Array}>();
/** Monotone cubic (Fritsch–Carlson) through the stops of each channel, tabulated. */
function rampLut(r: Ramp) {
  let hit = lutCache.get(r);
  if (hit) return hit;
  const n = r.length, xs = r.map((s) => s[0]), max = xs[n - 1];
  const lut = new Float32Array(LUT_N * 3);
  for (let ch = 0; ch < 3; ch++) {
    const ys = r.map((s) => s[ch + 1]);
    const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
    const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
    }
    let seg = 0;
    for (let k = 0; k < LUT_N; k++) {
      const x = (k / (LUT_N - 1)) * max;
      while (seg < n - 2 && x > xs[seg + 1]) seg++;
      const h = xs[seg + 1] - xs[seg], t = (x - xs[seg]) / h, t2 = t * t, t3 = t2 * t;
      lut[k * 3 + ch] = (2 * t3 - 3 * t2 + 1) * ys[seg] + (t3 - 2 * t2 + t) * h * m[seg] + (-2 * t3 + 3 * t2) * ys[seg + 1] + (t3 - t2) * h * m[seg + 1];
    }
  }
  hit = {max, lut};
  lutCache.set(r, hit);
  return hit;
}
/** The colour of a ramp at intensity I (held at the last stop above it). */
export function rampAt(r: Ramp, I: number): RGB {
  const {max, lut} = rampLut(r);
  const k = Math.round(clamp(I / max) * (LUT_N - 1)) * 3;
  return [lut[k], lut[k + 1], lut[k + 2]];
}

/* ------------------------------------------------------------------ timing */

/**
 * Light as an event: 0 before `start`, rises to `peak` over `rise` frames (In-out: an Out rise pops on its first frame, a
 * measured 12.9 jump on the test film), holds `hold`, recedes over `fall` frames (In-out).
 * Defaults // lib ai-studio-voice: light rises over ~10–20 frames at a turn and recedes over 30–60 (measurements § Ground and light).
 * Usage: <Glow {...GLOW.horizon} intensity={pulse(f, 4)} color="#1a6fe0"/>
 */
export function pulse(f: number, start: number, rise = 15, fall = 45, hold = 0, peak = 1) {
  if (f <= start) return 0;
  if (f < start + rise) return peak * IO((f - start) / rise);
  if (f <= start + rise + hold) return peak;
  return peak * (1 - IO(clamp((f - start - rise - hold) / fall)));
}

/* ------------------------------------------------------------------ the light canvas */

type Shader = (x: number, y: number, out: Float32Array) => void;
// Integer hash → [−0.5, 0.5): a fixed noise per pixel (the same every frame, so it never flickers).
const noise = (x: number, y: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - 0.5;
};

/**
 * Draws a smooth field: `shade` is evaluated at a low resolution (one sample per `res` px). Without dither the small canvas is scaled
 * up by the browser (bilinear, smooth by construction, like the clone's 480x270 mesh). With dither the samples are upsampled in
 * float to full resolution here and dithered before rounding, so a very gentle gradient on near-black shows no 1/255 contour lines.
 * It always draws (a canvas that throws fails the render silently).
 */
function LightCanvas({shade, res = 4, dither = 0, deps, style}: {shade: Shader; res?: number; dither?: number; deps: string; style?: CSSProperties}) {
  const {width: VW, height: VH} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const full = dither > 0;
  const lw = Math.ceil(VW / res), lh = Math.ceil(VH / res);
  const cw = full ? VW : lw, ch = full ? VH : lh;
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) throw new Error('LightCanvas: no 2d context');
    const buf = new Float32Array(lw * lh * 3), px = new Float32Array(3);
    for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
      shade((i + 0.5) * res, (j + 0.5) * res, px);
      const o = (j * lw + i) * 3;
      buf[o] = px[0]; buf[o + 1] = px[1]; buf[o + 2] = px[2];
    }
    const img = ctx.createImageData(cw, ch), d = img.data;
    if (!full) {
      for (let k = 0, n = lw * lh; k < n; k++) { d[k * 4] = buf[k * 3]; d[k * 4 + 1] = buf[k * 3 + 1]; d[k * 4 + 2] = buf[k * 3 + 2]; d[k * 4 + 3] = 255; }
    } else {
      const xi = new Int32Array(VW), xt = new Float32Array(VW);
      for (let x = 0; x < VW; x++) { const u = clamp((x + 0.5) / res - 0.5, 0, lw - 1); xi[x] = Math.min(lw - 2, Math.floor(u)); xt[x] = u - xi[x]; }
      for (let y = 0; y < VH; y++) {
        const v = clamp((y + 0.5) / res - 0.5, 0, lh - 1), j = Math.min(lh - 2, Math.floor(v)), ty = v - j;
        const r0 = j * lw * 3, r1 = (j + 1) * lw * 3;
        for (let x = 0; x < VW; x++) {
          const a = r0 + xi[x] * 3, b = r1 + xi[x] * 3, tx = xt[x], o = (y * VW + x) * 4, n = dither * noise(x, y);
          for (let c = 0; c < 3; c++) {
            const top = buf[a + c] + (buf[a + 3 + c] - buf[a + c]) * tx, bot = buf[b + c] + (buf[b + 3 + c] - buf[b + c]) * tx;
            d[o + c] = top + (bot - top) * ty + n;
          }
          d[o + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [deps, cw, ch, lw, lh, res, full, dither, VW, VH]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={cw} height={ch} style={{position: 'absolute', left: 0, top: 0, width: VW, height: VH, ...style}}/>;
}

/* ------------------------------------------------------------------ Glow */

/** `of`: the frame size the numbers were read in; they stretch to the composition's (px of the composition when absent). */
export type GlowShape = {x: Kf; y: Kf; rx: Kf; ry: Kf; p?: number; rot?: number; of?: readonly [number, number]};
const HD = [1920, 1080] as const;
/**
 * Where the reference's off-frame lights sit (centre, radii, falloff exponent), in frame pixels.
 * - horizon: under the bottom edge (the hook). // lib ai-studio-voice: frame 30, column x 96–104 fitted with RAMP_BLUE's intensity
 *   (least squares over cy, ry, p): centre y 1100, ry 450, p 2.2, intensity 0.87, RMS 0.009; rx 3600 because x 100 and x 500 read the same.
 * - right: beyond the right edge (the options, S4). // lib ai-studio-voice: findings S4, exp(−d^2.96), centre (2119, 539.7), radii 312 x 389
 * - top: from above the top-left (S1 frame 75). // invented from frame 75 by eye: a wide band along the top edge, brightest left of centre
 */
export const GLOW = {
  horizon: {x: 960, y: 1100, rx: 3600, ry: 450, p: 2.2, of: HD},
  right: {x: 2119, y: 539.7, rx: 312, ry: 389, p: 2.96, of: HD},
  top: {x: 640, y: -260, rx: 1400, ry: 470, p: 2.6, of: HD},
} satisfies Record<string, GlowShape>;

/**
 * Glow: an off-frame elliptical light. Intensity I = intensity · exp(−d^p), d the elliptical distance from (x, y) with radii (rx, ry)
 * (rotated by `rot` degrees); the colour is `ramp(I)` (colour as a function of intensity: the chapter colour saturates, then goes white).
 * `color` builds the ramp with `rampFrom`; or pass a `ramp` (RAMP_BLUE, RAMP_GREEN). Intensity is the mean brightness the light adds
 * at its centre ((r + g + b) / 765): 0.87 is the hook's horizon at its peak (frame 30), 0.4–0.6 a saturated light, ≥ 0.9 a tinted white. Added to what is below (`plus-lighter`); `blend="lighten"` takes the brighter of the two per channel (a light that replaces the
 * scene's own light of the same colour instead of summing to a cyan or white clip); `"normal"` covers it.
 * Defaults: p 2.6 // lib ai-studio-voice: falloff exp(−d^p), p ≈ 2–3 (S4 fitted 2.96); res 4 // lib ai-studio-voice: the clone's mesh drew 480x270;
 * dither 0 // lib ai-studio-voice: smooth near-black backgrounds need none (dither cost 0.016 SSIM); raise it to 1 if a faint glow shows contour steps.
 *
 * On a light theme the glow is a tint: the ground is multiplied toward the colour (`color`, or the ramp's saturated tone), so white paper
 * warms or cools instead of clipping; `blend="normal"` covers with that tint over the ground. // invented: light grounds
 *
 * Usage: <Glow {...GLOW.horizon} intensity={pulse(f, 4, 15, 45)} ramp={RAMP_BLUE}/>
 */
export function Glow({x, y, rx, ry, p = 2.6, rot = 0, of, intensity, color, ramp, f: fIn, res = 4, dither = 0, blend = 'plus-lighter', opacity = 1, style}: GlowShape & {
  intensity: Kf; color?: KfColor; ramp?: Ramp; f?: number; res?: number; dither?: number; blend?: 'plus-lighter' | 'normal' | 'lighten'; opacity?: number; style?: CSSProperties;
}) {
  const fr = useCurrentFrame(), f = fIn ?? fr;
  const {width: VW, height: VH} = useVideoConfig(), theme = useTheme(), sx = of ? VW / of[0] : 1, sy = of ? VH / of[1] : 1;
  const cx = kf(x, f) * sx, cy = kf(y, f) * sy, ax = kf(rx, f) * sx, ay = kf(ry, f) * sy, A = kf(intensity, f);
  const col = color !== undefined ? kfColor(color, f) : null;
  const rp: Ramp = ramp ?? (col ? rampFrom(col) : theme.light ? rampFrom(theme.accent) : RAMP_BLUE);
  const {max, lut} = rampLut(rp);
  const th = (rot * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th), hp = p / 2;
  // light theme: paper toward the ramp's saturated tone (its most colourful stop), in linear light
  const tone = theme.light ? col ?? saturated(rp) : null, paper = theme.light ? (blend === 'normal' ? rgbOf(theme.ground) : [255, 255, 255] as RGB) : null;
  const shade: Shader = (px, py, out) => {
    const dx = px - cx, dy = py - cy, u = (dx * cs + dy * sn) / ax, v = (-dx * sn + dy * cs) / ay;
    const I = A * Math.exp(-Math.pow(u * u + v * v, hp));
    if (tone && paper) { const c = mixLight(paper, tone, Math.min(1, I)); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return; }
    const k = Math.round(Math.min(1, I / max) * (LUT_N - 1)) * 3;
    out[0] = lut[k]; out[1] = lut[k + 1]; out[2] = lut[k + 2];
  };
  if (A <= 0.0005 || opacity <= 0) return null; // below this every channel rounds to 0 (switching off at 0.002 left a 1-level step)
  const deps = [cx, cy, ax, ay, A, p, rot, col?.join(), ramp ? rp.length : 0, tone?.join(), paper?.join()].join('|');
  return <LightCanvas shade={shade} res={res} dither={dither} deps={deps} style={{mixBlendMode: blend === 'normal' ? undefined : theme.light ? 'multiply' : blend, opacity, ...style}}/>;
}

/* ------------------------------------------------------------------ Field */

export type FieldPoint = {x: Kf; y: Kf; r: Kf; color: KfColor; w?: Kf};
/**
 * Field: a smooth full-frame gradient from 3–6 colour points that move. Each point weighs exp(−(d/r)²)·w; the colour is the weighted
 * mean in linear light (mixing lights: red + green gives yellow, not olive) with the background `bg` at a constant weight `eps`,
 * so far from every point the frame goes back to the ground. Smooth by construction (C∞), like the clone's fitted B-spline mesh,
 * drawn at low resolution and scaled up.
 * Defaults: bg the theme's ground // lib ai-studio-voice: ground rgb(1,1,1)–#04050a; eps 0.08 // invented: a point dominates within ~1.5 r;
 * res 4 // lib ai-studio-voice: the clone's mesh drew 480x270; dither 0 on strong gradients, 1 (±0.5/255) on near-black very gentle
 * gradients // lib ai-studio-voice: findings S3 (dither 0 +0.016 SSIM) and S8 (dither 0 left 1/255 contour steps on near-black).
 *
 * Usage: <Field points={[{x: 200, y: 100, r: 700, color: '#3aa0ff'}, {x: 1500, y: 900, r: 800, color: '#f5d20f'}]}/>
 */
export function Field({points, bg, eps = 0.08, f: fIn, res = 4, dither = 0, opacity = 1, blend = 'normal', style}: {
  points: readonly FieldPoint[]; bg?: KfColor; eps?: number; f?: number; res?: number; dither?: number; opacity?: number;
  blend?: 'normal' | 'plus-lighter'; style?: CSSProperties;
}) {
  const fr = useCurrentFrame(), f = fIn ?? fr;
  const P = points.map((q) => ({x: kf(q.x, f), y: kf(q.y, f), r: kf(q.r, f), w: q.w === undefined ? 1 : kf(q.w, f), c: kfColor(q.color, f).map(toLin)}));
  const theme = useTheme(), B = kfColor(bg ?? theme.ground, f).map(toLin);
  const n = P.length;
  const shade: Shader = (px, py, out) => {
    let sw = eps, r = eps * B[0], g = eps * B[1], b = eps * B[2];
    for (let i = 0; i < n; i++) {
      const q = P[i], dx = (px - q.x) / q.r, dy = (py - q.y) / q.r, w = q.w * Math.exp(-(dx * dx + dy * dy));
      sw += w; r += w * q.c[0]; g += w * q.c[1]; b += w * q.c[2];
    }
    out[0] = toSrgb(r / sw); out[1] = toSrgb(g / sw); out[2] = toSrgb(b / sw);
  };
  if (opacity <= 0) return null;
  const deps = P.map((q) => [q.x, q.y, q.r, q.w, ...q.c].join(',')).join('|') + '|' + B.join() + '|' + eps;
  return <LightCanvas shade={shade} res={res} dither={dither} deps={deps} style={{opacity, mixBlendMode: blend === 'normal' ? undefined : 'plus-lighter', ...style}}/>;
}

/* ------------------------------------------------------------------ Wash and Flash (light transitions) */

/** Focus pull after a flash, normalised: σ/40 at (frame − cut)/9. // lib ai-studio-voice: s2.tsx defocus 312–321: 40, 22, 14, 9, 5, 3, 1.6, 0.6, 0 */
const FOCUS: [number, number][] = [[0, 1], [2 / 9, 0.55], [3 / 9, 0.35], [4 / 9, 0.225], [5 / 9, 0.125], [6 / 9, 0.075], [7 / 9, 0.04], [8 / 9, 0.015], [1, 0]];

type TransitionProps = {
  /** The cut: first frame of the incoming scene (the light's peak). */
  at: number;
  out: ReactNode; in: ReactNode; f?: number;
  rise?: number; hold?: number; fall?: number; focus?: number; blur?: number; peak?: number;
  ramp?: Ramp; color?: KfColor; style?: CSSProperties;
};

/**
 * The light's progress u (0 → 1 → 0) and the scene's blur at frame f. Exported so a film can sync other layers to a wash or flash.
 * Out phase: u = (f − t0 + 1) / rise, so the last outgoing frame and the first incoming frame are both at the peak (the switch hides
 * under two frames of full light); the blur grows as u² (slow start, then fast). In phase: u falls linearly over `fall`; the blur
 * follows the measured focus pull stretched over `focus` frames.
 */
export function transitionAt(f: number, {at, rise, hold, fall, focus, blur}: {at: number; rise: number; hold: number; fall: number; focus: number; blur: number}) {
  const t0 = at - hold - rise;
  if (f < t0) return {u: 0, sigma: 0, incoming: false};
  if (f < at - hold) { const u = (f - t0 + 1) / rise; return {u, sigma: blur * u * u, incoming: false}; }
  if (f < at) return {u: 1, sigma: blur, incoming: false};
  const v = f - at;
  return {u: 1 - clamp(v / fall), sigma: blur * key(v / focus, FOCUS), incoming: true};
}

/**
 * The transition light at progress u: a glow under the bottom edge that brightens fast and climbs (centre accelerating up) until it
 * fills the frame. // rx 2000 // invented: a dome, as at 130, rather than a flat horizon line. Fitted to the flash's left column
 * // lib ai-studio-voice: with RAMP_GREEN's intensity: 309 (u 0.75) centre y 1150,
 * ry 830, p 2.6, intensity ~1; 311 (u 1) centre y 750, ry 780, p 2.3, top 0.42, bottom 0.87; 306 (u 0.375) bottom 0.71, top black.
 * The washes at 126–134 and 2348–2355 light from below the same way.
 */
export function transitionLight(u: number, peak: number) {
  return {
    x: 960, y: 1500 - 750 * Math.pow(u, 2.4), rx: 2000, ry: 500 + 300 * Math.min(1, u / 0.6), p: 2.5, of: HD,
    intensity: peak * Math.min(1, 2.2 * u),
  };
}

function LightTransition({at, out, in: inn, f: fIn, rise, hold, fall, focus, blur, peak, ramp, color, style}: Required<Omit<TransitionProps, 'f' | 'ramp' | 'color' | 'style'>> & TransitionProps) {
  const fr = useCurrentFrame(), f = fIn ?? fr;
  const {u, sigma, incoming} = transitionAt(f, {at, rise, hold, fall, focus, blur});
  const scene = incoming ? inn : out;
  const {width: VW} = useVideoConfig(), theme = useTheme();
  const rp = ramp ?? (color !== undefined ? rampFrom(kfColor(color, f)) : theme.light ? rampFrom(theme.accent) : RAMP_GREEN);
  const tone = theme.light && color !== undefined ? kfColor(color, f) : undefined; // on paper the light is the chapter colour itself, not its ramp to white
  const light = transitionLight(u, peak);
  // A normal-composited veil of the same light near the peak hides the switch of scenes under it. // invented: 0 below u 0.7, 0.85 at the peak
  const veil = 0.85 * clamp((u - 0.7) / 0.3) ** 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'hidden', ...style}}>
      {/* the blurred layer is scaled by 1 + 3σ/960 about the centre so its soft rim (where the blur pulls in what is past the frame)
          falls outside the frame. // invented: without it a dark 1–3 px border showed at σ 15–40 (test film 141–145) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: sigma > 0.05 ? `scale(${(1 + (3 * sigma) / (VW / 2)).toFixed(4)})` : undefined}}>
        <Blur sigma={sigma}>{scene}</Blur>
      </div>
      {/* lighten, not plus-lighter: summed with the scene's own green the bottom clipped to cyan white (checked against 130) */}
      {u > 0.002 ? <Glow {...light} ramp={rp} color={tone} f={f} blend="lighten"/> : null}
      {veil > 0.002 ? <Glow {...light} ramp={rp} color={tone} f={f} blend="normal" opacity={theme.light ? Math.min(1, veil / 0.85) : veil}/> : null}
    </div>
  );
}

/**
 * Wash: the chapter transition. The outgoing scene blurs (0 → `blur` px, accelerating) while the chapter's light rises from under
 * the bottom edge to an almost white field over `rise` frames; at `at` the incoming scene takes over at full blur and comes out of
 * it over `focus` frames while the light recedes over `fall`. Wrap both scenes: everything below the wash (scene content and its own
 * ground light) is blurred together; layers that must stay sharp go above it. `at` is the first incoming frame; the light peaks on
 * `at − 1` and `at`.
 * Defaults // lib ai-studio-voice: rise 8 (S1 126 → peak 134, first frame of "We launched" 135; S8 2348 → 2355); fall 10 (the light is
 * back to the scene's own by ~142 and ~2362); focus 18 (S1 read every 3 frames: σ ~40, 25, 18, 12, 5, 3 at 136–151); blur 40 (blur 40 → 0
 * out of a wash); peak 0.97 (311: the brightest band (251,253,227)); ramp RAMP_GREEN (pass `color` or `ramp` for another chapter).
 * On a light theme the wash is a field of the chapter colour (default: the accent) that covers the frame at the cut: list its frames in
 * TRANSITIONS (timing.ts), since a light ground changes by more per frame than black does.
 *
 * Usage: <Wash at={74} out={<SceneA/>} in={<SceneB/>}/>
 */
export function Wash(p: TransitionProps) {
  return <LightTransition rise={8} hold={0} fall={10} focus={18} blur={40} peak={0.97} {...p}/>;
}

/**
 * Flash: a fast wash that cuts at its peak into a hard content change: the light climbs to near-white in `rise` frames, and at `at`
 * the incoming scene starts at blur `blur` px and focuses in `focus` frames on the measured curve while the light falls in `fall`.
 * Defaults // lib ai-studio-voice: rise 8 (303 → 311; near-white over most of the frame 309–311), cut at 312, focus 9 (blur 40 → 0
 * at 312–321, s2.tsx `defocus`), fall 5 (the scene appears under the white 312–317, s2.tsx `appearB`), peak 0.97, hold 0.
 *
 * Usage: <Flash at={141} out={<SceneB/>} in={<SceneC/>}/>
 */
export function Flash(p: TransitionProps) {
  return <LightTransition rise={8} hold={0} fall={5} focus={9} blur={40} peak={0.97} {...p}/>;
}

/* ------------------------------------------------------------------ LightSweep */

/**
 * LightSweep: a soft band of light crossing an object at an angle, clipped to the object's rounded rect (world coordinates: put it
 * inside the same camera as the object, after it). The band's profile across is a logistic bump 4σ(u)(1−σ(u)), u = (s − c)/width,
 * s the position along the direction at `angle`; `profile="edge"` is the logistic step itself (the light floods the object behind a
 * soft front: what the reference does to the panel at 991–995). The centre travels from beyond one corner to beyond the opposite one
 * in `dur` frames, linearly.
 * Defaults // lib ai-studio-voice: angle 126°, width 80 (logistic scale fitted per frame: 122.6–127.4°, 73–83 px), dur 5 (991–995,
 * ~200 px per frame); color white; blend normal (a band over a white card must be normal: plus-lighter on white does nothing).
 * The visible band (half-maximum) is ~3.5 × width wide.
 *
 * Usage: <LightSweep x={760} y={420} w={400} h={240} r={37.5} start={110} color="#b8d4ff" opacity={0.8}/>
 */
export function LightSweep({x, y, w, h, r = 0, start, dur = 5, angle = 126, width = 80, color = '#ffffff', opacity = 1, profile = 'band', blend = 'normal', f: fIn}: {
  x: number; y: number; w: number; h: number; r?: number; start: number; dur?: number; angle?: number; width?: number;
  color?: string; opacity?: number; profile?: 'band' | 'edge'; blend?: 'normal' | 'plus-lighter'; f?: number;
}) {
  const fr = useCurrentFrame(), f = fIn ?? fr;
  const id = useSafeId('sweep');
  const t = (f - start) / dur;
  if (t < 0 || (profile === 'band' && t > 1)) return null;
  const th = (angle * Math.PI) / 180, dx = Math.cos(th), dy = Math.sin(th);
  const proj = [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => a * dx + b * dy);
  const lo = Math.min(...proj) - 4 * width, hi = Math.max(...proj) + 4 * width; // invented: ±4 widths, the band is < 7% at the corners
  const c = lerp(hi, lo, clamp(t)); // the reference's front moves toward decreasing s (bottom-left to top-right at 126°)
  const U = 8, N = 65; // stops every 0.25 u over ±8: the profile is smooth between stops
  const stops = Array.from({length: N}, (_, i) => {
    const u = -U + (2 * U * i) / (N - 1), sg = 1 / (1 + Math.exp(-u));
    return <stop key={i} offset={i / (N - 1)} stopColor={color} stopOpacity={profile === 'band' ? 4 * sg * (1 - sg) : sg}/>;
  });
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden', opacity, mixBlendMode: blend === 'normal' ? undefined : 'plus-lighter'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={dx * (c - U * width)} y1={dy * (c - U * width)} x2={dx * (c + U * width)} y2={dy * (c + U * width)}>{stops}</linearGradient>
        </defs>
        <rect width={w} height={h} fill={`url(#${id})`}/>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ GlowRing */

/** Conic stops placing colours evenly by perimeter length around a w x h box (t = 0 at the top middle, clockwise). */
function conicByPerimeter(cols: readonly RGB[], w: number, h: number) {
  const a = w / 2, b = h / 2, L = 4 * (a + b), n = cols.length;
  const stops = cols.map((c, k) => {
    const s = (k * L) / n;
    const [px, py] = s <= a ? [s, -b] : s <= a + 2 * b ? [a, s - a - b] : s <= 3 * a + 2 * b ? [a - (s - a - 2 * b), b] : s <= 3 * a + 4 * b ? [-a, b - (s - 3 * a - 2 * b)] : [s - L, -b];
    let ang = (Math.atan2(px, -py) * 180) / Math.PI;
    if (ang < 0) ang += 360;
    if (k === 0) ang = 0;
    return `${css(c)} ${ang.toFixed(2)}deg`;
  });
  return `conic-gradient(from 0deg at 50% 50%, ${stops.join(', ')}, ${css(cols[0])} 360deg)`;
}
const ringMask: CSSProperties = {WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', boxSizing: 'border-box'};

/**
 * GlowRing: a ring of colour around a rounded rect (x, y, w, h, r), blurred by `sigma` and added on top (plus-lighter). The ring is
 * centred on the rect's edge plus `offset`. One colour, or `colors` placed around the perimeter (a conic gradient: the neon rim).
 * Stack two for the reference's near and far glow. Width is at least 1.6σ: CSS clips colour at 255, so a thin bright ring blurred
 * wide comes out grey instead of bright. // lib ai-studio-voice: neon morph, "a glow ring must be wider than its blur (width 1.6σ)".
 * Defaults // lib ai-studio-voice: sigma 14 (near ring σ 4–14; far ring σ 20–56); intensity 1; the filter is in a wrapper and the
 * mask inside it (CSS applies filters before masks).
 *
 * Usage: <GlowRing x={760} y={420} w={400} h={120} r={37.5} sigma={14} colors={['#e040fb', '#3e81f8', '#3ddc84']} intensity={0.8}/>
 */
export function GlowRing({x, y, w, h, r = 0, sigma = 14, width, offset = 0, color = '#ffffff', colors, intensity = 1}: {
  x: number; y: number; w: number; h: number; r?: number; sigma?: number; width?: number; offset?: number;
  color?: string; colors?: readonly string[]; intensity?: number;
}) {
  const {light} = useTheme();
  if (intensity <= 0.002) return null;
  const rw = Math.max(width ?? 1.6 * sigma, 1.6 * sigma);
  const e = rw / 2 + offset;
  const box = {position: 'absolute' as const, left: x - e, top: y - e, width: w + 2 * e, height: h + 2 * e, borderRadius: r + e};
  const bg = colors && colors.length > 1 ? conicByPerimeter(colors.map(rgbOf), w + 2 * e, h + 2 * e) : css(rgbOf(colors?.[0] ?? color));
  const pad = 3 * sigma + rw; // the wrapper must hold the whole blur
  return (
    <div style={{position: 'absolute', left: x - e - pad, top: y - e - pad, width: w + 2 * (e + pad), height: h + 2 * (e + pad),
      filter: sigma > 0.05 ? `blur(${sigma.toFixed(2)}px)` : undefined, mixBlendMode: light ? undefined : 'plus-lighter', opacity: Math.min(1, intensity), pointerEvents: 'none'}}>
      <div style={{...box, left: pad, top: pad, padding: rw, background: bg, ...ringMask}}/>
    </div>
  );
}
