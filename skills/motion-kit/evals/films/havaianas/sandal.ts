// The sandal, measured on the shop's own photographs of the Tradi (havaianas.com.br, 4001280-0031): outline of the sole, strap, rice-grain footbed, two layers of
// rubber. One unit is a tenth of its length (about 2.7 cm). Toe at -z, y up; the group turns about the middle of the sole.
import * as THREE from 'three';
import {clamp} from '../kit/core';
import {hash, noise, paint} from '../kit/matter';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import logo from './logo.json';

export const THICK = 0.86, WHITE = 0.25; // the white layer is the thin one
const WORD = (logo as string[]).slice(0, 10); // the wordmark, without the line under it
/** The brand's wordmark from the site's own SVG, in a box (x, y, w); it is 0.1933 of its width high. */
export const wordmark = (c: CanvasRenderingContext2D, x: number, y: number, w: number) => {const k = w / 3700; c.save(); c.translate(x, y); c.scale(k, -k); c.translate(-100, -1365); for (const d of WORD) c.fill(new Path2D(d)); c.restore();};

/** Any painted height (white is high) as a normal map. */
const relief = (w: number, h: number, depth: number, draw: (c: CanvasRenderingContext2D) => void, blur = 1) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d', {willReadFrequently: true})!; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); draw(c);
  const s = document.createElement('canvas'); s.width = w; s.height = h; const q = s.getContext('2d', {willReadFrequently: true})!; q.filter = `blur(${blur}px)`; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) q.drawImage(e, ox, oy);
  const a = q.getImageData(0, 0, w, h).data, g = (i: number, j: number) => a[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  const t = paint(w, h, (o) => {const d = o.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {const dx = (g(x - 1, y) - g(x + 1, y)) * depth, dy = (g(x, y + 1) - g(x, y - 1)) * depth, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d.data[i] = 127.5 + (127.5 * dx) / l; d.data[i + 1] = 127.5 + (127.5 * dy) / l; d.data[i + 2] = 127.5 + 127.5 / l; d.data[i + 3] = 255;} o.putImageData(d, 0, 0);}, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;};

/** Rice grains: rows of pointed lenses, every second row shifted by half. */
export const rice = () => {const t = relief(512, 384, 5, (c) => {
  const lens = (x: number, y: number) => {const a = 158, b = 62; const g = c.createLinearGradient(0, y - b, 0, y + b); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8a8a8a'); c.fillStyle = g; c.beginPath(); c.moveTo(x - a, y); c.quadraticCurveTo(x - a * 0.35, y - b * 1.35, x + a * 0.2, y - b); c.quadraticCurveTo(x + a * 0.8, y - b * 0.7, x + a, y); c.quadraticCurveTo(x + a * 0.3, y + b * 1.35, x - a * 0.2, y + b); c.quadraticCurveTo(x - a * 0.8, y + b * 0.7, x - a, y); c.fill();};
  for (const ox of [-512, 0, 512]) {lens(256 + ox, 96); lens(ox, 288); }}, 7); t.repeat.set(1 / 0.37, 1 / 0.275); return t;};
/** The oval stamp in the footbed. */
const stamp = () => relief(1024, 640, 6, (c) => {c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.ellipse(512, 320, 470, 280, 0, 0, 7); c.stroke(); c.fillStyle = '#fff'; wordmark(c, 160, 190, 704); c.font = '600 120px Film'; c.textAlign = 'center'; c.fillText('37/38', 512, 500);}, 3);
/** The strap's relief: a chain of little bent bars, a stitched edge, and the name on one arm. */
const weave = (named: boolean) => relief(1536, 256, 6, (c) => {
  c.strokeStyle = '#ddd'; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.lineWidth = 9;
  for (let i = 0; i < 27; i++) for (let j = 0; j < 4; j++) {const x = 20 + i * 42 + (j % 2) * 21, y = 62 + j * 42, u = x / 1536; if (u > 0.72 || (named && u > 0.16 && u < 0.6 && j > 0 && j < 3)) continue; c.beginPath(); c.moveTo(x - 15, y - 15); c.lineTo(x + 2, y - 15); c.lineTo(x - 2, y + 15); c.lineTo(x + 15, y + 15); c.stroke();}
  c.fillStyle = '#fff'; for (let i = 0; i < 80; i++) {const x = 8 + i * 14.4; if (x < 1130) {c.fillRect(x, 4, 7, 22); c.fillRect(x, 230, 7, 22);}}
  if (named) {c.save(); c.shadowColor = '#fff'; c.fillStyle = '#fff'; wordmark(c, 250, 58, 690); c.restore();}}, 2);

// half widths from the toe back, read off the photograph: [distance from the toe, left, right]
export const ROWS = [[0.4, -0.52, 1.42], [0.76, -0.99, 1.66], [1.14, -1.31, 1.76], [1.52, -1.55, 1.81], [1.9, -1.72, 1.85], [2.4, -1.83, 1.88], [3.04, -1.87, 1.86], [3.6, -1.82, 1.82], [4.2, -1.74, 1.78], [4.9, -1.64, 1.71], [5.6, -1.53, 1.64], [6.4, -1.42, 1.56], [7.2, -1.3, 1.55], [7.98, -1.2, 1.61], [8.5, -1.14, 1.66], [9.0, -1.05, 1.62], [9.5, -0.82, 1.46], [9.8, -0.5, 1.18]];
const outline = () => {const r = ROWS.map(([y, , b]) => [b - 0.1, 5 - y]), l = [...ROWS].reverse().map(([y, a]) => [a - 0.1, 5 - y]);
  return new THREE.CatmullRomCurve3([[0.45, 5], ...r, [0.35, -5], ...l].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');};
/** One layer of the sole between two heights, soft at the edges. UVs are world units, so the grains keep their size. */
const layer = (y0: number, y1: number, inset: number, n: number, soft: [number, number]) => {
  const s = new THREE.Shape(outline().getSpacedPoints(n).slice(0, -1).map((p) => new THREE.Vector2(p.x, p.y))), b = Math.max(...soft);
  const g = new THREE.ExtrudeGeometry(s, {depth: y1 - y0 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b - inset, bevelSegments: 3, curveSegments: 1}); g.translate(0, 0, y0 + b); g.rotateX(-Math.PI / 2); return g;};
const ARM: [number, number, number][] = [[-0.12, 1.14, -3.0], [0.32, 1.32, -2.5], [0.86, 1.4, -1.8], [1.36, 1.27, -0.95], [1.64, 1.0, -0.05], [1.62, 0.66, 0.85], [1.34, 0.28, 1.62], [1.05, -0.14, 2.25]];
const arm = (side: 1 | -1, nu: number, nv: number) => {
  const path = new THREE.CatmullRomCurve3(ARM.map(([x, y, z]) => new THREE.Vector3(side * x, y, z)), false, 'centripetal'), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const tab = (u: number, p: number[][]) => {for (let i = 1; i < p.length; i++) if (u <= p[i][0]) {const k = (u - p[i - 1][0]) / (p[i][0] - p[i - 1][0]), e = k * k * (3 - 2 * k); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * e;} return p.at(-1)![1];};
  for (let i = 0; i <= nu; i++) {const u = i / nu, c = path.getPointAt(u), t = path.getTangentAt(u), roll = tab(u, [[0, 0.1], [0.35, 0.35], [0.62, 0.95], [1, 1.25]]);
    const up = new THREE.Vector3(side * Math.sin(roll), Math.cos(roll), 0); up.addScaledVector(t, -up.dot(t)).normalize(); const w = new THREE.Vector3().crossVectors(up, t).multiplyScalar(side).normalize();
    const hw = 0.5 * tab(u, [[0, 0.62], [0.15, 0.8], [0.4, 0.9], [0.65, 0.68], [0.85, 0.5], [1, 0.38]]), ht = 0.5 * tab(u, [[0, 0.2], [0.55, 0.18], [0.8, 0.3], [1, 0.36]]);
    for (let j = 0; j <= nv; j++) {const a = (j / nv) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), q = 0.45, x = Math.sign(ca) * Math.abs(ca) ** q * hw, y = Math.sign(sa) * Math.abs(sa) ** (q + 0.25) * ht * (1 + 0.25 * (1 - (x / hw) ** 2));
      const p = c.clone().addScaledVector(w, x).addScaledVector(up, y); pos.push(p.x, p.y, p.z); uv.push(u, 0.5 - 0.5 * (x / hw) * side);}}
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {const a = i * (nv + 1) + j, b = a + nv + 1; if (side > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); 
  const nm = g.attributes.normal; for (let i = 0; i <= nu; i++) {const a = i * (nv + 1), b = a + nv, v = new THREE.Vector3(nm.getX(a) + nm.getX(b), nm.getY(a) + nm.getY(b), nm.getZ(a) + nm.getZ(b)).normalize(); nm.setXYZ(a, v.x, v.y, v.z); nm.setXYZ(b, v.x, v.y, v.z);} return g;};
const post = (n: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.12, -2.86], [0, 0.98, -3.12], [0, 0.62, -3.3], [0, 0.1, -3.4], [0, -0.35, -3.42]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), n, 0.17, 12);

/** The post between the toes with the plugs that hold the strap under the sole: seen only while the strap is out. */
const plugs = (fine: boolean) => {const disc = (x: number, y: number, z: number, r: number) => new THREE.CylinderGeometry(r, r * 0.86, 0.13, fine ? 32 : 10).toNonIndexed().translate(x, y, z), stem = (s: number) => new THREE.CylinderGeometry(0.15, 0.15, 0.5, fine ? 20 : 8).toNonIndexed().translate(s * 1.07, -0.22, 2.2);
  return mergeGeometries([post(fine ? 24 : 6).toNonIndexed(), disc(0, -0.4, -3.42, 0.33), stem(1), stem(-1), disc(1.07, -0.44, 2.2, 0.34), disc(-1.07, -0.44, 2.2, 0.34)]);};
export const parts = (fine: boolean) => {const n = fine ? 220 : 64; return {white: layer(THICK / 2 - WHITE, THICK / 2, 0.012, n, [0.05, 0.05]), colour: layer(-THICK / 2, THICK / 2 - WHITE + 0.004, 0, n, [0.045, 0.045]), arms: fine ? [arm(1, 120, 28), arm(-1, 120, 28)] : [arm(1, 26, 10), arm(-1, 26, 10)], post: plugs(fine)};};
export const rubber = () => {
  const grain = rice(), speck = paint(256, 256, (c) => {const d = c.createImageData(256, 256); for (let i = 0; i < 65536; i++) {const v = 150 + 80 * hash(i, 3); d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = v; d.data[4 * i + 3] = 255;} c.putImageData(d, 0, 0);}, false); speck.wrapS = speck.wrapT = THREE.RepeatWrapping; speck.repeat.set(0.8, 0.8);
  const face = (colour: string, deep = 1) => new THREE.MeshPhysicalMaterial({color: colour, roughness: 0.85, normalMap: grain, normalScale: new THREE.Vector2(deep, deep), envMapIntensity: 0.5});
  const pores = noise(512, 0, 1, 0.8, [0.6, 0.6]), side = (colour: string) => new THREE.MeshPhysicalMaterial({color: colour, roughness: 0.75, bumpMap: pores, bumpScale: 0.8});
  const strap = (colour: string, named: boolean) => new THREE.MeshPhysicalMaterial({color: colour, roughness: 0.42, normalMap: weave(named), normalScale: new THREE.Vector2(1, 1), clearcoat: 0.25, clearcoatRoughness: 0.4});
  return {face, side, strap, stamp};};

const smooth = (u: number) => {const v = clamp(u); return v * v * v * (v * (v * 6 - 15) + 10);};
export type Leap = {from: number[]; to: number[]; turn0: number; turn1: number; high: number; long: number; open: number; start?: number; drift?: [number, number]};
const E = new THREE.Euler(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4(), K = new THREE.Matrix4(), O = new THREE.Matrix4();
const HOLE = 0.36; // the toe hole is off the middle, so it changes side when the sole turns
/** The one gesture of the film. `u` 0 to 1 over the leap: up, the strap lets go, the sole turns half a turn about its length, the strap goes back in, down. Writes the two matrices. */
export const gesture = (l: Leap, u: number, sole: THREE.Matrix4, strap: THREE.Matrix4) => {
  const v = clamp(u), rise = 4 * v * (1 - v) * l.high, g = smooth((v - (l.start ?? 0.1)) / 0.72), free = smooth(v / 0.22) * (1 - smooth((v - 0.74) / 0.2)), turn = l.turn0 + (l.turn1 - l.turn0) * v;
  const after = u > 1 ? Math.exp(-(u - 1) * 5) * Math.abs(Math.sin((u - 1) * 9)) * 0.05 * l.high : 0;
  const away = l.drift ? smooth((v - l.drift[0]) / (1 - l.drift[0])) : v, back = l.drift ? l.drift[1] * smooth(v / 0.3) * (1 - away) : 0; // the hero hangs in the air first and travels late
  P.set(l.from[0] + (l.to[0] - l.from[0]) * away, l.from[1] + (l.to[1] - l.from[1]) * v + rise + after, l.from[2] + (l.to[2] - l.from[2]) * away + back);
  Q.setFromEuler(E.set(-0.5 * Math.sin(Math.PI * v) * 0.6, turn, 0, 'YXZ')); O.compose(P, Q, S);
  sole.copy(O).multiply(M.makeRotationZ(-Math.PI * g));
  const side = HOLE * Math.cos(Math.PI * g); K.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); K.elements[8] = -side / 5.6; K.elements[12] = side * 0.4; // sheared, so that the post finds the hole on either side
  strap.copy(O).multiply(M.compose(P.set(0, THICK / 2 + l.open * free, -0.25 * free), Q2.setFromEuler(E.set(-0.28 * free, 0, 0.12 * Math.sin(g * Math.PI * 2) * free)), S)).multiply(K);
};
