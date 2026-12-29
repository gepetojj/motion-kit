import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {stand} from '../src/kit/stand.ts';
const seen = (e, s, aspect) => {const c = new THREE.PerspectiveCamera(s.fov, aspect, 0.1, 500); c.position.set(...s.pos); c.lookAt(...s.look); if (s.roll) c.rotateZ((s.roll * Math.PI) / 180); c.updateMatrixWorld(); e.updateMatrixWorld(true); const w = e.geometry.parameters.width / 2, p = (x) => new THREE.Vector3(x, 0, 0).applyMatrix4(e.matrixWorld).project(c); return [p(-w), p(0), p(w)].map((v) => [(v.x + 1) / 2, (1 - v.y) / 2]);};
test('a caption stands where the picture wants it, level and as wide as asked, from any camera, also inside a moved group', () => {
  for (const s of [{pos: [3, 9, 20], look: [0, 2, 0], fov: 30}, {pos: [-8, 2, 5], look: [1, 4, -3], fov: 45, roll: 4}]) for (const inside of [false, true]) {
    const e = new THREE.Mesh(new THREE.PlaneGeometry(7, 2)), g = new THREE.Group(); if (inside) {g.position.set(4, 1, 2); g.rotation.set(0.3, 1, 0); g.scale.setScalar(2);} g.add(e);
    stand(e, s, 9 / 16, {x: 0.45, y: 0.25, depth: 12, width: 0.8}); const [a, m, b] = seen(e, s, 9 / 16), near = (p, q) => assert.ok(Math.abs(p - q) < 1e-4, `${p} ${q}`);
    near(m[0], 0.45); near(m[1], 0.25); near(a[1], 0.25); near(b[0] - a[0], 0.8);
  }
});
