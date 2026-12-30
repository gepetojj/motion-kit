// What a drawn film (no 3D) needs to look finished: one large drawing with a camera over it, focus, light with a place, weight, grain. references/drawn.md
import type {CSSProperties, ReactNode} from 'react';
import {clamp, frameOn, IO, rand, camCss, whole} from './core';
import type {Ease} from './core';
import {coverOf, flight, pathOf, travel} from './drawing';
import type {P} from './drawing';

/** The camera over a drawing: `s` px of picture for each px of the drawing, with the drawing's point (x, y) at the centre of a w × h picture. */
export const viewOf = (s: number, x: number, y: number, w: number, h: number) => ({s, css: camCss(frameOn(s, x, y, w / 2, h / 2))});

/** The moving camera: rows of [frame, zoom, x, y], (x, y) what it looks at. Goes to its target in a straight line at any zoom (`travel`, kit/drawing.ts). Never key the zoom and the centre apart. */
export const cam = (f: number, pts: readonly (readonly [number, number, number, number])[], w: number, h: number, ease: Ease = IO) => {const [s, x, y] = travel(f, pts, ease); return {...viewOf(s, x, y, w, h), x, y};};

/** One flight through many places (same rows as `cam`): `cam` comes to rest at each row, `tour` slows at what is read and never stops dead. Put two rows a second apart, almost alike, where something is read.
 * For a film that follows one thing through five places or more; with two or three, `cam`. Rows far apart in zoom belong to `cam`, which keeps the subject in frame. */
export const tour = (f: number, pts: readonly (readonly [number, number, number, number])[], w: number, h: number) => {const [s, x, y] = flight(f, pts); return {...viewOf(s, x, y, w, h), x, y};};

/**
 * A brand of two colours, a limit between them: the same world drawn twice, once for each side, and the second one shows only inside `path` (an outline in px of the picture, from `pathOf`).
 * Whatever crosses the limit changes colour exactly there, letters and objects too. `children(side)` draws the world with the colours of that side; the limit is any shape that moves:
 * an edge that bends, stripes, a sheet that tilts into the logo. Everything is drawn twice, so keep what does not cross it outside.
 */
export function TwoSides<S extends {ground: string}>({path, sides, children}: {path: string; sides: readonly [S, S]; children: (side: S) => ReactNode}) {
  return <><div style={{position: 'absolute', inset: 0, background: sides[0].ground}}>{children(sides[0])}</div>
    <div style={{position: 'absolute', inset: 0, background: sides[1].ground, clipPath: `path("${path}")`}}>{children(sides[1])}</div></>;
}

/**
 * The next scene is born inside a shape of this one: `outline` (drawn around 0, 0, in any unit) grows from where it stands, (x, y) in px of the picture, until it covers everything. `from` is its scale on frame `at`, the size
 * it already has there, so that the thing on screen itself opens. A rim of `rim` colour runs ahead by three frames. Draw the old scene below until at + dur. It stays centred, so give it a shape that holds its own middle.
 */
export const Through = ({f, at, dur = 17, outline, x, y, from = 0, turn = 0, rim, w, h, children}: {f: number; at: number; dur?: number; outline: P; x: number; y: number; from?: number; turn?: number; rim?: string; w: number; h: number; children: ReactNode}) => {
  if (f < at) return null; if (f >= at + dur + 3) return <>{children}</>;
  const full = coverOf(outline, x, y, w, h) * 1.02, a = Math.max(from, full * 0.002), shape = (late: number) => {const u = clamp((f - at - late) / dur), s = a * (full / a) ** (u * u * (3 - 2 * u)) * (late && f - at < late ? 0.0001 : 1), r = (turn * Math.PI / 180) * u; return pathOf(outline.map(([p, q]): [number, number] => [x + s * (p * Math.cos(r) - q * Math.sin(r)), y + s * (p * Math.sin(r) + q * Math.cos(r))]));};
  return <>{rim && <svg width={w} height={h} style={{position: 'absolute', inset: 0}}><path d={shape(0)} fill={rim}/></svg>}<div style={{position: 'absolute', inset: 0, clipPath: `path("${shape(rim ? 3 : 0)}")`}}>{children}</div></>;
};

/** Focus by distance from what is read: sharp up to `clear` px of the drawing, then softer until `far`, where the blur is `max` px of the picture (`s`: the camera's scale). Undefined when sharp, so type stays crisp. */
export const focusBlur = (distance: number, clear: number, far: number, max: number, s = 1): CSSProperties['filter'] => {const b = (max * clamp((distance - clear) / (far - clear))) / s; return b * s < 0.3 ? undefined : `blur(${b.toFixed(2)}px)`;};

/** The shadow of a flat thing at height u (0 lies on the ground, 1 is in the hand): it moves away and softens together. The lamp is above and to the left. */
export const lift = (u: number, ink = '28,23,38') => `${2 + 14 * u}px ${3 + 44 * u}px ${8 + 70 * u}px rgba(${ink},${(0.07 + 0.13 * u).toFixed(3)}), ${u * 3}px ${1 + 10 * u}px ${3 + 14 * u}px rgba(${ink},${(0.05 + 0.05 * u).toFixed(3)})`;

/** Coloured light lying on the ground around (x, y), in three uneven pools that breathe. `on` 0..1. Give it the place of what matters now; when nothing happens, turn it down. */
export const LightField = ({x, y, spread, on, colours, f, blend = 'normal'}: {x: number; y: number; spread: number; on: number; colours: [string, string, string]; f: number; blend?: CSSProperties['mixBlendMode']}) => {
  const pools: [number, number, number, number][] = [[-0.12, 0.05, 1, 0.95], [0.75, 0.2, 0.85, 0.8], [-0.95, 0.12, 0.9, 0.75]];
  return <>{pools.map(([dx, dy, r, a], i) => {const R = spread * r, w = R * 2.6, h = R * 1.5, px = x + spread * (dx + 0.05 * Math.sin(f / 31 + i * 2)), py = y + spread * (dy + 0.04 * Math.cos(f / 37 + i));
    return <div key={i} style={{position: 'absolute', left: px - w / 2, top: py - h / 2, width: w, height: h, opacity: on * a, mixBlendMode: blend, background: `radial-gradient(closest-side, ${colours[i]} 0%, color-mix(in srgb, ${colours[i]} 62%, transparent) 38%, color-mix(in srgb, ${colours[i]} 18%, transparent) 70%, transparent 100%)`}}/>;})}</>;
};

// one tile, made once: a full-frame noise filter costs about a second a frame
let tile = ''; const grainTile = () => {if (tile) return tile; const n = 256, e = document.createElement('canvas'); e.width = e.height = n; const c = e.getContext('2d')!, d = c.createImageData(n, n); for (let i = 0; i < n * n; i++) {const v = 255 * (0.5 * rand(i) + 0.5 * rand(i + 99991)); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255;} c.putImageData(d, 0, 0); return (tile = e.toDataURL());};
/** Film grain over the whole picture: takes the plastic off flat colour and hides banding in light, without changing the colours. Last layer. On white it does nothing in overlay and dirties in multiply: a white film goes without. */
export const Grain = ({f, amount = 0.16, blend = 'overlay'}: {f: number; amount?: number; blend?: CSSProperties['mixBlendMode']}) => <div style={{position: 'absolute', inset: 0, opacity: amount, mixBlendMode: blend, pointerEvents: 'none', backgroundImage: `url(${grainTile()})`, backgroundPosition: `${Math.floor(256 * rand(whole(f) + 7))}px ${Math.floor(256 * rand(whole(f) + 977))}px`}}/>;
