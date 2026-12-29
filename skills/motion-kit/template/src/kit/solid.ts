// Bodies for a physical product, when all there is of it is a photograph in a shop: measure the photograph (`python scripts/trace.py`), then build. Geometry only: matter and light are kit/matter.ts.
// Taken from evals/films/havaianas (a sandal: two slabs and a ribbon; a beach of 100 of them). Pure functions, no state.
import * as THREE from 'three';
import {clamp, lerp} from './core.ts';

type P2 = readonly [number, number];
const hash = (x: number, y: number) => {let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;};
const soft = (u: number) => u * u * (3 - 2 * u);
/** A value along a table of [place 0..1, value], eased from row to row. */
export const table = (t: readonly P2[], u: number) => {const n = t.findIndex((r) => u <= r[0]); if (n === 0) return t[0][1]; if (n < 0) return t[t.length - 1][1]; const a = t[n - 1], b = t[n]; return lerp(a[1], b[1], soft((u - a[0]) / (b[0] - a[0])));};

/**
 * A flat body with soft edges between the heights y0 and y1: a sole, a lid, a bar of soap, a phone. `outline` in units of the scene as [x, z], seen from above; `edge` is the radius of the edge.
 * Two slabs on top of each other are two layers of matter. The UVs are units of the scene: a relief keeps its size on every slab.
 * `[points of a photograph]` are smoothed with `curve`: true for a body, false for something with corners.
 */
export const slab = (outline: readonly P2[], y0: number, y1: number, edge = 0.05, {curve = false, steps = 160, segments = 4}: {curve?: boolean; steps?: number; segments?: number} = {}) => {
  const pts = curve ? new THREE.CatmullRomCurve3(outline.map(([x, z]) => new THREE.Vector3(x, -z, 0)), true, 'centripetal').getSpacedPoints(steps).slice(0, -1).map((p) => new THREE.Vector2(p.x, p.y)) : outline.map(([x, z]) => new THREE.Vector2(x, -z));
  const e = Math.min(edge, (y1 - y0) / 2 - 1e-4), g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), {depth: y1 - y0 - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: segments, curveSegments: 1});
  return g.translate(0, 0, y0 + e).rotateX(-Math.PI / 2);
};

/**
 * A band with soft edges along a path: a strap, a belt, a handle, a tape. `width`, `thick` and `roll` (radians, how far it leans over) are tables [[place 0..1, value], …] along it.
 * u runs along the band and v across it, so a woven or printed relief follows the curve. `square` 0.3 a hard section, 1 an ellipse.
 */
export const ribbon = (path: readonly (readonly [number, number, number])[], {width, thick, roll = [[0, 0]], along = 120, around = 28, square = 0.45}: {width: readonly P2[]; thick: readonly P2[]; roll?: readonly P2[]; along?: number; around?: number; square?: number}) => {
  const c = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), pos: number[] = [], uv: number[] = [], idx: number[] = [], row = around + 1;
  for (let i = 0; i <= along; i++) {
    const u = i / along, at = c.getPointAt(u), t = c.getTangentAt(u), r = table(roll, u), up = new THREE.Vector3(Math.sin(r), Math.cos(r), 0); up.addScaledVector(t, -up.dot(t)).normalize();
    const side = new THREE.Vector3().crossVectors(up, t).normalize(), hw = table(width, u) / 2, ht = table(thick, u) / 2;
    for (let j = 0; j <= around; j++) {const a = (j / around) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** square, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** Math.min(1, square + 0.25), p = at.clone().addScaledVector(side, x * hw).addScaledVector(up, y * ht); pos.push(p.x, p.y, p.z); uv.push(u, 0.5 + x / 2);}
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {const a = i * row + j, b = a + row; idx.push(a, a + 1, b, b, a + 1, b + 1);}
  // both ends are closed, with points of their own so that the edge stays an edge
  for (const [i, turn] of [[0, 1], [along, -1]]) {const c0 = c.getPointAt(i / along), n = pos.length / 3; pos.push(c0.x, c0.y, c0.z); uv.push(i / along, 0.5); for (let j = 0; j <= around; j++) {const a = 3 * (i * row + j); pos.push(pos[a], pos[a + 1], pos[a + 2]); uv.push(i / along, uv[2 * (i * row + j) + 1]); if (j < around) idx.push(n, ...(turn > 0 ? [n + 2 + j, n + 1 + j] : [n + 1 + j, n + 2 + j]));}}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // the first and the last point of a section are one place: one normal, or a seam runs along the band
  const n = g.attributes.normal; for (let i = 0; i <= along; i++) {const a = i * row, b = a + around, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);}
  return g;
};

/** Heights for `normals` (kit/matter.ts) on a LARGE surface (sand, plaster, snow, skin), where `noise` shows its squares: layers of [waves across the tile, strength], smooth, tiling over 0..1. Sand: `normals(1024, heights([[16, 0.9], [42, 0.5], [128, 0.2]]), 9)`. */
export const heights = (layers: readonly (readonly [number, number])[]) => (x: number, y: number) => layers.reduce((s, [n, k], o) => {
  const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), u = soft(clamp(X - i)), v = soft(clamp(Y - j)), c = (a: number, b: number) => hash((a % n) + o * 131, (b % n) + o * 57);
  return s + k * ((c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v);}, 0);

export type Place = {at: readonly [number, number, number]; turn?: readonly [number, number, number]; size?: number | readonly [number, number, number]; colour?: THREE.ColorRepresentation} | null;
/** Many of one thing, in one draw: a beach of sandals, a shelf, grains, drops. `place(i)` says where each stands (null: nowhere). Never quite straight, never on a grid; keep the hero's own place empty in EVERY shot. `place` again in `at` to move them: `setField`. */
export const field = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], n: number, place: (i: number) => Place) => {const e = new THREE.InstancedMesh(g, m, n); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; setField(e, place); return e;};
export const setField = (e: THREE.InstancedMesh, place: (i: number) => Place) => {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < e.count; i++) {const o = place(i); if (!o) {e.setMatrixAt(i, m.makeScale(0, 0, 0)); continue;} const k = o.size ?? 1; if (typeof k === 'number') s.setScalar(k); else s.set(...k); e.setMatrixAt(i, m.compose(p.set(...o.at), q.setFromEuler(r.set(...(o.turn ?? [0, 0, 0]))), s)); if (o.colour !== undefined) e.setColorAt(i, c.set(o.colour));}
  e.instanceMatrix.needsUpdate = true; if (e.instanceColor) e.instanceColor.needsUpdate = true;
};
