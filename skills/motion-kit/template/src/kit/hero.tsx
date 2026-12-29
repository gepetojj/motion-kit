// Hero objects: the dot orb, the waveform and the neon morph. Each is a pure function of the frame (pass `f`, or it reads
// useCurrentFrame()). Defaults are the measured values of references/library/ai-studio-voice (quoted as `lib ai-studio-voice`).
import {useLayoutEffect, useRef} from 'react';
import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {useTheme} from './theme';
import {clamp, key, lerp, OUT, rand, wobble} from './core';
import {settle} from './ui';

/* ---------- colour helpers ---------- */
type RGB = [number, number, number];
const hex = (c: string): RGB => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (m) { const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const r = /rgba?\(([^)]+)\)/.exec(c);
  if (r) { const p = r[1].split(',').map(Number); return [p[0], p[1], p[2]]; }
  return [255, 255, 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')},${a})`;
const smooth = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };

/* ================================================================================================================================
 * DotOrb
 * ============================================================================================================================== */

/**
 * DotOrb — a sphere of dots with no surface. 44 meridians × 36 rings, axis tilted 41° (north pole back), two opposite caps cut
 * away around an axis pointing toward the viewer and down, so a tilted band remains: its front reads at the top, the back wall
 * (smaller, dimmer, softer dots) below it through the hole, and its sides wrap the silhouette as bright arcs. Orthographic.
 * Geometry solved on ref 2420 (lib ai-studio-voice S8; silhouette x 735–1184, centre y 385, r 224.5): bright front band on the
 * centre column from 0.96 r above the centre to 0.22 r above it, dim back wall from 0.42 r to 0.85 r below, side arcs hugging the limb
 * down to 0.71 r below → mouth cap (facing the viewer and down) 59°, far cap 71°, axis 46° below the view direction, i.e. almost
 * the lattice's own poles (axis 49°), so at rest the cut edges follow the rings. The S4 card orb fit (lib) used 68° / 68° / 48°.
 * Dots grow and brighten toward the viewer, saturating from z ≈ −0.1 (lib ai-studio-voice: half-height radius 2.3 px at the back,
 * ~5 px at the front at r ≈ 226; brightness +105 → +210 over the ground). Colour by screen height, `top` → `bottom` (lib: green on top
 * → yellow below; ref 2420: dot peaks #2fde64 above the centre, yellow-green at the back wall).
 * `talk` 0–1 (drive it with key()): the caps turn, their edge ripples (harmonics 1–4), edge dots grow and push out, and the radius
 * pulses ±3% (lib ai-studio-voice: radius 145–155). At 0 the orb still breathes (a held object must stay alive, motion.md).
 * Front dots stay separate: along the ring direction a front dot's radius never exceeds 0.4 of the projected spacing to the next
 * ring (the clone's one flaw was dots merging into bars near the top); the back wall may fuse into vertical streaks and the limb into
 * arcs, as in the reference. Two canvases (dots merged by per-channel max), added to the ground with plus-lighter: front at `blur` (lib: 1.5 px), back wall at 2×.
 * `top`/`bottom` recolour it for a brand; `dot` scales the dots (the S4 card orb: r 147, grey #d8d8d8, dot 1.35, blur 0, glow 0,
 * cap 68). `glow` adds a faint halo of the top colour.
 * Usage: `<DotOrb x={960} y={420} r={220} talk={key(f, [[30, 0], [40, 1]])}/>`.
 */
export function DotOrb({x, y, r = 220, talk = 0, f: fIn, top = '#2fde64', bottom = '#d8e22c', blur = 1.5, glow = 0.25, seed = 1,
  meridians = 44, rings = 36, tilt = 41, cap = 59, capBack = 71, axis = -46, dot = 1, res = 1, style}: {
  x: number; y: number; r?: number; talk?: number; f?: number; top?: string; bottom?: string; blur?: number; glow?: number; seed?: number;
  meridians?: number; rings?: number; tilt?: number; cap?: number; capBack?: number; axis?: number; dot?: number; res?: number; style?: CSSProperties;
}) {
  const cur = useCurrentFrame(), {light} = useTheme();
  const f = fIn ?? cur;
  const refF = useRef<HTMLCanvasElement>(null), refB = useRef<HTMLCanvasElement>(null);
  const T = clamp(talk);
  // lib ai-studio-voice: radius pulses ±3% while talking (145–155); speech-like pulse from smooth noise (invented: periods 14/9 frames)
  const pulse = 0.6 * wobble(f, seed + 2, 14) + 0.4 * wobble(f, seed + 5, 9);
  const rr = r * (1 + 0.03 * T * pulse + 0.004 * wobble(f, seed + 9, 90)); // invented: ±0.4% breathing when idle
  const S = Math.ceil(r * 2.8 + 24); // canvas side: the orb, its halo and the blur
  const dpr = res * (typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1);
  const params = [f, x, y, rr, T, top, bottom, glow, seed, meridians, rings, tilt, cap, capBack, axis, dot, S, dpr, light].join('|');
  useLayoutEffect(() => {
    const cf = refF.current, cb = refB.current;
    if (!cf || !cb) return;
    const front = cf.getContext('2d'), back = cb.getContext('2d');
    if (!front || !back) throw new Error('DotOrb: no 2d context');
    for (const ctx of [front, back]) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, S, S);
      // dots combine by per-channel max ('lighten'), not by sum: where the limb crowds them, a sum ('lighter') whitened the arcs, while
      // ref 2420 keeps them saturated green-yellow at ~220. The canvas itself is still added to the ground (plus-lighter).
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighten';
    }
    const c0 = S / 2, cTop = hex(top), cBot = hex(bottom);
    if (glow > 0) {
      back.globalCompositeOperation = light ? 'source-over' : 'lighter';
      // invented: a faint halo of the top colour (ref 2420 shows a soft green haze hugging the orb), 12% at full glow
      const g = back.createRadialGradient(c0, c0, rr * 0.3, c0, c0, rr * 1.3);
      g.addColorStop(0, css(cTop, 0.12 * glow));
      g.addColorStop(0.7, css(cTop, 0.05 * glow));
      g.addColorStop(1, css(cTop, 0));
      back.fillStyle = g;
      back.fillRect(0, 0, S, S);
      back.globalCompositeOperation = light ? 'source-over' : 'lighten';
    }
    const D = Math.PI / 180;
    // lattice rotation: tilt about x (lib ai-studio-voice: a = 41°, constant; the lattice does not spin)
    const ca = Math.cos(tilt * D), sa = Math.sin(tilt * D);
    const rot = (v: number[]) => [v[0], ca * v[1] - sa * v[2], sa * v[1] + ca * v[2]];
    // cap axis below the view direction by `axis`; talking turns it (lib ai-studio-voice S4 fit: dlon −7..6°, dlat ±1.5°)
    const dlon = (1.5 + 6 * T) * wobble(f, seed, 60);
    const dlat = axis + (0.6 + 2 * T) * wobble(f, seed + 3, 50);
    const d = [Math.cos(dlat * D) * Math.sin(dlon * D), -Math.sin(dlat * D), Math.cos(dlat * D) * Math.cos(dlon * D)];
    let e1 = [d[1], -d[0], 0]; const n1 = Math.hypot(e1[0], e1[1]) + 1e-9; e1 = e1.map((v) => v / n1);
    const e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
    // cap opening and its rippling edge: lib ai-studio-voice: harmonics 1–4 of ±2–10° in the S4 fit; the mouth changes each frame
    const open = 4 * T * wobble(f, seed + 4, 18); // invented: the mouth opens and closes ±4° with the voice
    const HA = [4, 6, 5, 3.5]; // lib ai-studio-voice: S4 harmonic coefficients, p90 of |c| per order (degrees)
    const HP = [70, 45, 33, 26]; // invented: each harmonic's phase turns once in this many frames (the ripple runs round the edge)
    const harm = HA.map((a, k) => {
      const amp = a * (0.12 + 0.88 * T) * (0.7 + 0.3 * wobble(f, seed * 13 + k, 21)); // invented: a trace of ripple when idle
      const ph = 2 * Math.PI * rand(seed * 10 + k) + (2 * Math.PI * f) / HP[k];
      return [amp * Math.cos(ph), amp * Math.sin(ph)];
    });
    const margin = (q: number[]) => {
      const qd = q[0] * d[0] + q[1] * d[1] + q[2] * d[2];
      const ang = Math.acos(Math.min(1, Math.abs(qd)));
      const psi = Math.atan2(q[0] * e2[0] + q[1] * e2[1] + q[2] * e2[2], q[0] * e1[0] + q[1] * e1[1] + q[2] * e1[2]);
      let al = (qd >= 0 ? cap : capBack) + open;
      harm.forEach(([hc, hs], k) => { al += hc * Math.cos((k + 1) * psi) + hs * Math.sin((k + 1) * psi); });
      return ang - al * D; // > 0 outside the caps (kept), in radians
    };
    // lib ai-studio-voice: dot half-height radius 2.3 px (back) → 5 px (front) at r ≈ 226, saturating from z ≈ −0.1; brightness +105 → +210
    // the drawn front disc is 6 px, not 5: after the 1.5 px blur it reads 10–11 px wide like the dots of ref 2420 (5 drew 7 px)
    const k = (rr / 226) * dot, rb = 2.3 * k, rf = 6 * k, zsat = -0.1, Ib = 0.5, If = 1;
    const grow = 0.3 * T, push = 0.02 * T; // invented: edge dots up to +30% and pushed out 2% at full talk (lib: edge dots grow, stretch radially)
    // invented from ref 2420: front dots ~10 px wide at ~15 px ring spacing; a front dot's radius never exceeds 0.4 of the projected
    // spacing to the next ring, so where the band turns away and the rings crowd, dots thin instead of fusing into bars
    const kapFront = 0.4, kapBack = 0.75; // lib ref 2420: the back wall's dots fuse into vertical streaks; only the front stays dotted
    // lib ai-studio-voice: 44 × 36; S8 2420: ring spacing ~17.5 px at the centre with r ≈ 226 (≈ 4.3° per ring), so the 36 rings span
    // 152° (14° margin at each pole; the S4 fit fixed 28° but never fitted the spacing). The poles fall inside the caps anyway.
    const th0 = 14, M = meridians, K = rings;
    const dLat = ((180 - 2 * th0) / (K - 1)) * D, dLon = (2 * Math.PI) / M;
    const proj = (lat: number, lon: number) => rot([Math.cos(lat) * Math.sin(lon), -Math.sin(lat), Math.cos(lat) * Math.cos(lon)]);
    for (let j = 0; j < K; j++) {
      const lat = (-90 + th0) * D + j * dLat;
      for (let i = 0; i < M; i++) {
        const lon = i * dLon;
        const q = proj(lat, lon);
        const m = margin(q);
        if (m <= 0) continue;
        const edge = Math.exp(-m / 0.07); // 1 at the cut edge, ~0 two rings in
        const kk = 1 + push * edge;
        const px = c0 + rr * kk * q[0], py = c0 + rr * kk * q[1];
        const t = clamp((q[2] + 1) / (1 + zsat));
        const rad = (rb + (rf - rb) * t) * (1 + grow * edge);
        // projected step to the next ring: the ellipse's long axis follows it
        const qa = proj(lat + dLat, lon);
        const ax = (qa[0] - q[0]) * rr, ay = (qa[1] - q[1]) * rr;
        const la = Math.hypot(ax, ay) + 1e-6;
        const kap = lerp(kapBack, kapFront, smooth((q[2] + 0.45) / 0.35)); // the front law from z ≈ −0.1
        const ra = Math.max(0.35, Math.min(rad, kap * la));
        const I = Ib + (If - Ib) * t;
        // lib ai-studio-voice: colour by height, measured on ref 2420 (hue: green above the centre, yellow-green 0.4 r below)
        const u = clamp(0.4 + 0.9 * ((py - c0) / rr));
        const col = mix(cTop, cBot, u);
        const ctx = q[2] < -0.15 ? back : front;
        ctx.fillStyle = light ? css(col, I) : css([col[0] * I, col[1] * I, col[2] * I]); // on paper a far dot is fainter, not darker
        ctx.beginPath();
        ctx.ellipse(px, py, ra, rad, Math.atan2(ay, ax), 0, 2 * Math.PI); // x along the ring-to-ring direction
        ctx.fill();
      }
    }
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const cv = (ref: typeof refF, b: number) => (
    <canvas ref={ref} width={Math.ceil(S * dpr)} height={Math.ceil(S * dpr)} style={{position: 'absolute', left: x - S / 2, top: y - S / 2, width: S, height: S,
      mixBlendMode: light ? undefined : 'plus-lighter', filter: b > 0.05 ? `blur(${b}px)` : undefined, ...style}}/>
  );
  // invented from ref 2420: the back wall reads out of focus next to the front band (twice the front blur)
  return <>{cv(refB, blur * 2)}{cv(refF, blur)}</>;
}

/* ================================================================================================================================
 * Waveform
 * ============================================================================================================================== */

/**
 * A seeded speech-like envelope in [0, 1] at time t (frames): syllables ~7 frames apart (≈4.3 per second at 30 fps), each a soft
 * bump of random height, with ~18% of them silent (the gaps between words). Invented from a reading pace of ~3 words per second
 * (motion.md: karaoke timing) since the kit has no audio analysis.
 */
export function speechEnvelope(t: number, seed = 3) {
  const P = 7.3; // invented: syllable period in frames
  const n0 = Math.floor(t / P);
  let e = 0;
  for (let n = n0 - 2; n <= n0 + 2; n++) {
    const silent = rand(seed * 977 + n * 3) < 0.18;
    if (silent) continue;
    const c = n * P + (rand(seed * 131 + n) - 0.5) * 3; // jittered syllable centre
    const a = 0.35 + 0.65 * rand(seed * 71 + n * 7);
    e += a * Math.exp(-(((t - c) / 3.4) ** 2)); // invented: bump width σ 3.4 frames, so bumps overlap and the bars glide
  }
  return clamp(e);
}

// lib ai-studio-voice: depth of field by band on wide content (σ 0 at the focus, 1.5 at +60 px, 3 at +120, 5.4 at +180, 10 at +260, 20 at +340)
const DOF: [number, number][] = [[0, 0], [60, 1.5], [120, 3], [180, 5.4], [260, 10], [340, 20]];

/**
 * Waveform — rounded bars evenly spaced, a gradient across the row (lib ai-studio-voice: green → yellow left to right), heights
 * from an envelope, silent bars shrinking to dots, depth of field growing away from `focus`, a soft additive glow.
 * Defaults (lib ai-studio-voice ref frame 250, measured at 1920x1080): pitch 82 px, bar 26 px wide, tallest ~190 px, sharp within
 * ~380 px of the focus then the DOF bands; each bar is a neon tube: core colour with a 2.5 px lighter rim (ref 250 zoom: rim
 * ≈ (255,255,100) around a (220,205,20) core) and a blurred copy added around it.
 * `levels` (0–1 per bar, any length = count) replaces the default: a seeded speech envelope that reaches the centre first and the
 * edges 1.4 frames per bar later, each bar with its own fixed gain.
 * Usage: `<Waveform x={960} y={540} talk={key(f, [[0, 0], [8, 1]])}/>`.
 */
export function Waveform({x, y, f: fIn, count = 21, pitch = 82, barW = 26, maxH = 190, levels, talk = 1, seed = 3, colors = ['#3bd14a', '#efd41c'],
  focus, sharp = 380, glow = 0.55, style}: {
  x: number; y: number; f?: number; count?: number; pitch?: number; barW?: number; maxH?: number; levels?: number[]; talk?: number; seed?: number;
  colors?: [string, string]; focus?: number; sharp?: number; glow?: number; style?: CSSProperties;
}) {
  const cur = useCurrentFrame(), {light} = useTheme();
  const f = fIn ?? cur;
  const fx = focus ?? x;
  const c0 = hex(colors[0]), c1 = hex(colors[1]);
  const mid = (count - 1) / 2;
  const bars = Array.from({length: count}, (_, i) => {
    const cx = x + (i - mid) * pitch;
    const L = levels ? clamp(levels[i] ?? 0) : clamp(talk) * speechEnvelope(f - 1.4 * Math.abs(i - mid) - 2.2 * rand(seed * 53 + i), seed) * (0.55 + 0.45 * rand(seed * 31 + i));
    const h = barW + (maxH - barW) * L; // silent → a dot (height = width)
    const u = count > 1 ? i / (count - 1) : 0;
    // lib ai-studio-voice ref 250: green holds over the left third, lime at the centre, yellow over the right third
    const col = mix(c0, c1, smooth((u - 0.2) / 0.6));
    const sg = key(Math.abs(cx - fx) - sharp, DOF);
    return {cx, h, col, sg};
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, isolation: 'isolate', ...style}}>
      {bars.map(({cx, h, col, sg}, i) => {
        const rimC = mix(col, [255, 255, 235], 0.45); // lib ai-studio-voice ref 250: rim ≈ 45% toward white
        const b: CSSProperties = {position: 'absolute', left: cx - barW / 2, top: y - h / 2, width: barW, height: h, borderRadius: barW / 2, mixBlendMode: light ? undefined : 'plus-lighter'};
        return [
          // glow: the bar's colour blurred wide (invented σ 11 + the band's σ; ref 250 halo reaches ~15 px past the tube)
          glow > 0 ? <div key={`g${i}`} style={{...b, background: css(col), opacity: glow, filter: `blur(${(11 + sg).toFixed(1)}px)`}}/> : null,
          <div key={`b${i}`} style={{...b, background: css(col), boxSizing: 'border-box', border: `2.5px solid ${css(rimC)}`, filter: sg > 0.2 ? `blur(${sg.toFixed(2)}px)` : undefined}}/>,
        ];
      })}
    </div>
  );
}

/* ================================================================================================================================
 * NeonMorph
 * ============================================================================================================================== */

/** A colour band around a perimeter: [position 0–1 clockwise from 12 o'clock, colour]. */
export type RimPalette = [number, string][];

// lib ai-studio-voice: rim colours on ref 1580 (brightest pixel at each place on the bar's outline, clockwise from the top middle)
export const NEON_RAINBOW: RimPalette = [[0, '#a300c9'], [0.08, '#951680'], [0.18, '#66544f'], [0.25, '#4c5249'], [0.387, '#d2017c'], [0.486, '#643ae6'],
  [0.586, '#c9018b'], [0.685, '#d9b949'], [0.75, '#c6c63b'], [0.848, '#de7416'], [0.947, '#cc00b3']];
// lib ai-studio-voice: rim colours on 1570–1576 (clone s6-mfit fit), the cool phase before the bar widens
export const NEON_COOL: RimPalette = [[0, '#1f6e8e'], [0.125, '#4235c3'], [0.29, '#2787de'], [0.46, '#2fcdb4'], [0.62, '#24b6e3'], [0.79, '#4d3dd7'], [0.92, '#1d6a8c']];

const palAt = (pal: RimPalette, s: number): RGB => {
  const x = ((s % 1) + 1) % 1;
  const p = [...pal, [pal[0][0] + 1, pal[0][1]] as [number, string]];
  for (let i = 1; i < p.length; i++) {
    if (x <= p[i][0]) { const [a, ca] = p[i - 1], [b, cb] = p[i]; return mix(hex(ca), hex(cb), (x - a) / Math.max(1e-6, b - a)); }
  }
  return hex(pal[pal.length - 1][1]);
};
/** Conic gradient whose colour follows the perimeter position of a w×h box (stops at geometric angles), from the clone's MorphFit. */
function conic(col: (s: number) => RGB, w: number, h: number, n = 32) {
  const a = w / 2, b = h / 2, L = 4 * (a + b);
  const stops: string[] = [];
  for (let k = 0; k < n; k++) {
    const s = (k * L) / n;
    const [px, py] = s <= a ? [s, -b] : s <= a + 2 * b ? [a, s - a - b] : s <= 3 * a + 2 * b ? [a - (s - a - 2 * b), b] : s <= 3 * a + 4 * b ? [-a, b - (s - 3 * a - 2 * b)] : [s - L, -b];
    let ang = (Math.atan2(px, -py) * 180) / Math.PI; if (ang < 0) ang += 360; if (k === 0) ang = 0;
    stops.push(`${css(col(k / n))} ${ang.toFixed(2)}deg`);
  }
  return `conic-gradient(from 0deg at 50% 50%, ${stops.join(', ')}, ${css(col(0))} 360deg)`;
}
const RING: CSSProperties = {WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', boxSizing: 'border-box'} as CSSProperties;

export type MorphBox = {x: number; y: number; w: number; h: number; r?: number};

/** Frames after `start` at which the result card's content may enter (lib ai-studio-voice: title slides in at 1586 = start + 16). */
export const NEON_CARD_AT = 16;

/**
 * NeonMorph — a pressed control becomes a bar with a dark interior and a rainbow rim, glowing, that a white sweep fills into a
 * result card (the "liquid glass" logic, lib ai-studio-voice S6 1570–1600). Frames after `start` (t), from the clone's per-frame fit:
 *   t 0–1   the control's box turns into a liquid pill: bright cool interior, cool rim, wide cool glow (the control is gone at t 0)
 *   t 2–7   a short dark bar (lib: 473 → 642 px wide in one frame, r ≈ 0.23·h), cool rim, glow ~0.45
 *   t 8     the bar jumps to the card's size (one-frame shape cut, list it in STEPS); the rim turns rainbow (NEON_RAINBOW, sampled at
 *           1580), a soft warm smudge inside, near glow σ 8 and far glow σ 40 (lib: near σ 4–14, far σ 20–56; ring width 1.6σ)
 *   t 10–20 a white sweep floods it from the left (lib: interior mean 52 → 109 → 164 → 181 at t 10/13/16/21) into `cardFill`; the rim
 *           cools to `cardBorder`, the glows fade by t 22
 *   t ≥ 16  `children` (the card's content, in `to`'s coordinates) fade in over 2 frames and settle 21 px (lib: title +21 → 0)
 * Rim 3.8 px (lib), interior 1.5 px inside it (two antialiased edges summed make a bright line, lib). The box drifts from `from` to
 * `to` with the reference's curve (centre 739 → 671 over ~20 frames). Before `start` only `control` (your own <Pill>) is drawn.
 * `rim`/`cool` recolour it; `cardFill` (default the measured blue-white of 1590) and `cardBorder` style the card.
 * Usage: `<NeonMorph f={f} start={120} from={{x: 700, y: 480, w: 470, h: 120}} to={{x: 300, y: 420, w: 1314, h: 194, r: 47}}
 *   control={<Pill …/>}>…card content…</NeonMorph>`.
 */
export function NeonMorph({f: fIn, start, from, to, control, rim = NEON_RAINBOW, cool = NEON_COOL,
  cardFill = 'linear-gradient(100deg, #e2e9f6 0%, #b6cdf8 32%, #95b9fa 52%, #a9c6f9 76%, #c4d7fd 100%)', cardBorder = '#4a6aa6', children, style}: {
  f?: number; start: number; from: MorphBox; to: MorphBox; control?: ReactNode; rim?: RimPalette; cool?: RimPalette; cardFill?: string;
  cardBorder?: string; children?: ReactNode; style?: CSSProperties;
}) {
  const cur = useCurrentFrame();
  const f = fIn ?? cur;
  const t = f - start;
  if (t < 0) return <>{control}</>;
  // lib ai-studio-voice S6 geometry (clone s6-mfit g): size steps at t 2 and t 8, the centre drifts up on a decay
  const m = key(t, [[0, 0], [1, 0.004], [2, 0.2], [7, 0.214], [8, 1]]);
  const hm = key(t, [[0, 0], [1, 0.01], [2, 0.33], [3, 0.2], [7, 0.2], [8, 1]]); // lib: h 123 → 146 → 137 → 193
  const cp = key(t, [[0, 0], [2, 0.1], [6, 0.21], [8, 0.41], [10, 0.62], [13, 0.79], [16, 0.88], [20, 0.96], [30, 1]]);
  const w = lerp(from.w, to.w, m), h = lerp(from.h, to.h, hm);
  const cx = lerp(from.x + from.w / 2, to.x + to.w / 2, cp), cy = lerp(from.y + from.h / 2, to.y + to.h / 2, cp);
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const rCard = to.r ?? 47; // lib ai-studio-voice: replicated card radius 47
  const r = t < 2 ? h / 2 : t < 8 ? h * lerp(0.23, 0.33, (t - 2) / 6) : rCard; // lib: r h/2, then 31 → 45 at h 137, then 47
  // rim colour: cool → rainbow at the jump, → card border while the white fills (lib: rim mean blue-grey (60,83,123) by t 20)
  const wr = key(t, [[7, 0], [8, 1]]), wc = key(t, [[11, 0], [16, 0.6], [20, 1]]);
  const border = hex(cardBorder);
  const rimCol = (s: number) => mix(mix(palAt(cool, s), palAt(rim, s), wr), border, wc);
  // invented: the rainbow drifts a little round the rim (a living light, not a printed border): 0.006 of the perimeter per frame
  const spin = 0.006 * t;
  const rimAt = (s: number) => rimCol(s - spin);
  const RIM_W = 3.8; // lib ai-studio-voice: rim ~3.8 px
  // glows (lib: near σ 4–14, far σ 20–56, each a ring 1.6σ wide so CSS does not clip it; far intensity ~110–127/255 until t 10)
  const nearA = key(t, [[0, 0.3], [8, 0.4], [12, 0.3], [20, 0.12], [24, 0]]);
  const farA = key(t, [[0, 0.5], [3, 0.6], [10, 0.6], [13, 0.48], [16, 0.32], [20, 0.12], [23, 0]]);
  const sNear = 8, sFar = 40;
  const glowCol = (s: number) => mix(palAt(cool, s - spin), palAt(rim, s - spin), wr);
  const bx: CSSProperties = {position: 'absolute', left: x0, top: y0, width: w, height: h, borderRadius: r};
  // interior layers
  const iris = key(t, [[0, 1], [1, 0.55], [2, 0.25], [4, 0]]); // lib: interior (39,181,247) at t 0 → dark (7,27,44) at t 5
  const smudge = key(t, [[7, 0], [8, 0.7], [10, 1], [13, 0.5], [17, 0]]); // lib ref 1580: warm grey left, magenta low centre
  // lib ref 1580–1590: the light floods in as a soft diffuse front from the lower left over ~8 frames, never a hard specular
  // band (a 40 % feather jumped half the bar in one frame); front % across the bar
  const sweep = key(t, [[9, -60], [13, 20], [17, 105], [21, 180]]); // lib: interior mean 52 → 109 → 164 → 181 at t 10/13/16/21; linear so the front moves ~20 %/frame, never a one-frame jump
  const fillMask = `linear-gradient(62deg, #000 ${sweep - 70}%, transparent ${sweep + 30}%)`; // invented: 100 % feather, reads as a glow, not an edge
  const band = `linear-gradient(62deg, transparent ${sweep - 45}%, rgba(255,255,255,0.28) ${sweep - 10}%, transparent ${sweep + 30}%)`; // lib 1583: lit side near white (225), soft
  const contentOp = key(t, [[NEON_CARD_AT - 1, 0], [NEON_CARD_AT + 1, 1]]);
  const coolA = palAt(cool, 0.3), coolB = palAt(cool, 0.55), coolC = palAt(cool, 0.8);
  const lift = (c: RGB) => mix(c, [255, 255, 255], 0.25);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, isolation: 'isolate', ...style}}>
      {t < 1 ? <div style={{opacity: 1 - t}}>{control}</div> : null}
      {/* far and near glow: rings with the rim's colours, blurred in a wrapper (filters apply before masks), added to the ground */}
      {farA > 0.002 ? (
        <div style={{position: 'absolute', left: 0, top: 0, filter: `blur(${sFar}px)`, mixBlendMode: 'plus-lighter', opacity: farA}}>
          <div style={{...bx, padding: 1.6 * sFar * 0.6, background: conic(glowCol, w, h), ...RING}}/>
        </div>
      ) : null}
      {nearA > 0.002 ? (
        <div style={{position: 'absolute', left: 0, top: 0, filter: `blur(${sNear}px)`, mixBlendMode: 'plus-lighter', opacity: nearA}}>
          <div style={{...bx, padding: 1.6 * sNear, background: conic(glowCol, w, h), ...RING}}/>
        </div>
      ) : null}
      {/* interior, 1.5 px inside the rim (lib ai-studio-voice) */}
      <div style={{...bx, left: x0 + 1.5, top: y0 + 1.5, width: w - 3, height: h - 3, borderRadius: Math.max(0, r - 1.5), overflow: 'hidden', background: 'rgb(7,7,13)'}}>
        {iris > 0 ? <div style={{position: 'absolute', inset: 0, opacity: iris, background: `linear-gradient(100deg, ${css(lift(coolA))}, ${css(lift(coolB))} 50%, ${css(lift(coolC))})`}}/> : null}
        {smudge > 0 ? <div style={{position: 'absolute', inset: 0, opacity: smudge, background:
          'radial-gradient(ellipse 30% 90% at 6% 72%, rgba(170,166,150,0.75), transparent 100%), radial-gradient(ellipse 34% 70% at 34% 110%, rgba(176,92,160,0.7), transparent 100%), radial-gradient(ellipse 30% 60% at 62% 0%, rgba(120,20,120,0.35), transparent 100%)'}}/> : null}
        {sweep > -60 ? <div style={{position: 'absolute', inset: 0, background: cardFill, WebkitMaskImage: fillMask, maskImage: fillMask} as CSSProperties}/> : null}
        {sweep > -60 && sweep < 175 ? <div style={{position: 'absolute', inset: 0, background: band, mixBlendMode: 'plus-lighter'}}/> : null}
      </div>
      {/* rim: a 3.8 px ring of the perimeter palette */}
      <div style={{...bx, padding: RIM_W, background: conic(rimAt, w, h), ...RING}}/>
      {children && contentOp > 0 ? (
        <div style={{position: 'absolute', left: to.x, top: to.y, width: to.w, height: to.h, opacity: contentOp,
          transform: `translateY(${settle(f, start + NEON_CARD_AT, 21, 0.31).toFixed(2)}px)`}}>{children}</div>
      ) : null}
    </div>
  );
}
