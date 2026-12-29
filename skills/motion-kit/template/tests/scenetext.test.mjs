import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {focusOn, readScene} from '../src/kit/scenetext.ts';

const W = 1080, H = 1920;
const setup = () => {const scene = new THREE.Scene(), e = new THREE.Mesh(new THREE.PlaneGeometry(4, 1)); scene.add(e); e.userData.read = () => [{text: 'The colour hid', line: 'The colour hid', box: [-2, -0.5, 2, 0.5]}];
  const c = new THREE.PerspectiveCamera(40, W / H, 0.1, 100); c.position.set(0, 0, 14); c.lookAt(0, 0, 0); c.updateMatrixWorld(); return {scene, e, c, shot: {pos: [0, 0, 14], look: [0, 0, 0], fov: 40, aperture: 0.1}};};
const read = (o) => readScene(o.scene, o.c, o.shot, W, H);

test('a text on a plane is read where the picture shows it', () => {
  const [b] = read(setup()), k = H / (2 * 14 * Math.tan(Math.PI / 9));
  assert.equal(b.text, 'The colour hid'); assert.ok(Math.abs(b.w - 4 * k) < 2); assert.ok(Math.abs(b.x + b.w / 2 - W / 2) < 2); assert.ok(Math.abs(b.y + b.h / 2 - H / 2) < 2); assert.ok(b.soft < 0.001);
});
test('hidden, turned away or behind the camera, it is not read', () => {
  const a = setup(); a.e.visible = false; assert.equal(read(a).length, 0);
  const b = setup(); b.scene.visible = false; assert.equal(read(b).length, 0);
  const c = setup(); c.e.rotation.y = Math.PI; assert.equal(read(c).length, 0);
  const d = setup(); d.e.position.z = 20; assert.equal(read(d).length, 0);
});
test('focus elsewhere makes it soft, and focusOn makes it sharp', () => {
  const o = setup(); o.shot.focus = 6; assert.ok(read(o)[0].soft > 0.06);
  o.shot = focusOn(o.e, o.shot); assert.ok(Math.abs(o.shot.focus - 14) < 1e-6); assert.ok(read(o)[0].soft < 0.001);
});
