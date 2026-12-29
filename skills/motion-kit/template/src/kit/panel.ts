// Interface under a lens (kit/lens.tsx): screens as thin slabs of dark glass with real content, raised parts, light that belongs to the story. This is
// how an ordinary SaaS screen becomes a film without building a 3D world. Units: 1 = 100 px of the interface. See references/interface.md.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {hash, paint, type V3} from './matter';
import {outline} from './outline';

export type Ink = {size?: number; weight?: number; colour?: string; align?: 'left' | 'center' | 'right'; family?: string; track?: number; alpha?: number};
/** Pen in panel units, origin at the top left, y down. `text` takes the baseline. */
export const pen = (c: CanvasRenderingContext2D, k: number, family: string) => ({
  text: (x: number, y: number, s: string, o: Ink = {}) => {const {size = 0.42, weight = 500, colour = '#fff', align = 'left', track = 0, alpha = 1} = o; c.save(); c.globalAlpha = alpha; c.font = `${weight} ${size * k}px "${o.family ?? family}"`; c.letterSpacing = `${track * size * k}px`; c.fillStyle = colour; c.textAlign = align; c.fillText(s, x * k, y * k); const w = c.measureText(s).width / k; c.restore(); return w;},
  box: (x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, line = 0.02) => {c.beginPath(); c.roundRect(x * k, y * k, w * k, h * k, r * k); if (fill) {c.fillStyle = fill; c.fill();} if (stroke) {c.strokeStyle = stroke; c.lineWidth = line * k; c.stroke();}},
  line: (x: number, y: number, x2: number, y2: number, colour: string, w = 0.02) => {c.strokeStyle = colour; c.lineWidth = w * k; c.beginPath(); c.moveTo(x * k, y * k); c.lineTo(x2 * k, y2 * k); c.stroke();},
  dot: (x: number, y: number, r: number, colour: string) => {c.fillStyle = colour; c.beginPath(); c.arc(x * k, y * k, r * k, 0, 7); c.fill();},
});
export type Pen = ReturnType<typeof pen>;

/** A face of interface on a transparent plane. `lit` how much it shines by itself (0.3 on a dark screen; the lamp does the rest). */
export const face = (parent: THREE.Object3D, w: number, h: number, at: V3, family: string, draw: (p: Pen, w: number, h: number) => void, lit = 0.35, k = 200, wordy = true) => {
  const t = paint(Math.round(w * k), Math.round(h * k), (c) => draw(pen(c, k, family), w, h)); t.anisotropy = 16;
  const m = new THREE.MeshStandardMaterial({map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: lit, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4});
  const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); e.position.set(at[0], at[1], at[2] + 0.012); e.receiveShadow = true; if (wordy) e.userData.words = true; parent.add(e); return e;};

/** A slab: the body of a screen, a card, a button. Its rounded edge is what catches the light. */
export const slab = (parent: THREE.Object3D, w: number, h: number, depth: number, at: V3, material: THREE.Material, r = 0.12) => {
  const e = new THREE.Mesh(new RoundedBoxGeometry(w, h, depth, 4, Math.min(r, depth / 2)), material); e.position.set(...at); e.castShadow = e.receiveShadow = true; parent.add(e); return e;};
/** The same with large round corners seen from the front, as interface has. */
export const card = (parent: THREE.Object3D, w: number, h: number, depth: number, at: V3, material: THREE.Material | THREE.Material[], corner = 0.45, bevel = 0.05) => {
  const s = new THREE.Shape(outline(w - 2 * bevel, h - 2 * bevel, corner).map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, {depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16}); g.translate(0, 0, -depth + bevel); // the face is at z = 0 of the mesh
  const e = new THREE.Mesh(g, material); e.position.set(...at); e.castShadow = e.receiveShadow = true; parent.add(e); return e;};

/** A pool of coloured light behind or on the screens. Light as an event: raise it at a turn of the story, let it fall. */
export const pool = (parent: THREE.Object3D, colour: THREE.ColorRepresentation, w: number, h: number, at: V3) => {
  const t = paint(512, 512, (c) => {const d = c.createImageData(512, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {const r = Math.hypot(x - 255.5, y - 255.5) / 255.5, v = 255 * Math.exp(-r * r * 4.5) * Math.max(0, 1 - r ** 4) + hash(x, y) * (r < 1 ? 1 : 0), o = (y * 512 + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = 255;} c.putImageData(d, 0, 0);}, false);
  const m = new THREE.MeshBasicMaterial({color: colour, map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false}), base = m.color.clone(), e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); e.position.set(...at); parent.add(e);
  return {mesh: e, on: (v: number) => {m.color.copy(base).multiplyScalar(v); e.visible = v > 0.001;}};};

/** A number that counts. `set(289.9)` shows it with `format`; every glyph is drawn once. Set in tabular steps so that it does not shake. */
export const counter = (parent: THREE.Object3D, size: number, at: V3, o: {family: string; weight?: number; colour?: string; lit?: number; places: number; format: (v: number) => string}) => {
  const {family, weight = 600, colour = '#fff', lit = 0.6, places, format} = o, px = 200, k = size / px, probe = document.createElement('canvas').getContext('2d')!; probe.font = `${weight} ${px}px "${family}"`; const digit = Math.max(...[...'0123456789'].map((c) => probe.measureText(c).width));
  const adv = (c: string) => (/\d/.test(c) ? digit : probe.measureText(c).width), W = Math.ceil(px * 1.2), H = Math.ceil(px * 1.3), tex = new Map([...'0123456789R$.,% +-'].map((c) => [c, paint(W, H, (x) => {x.font = probe.font; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(c, W / 2, px * 0.98);})]));
  const g = new THREE.Group(); g.position.set(at[0], at[1], at[2] + 0.02); g.userData.words = true; parent.add(g); const cells = Array.from({length: places}, () => {const t = tex.get('0')!, e = new THREE.Mesh(new THREE.PlaneGeometry(W * k, H * k), new THREE.MeshStandardMaterial({color: colour, map: t, emissive: colour, emissiveMap: t, emissiveIntensity: lit, transparent: true, depthWrite: false, roughness: 0.7})); g.add(e); return e;});
  return {group: g, set: (v: number) => {const s = format(v); let x = 0; cells.forEach((e, i) => {const c = s[i]; e.visible = c !== undefined && c !== ' '; if (c === undefined) return; const w = adv(c) * k; e.position.x = x + w / 2; x += w; const t = tex.get(c)!; e.material.map = t; e.material.emissiveMap = t;}); return x;}};};

/** The pointer, with thickness. Move it on a curve and let it lean into the movement. */
export const pointer = (parent: THREE.Object3D, edge: THREE.ColorRepresentation, size = 1) => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.78, -0.62); s.lineTo(0.4, -0.68); s.lineTo(0.16, -1.02); s.closePath(); const g = new THREE.Group(), mk = (grow: number, z: number, m: THREE.Material) => {const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: 0.06, bevelThickness: 0.04, bevelSize: grow, bevelSegments: 4}), m); e.position.z = z; e.castShadow = true; g.add(e);};
  mk(0.13, 0, new THREE.MeshStandardMaterial({color: edge, emissive: edge, emissiveIntensity: 0.6, roughness: 0.4})); mk(0.05, 0.08, new THREE.MeshStandardMaterial({color: '#fff', emissive: '#fff', emissiveIntensity: 0.55, roughness: 0.4})); g.scale.setScalar(size); parent.add(g); return g;};
