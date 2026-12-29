import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {field, heights, ribbon, slab} from '../src/kit/solid.ts';

const box = (g) => {g.computeBoundingBox(); return g.boundingBox;}, near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test('a slab lies between its two heights, as wide as its outline', () => {
  const b = box(slab([[-1, -3], [1, -3], [1, 3], [-1, 3]], 0.2, 0.6, 0.05)); near(b.min.y, 0.2); near(b.max.y, 0.6); near(b.max.x, 1); near(b.max.z, 3);
});
test('a ribbon follows its path, with the width and thickness given along it, and its normals point outwards', () => {
  const g = ribbon([[0, 0, 0], [0, 0, 5], [0, 0, 10]], {width: [[0, 1], [1, 1]], thick: [[0, 0.2], [1, 0.2]]}), b = box(g); near(b.max.x, 0.5); near(b.max.y, 0.1); near(b.max.z, 10);
  const p = g.attributes.position, n = g.attributes.normal; let out = 0; for (let i = 0; i < p.count; i++) if (p.getX(i) * n.getX(i) + p.getY(i) * n.getY(i) > 0) out++; assert.ok(out > p.count * 0.95);
});
test('heights tile: the left edge meets the right one, and the top the bottom', () => {
  const h = heights([[16, 0.9], [42, 0.5]]); for (const v of [0.13, 0.5, 0.77]) {near(h(0, v), h(1, v), 1e-9); near(h(v, 0), h(v, 1), 1e-9);}
  let step = 0; for (let i = 0; i < 2000; i++) step = Math.max(step, Math.abs(h(i / 2000, 0.3) - h((i + 1) / 2000, 0.3))); assert.ok(step < 0.05);
});
test('a field puts each copy where it is told, in its colour, and null leaves the place empty', () => {
  const m = field(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 3, (i) => (i === 1 ? null : {at: [i * 5, 0, 0], colour: '#ff0000'})), a = new THREE.Matrix4();
  m.getMatrixAt(2, a); assert.equal(a.elements[12], 10); m.getMatrixAt(1, a); assert.equal(a.determinant(), 0);
});
