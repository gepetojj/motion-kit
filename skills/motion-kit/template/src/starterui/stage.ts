// The smallest film of interface under a lens (references/interface.md): one screen as a slab, raised parts, one thing that travels, light as an event.
// A technical example, not a look: replace every colour, word, part and camera with your concept's. (A stock entry: a count lands, its state turns over.)
import * as THREE from 'three';
import {clamp, decay, lerp} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {keyLight, loadFaces, mix, noise, room, words, type V3} from '../kit/matter';
import {card, face, pool} from '../kit/panel';
import {CUT, DURATION, LAND, TURN} from './timing';

const F = 'Film', DIM = '#8fa39c', LINE = 'rgba(255,255,255,.1)'; // from your brand
/** Camera at `dist` from the point it looks at; `yaw` to the right, `pitch` from below (degrees). */
const cam = (look: V3, dist: number, yaw: number, pitch: number, fov: number, aperture: number, roll = 0): Shot => {const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180; return {pos: [look[0] + dist * Math.sin(y) * Math.cos(p), look[1] - dist * Math.sin(p), look[2] + dist * Math.cos(y) * Math.cos(p)], look, fov, aperture, roll};};

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  await loadFaces([{family: F, file: 'fonts/inter.woff2', weight: '100 900'}]);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070b0a');
  room(renderer, scene, new THREE.Color(0.011, 0.02, 0.018), [[[1.3, 2.2, 1.9], 16, 1.6, [-6, 13, 6]], [[0.3, 1.8, 1.3], 3, 14, [15, 0, 5]]], 1); // a long lamp above and one at the side draw the edges
  // three materials are enough: the screen, what is raised from it, and the accent
  const cloud = noise(1024, 0.78, 1, 0.35), glass = new THREE.MeshPhysicalMaterial({color: '#15211e', roughness: 0.72, roughnessMap: cloud, clearcoat: 0.3, clearcoatRoughness: 0.4}), raised = new THREE.MeshPhysicalMaterial({color: '#24352f', roughness: 0.5, roughnessMap: cloud, clearcoat: 0.6, clearcoatRoughness: 0.25}), accent = new THREE.MeshPhysicalMaterial({color: '#1fa883', roughness: 0.4, roughnessMap: cloud, clearcoat: 0.35, clearcoatRoughness: 0.4, emissive: '#12966f', emissiveIntensity: 0.4});
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshPhysicalMaterial({color: '#13211d', roughness: 0.92, roughnessMap: cloud})); wall.position.z = -1.3; wall.receiveShadow = true; scene.add(wall);

  // the screen: complete, with a header, labels, fields and quiet rows. Units: 1 = 100 px
  card(scene, 10, 11, 0.45, [0, 0, 0], glass);
  face(scene, 10, 11, [0, 0, 0], F, (p) => {p.text(0.7, 1.15, 'Delivery 318', {size: 0.56, weight: 700}); p.text(0.7, 1.7, 'Checked at dock 2', {size: 0.32, colour: DIM}); p.line(0, 2.25, 10, 2.25, LINE);
    p.text(0.7, 2.95, 'Quantity', {size: 0.32, colour: DIM}); p.box(0.7, 3.15, 8.6, 1.45, 0.28, 'rgba(255,255,255,.05)', LINE);
    ([['Product', 'Brown box 30 cm', 0.7, 5.3], ['Batch', 'B-0427', 5.15, 5.3], ['Supplier', 'North Paper Co.', 0.7, 7.05], ['Time', '08:40', 5.15, 7.05]] as const).forEach(([k, v, x, y]) => {p.text(x, y, k, {size: 0.32, colour: DIM}); p.box(x, y + 0.2, 4.15, 0.88, 0.22, 'rgba(255,255,255,.05)', LINE); p.text(x + 0.25, y + 0.78, v, {size: 0.38, weight: 600});}); p.line(0, 8.95, 10, 8.95, LINE);}, 0.35, 220);
  card(scene, 8.6, 1.15, 0.36, [0, -4.45, 0.36], accent, 0.4, 0.06); face(scene, 8.6, 1.15, [0, -4.45, 0.36], F, (p) => {p.text(4.3, 0.73, 'Put in stock', {size: 0.44, weight: 700, align: 'center'});}, 0.7);
  // its state is a tile with two sides
  const tile = new THREE.Group(); tile.position.set(2.85, 4.4, 0.2); scene.add(tile); const side = (s: string, dot: string, back: boolean) => {const g = new THREE.Group(); tile.add(g); if (back) g.rotation.x = Math.PI; card(g, 3.5, 0.9, 0.13, [0, 0, 0.13], back ? accent : raised, 0.42, 0.04); face(g, 3.5, 0.9, [0, 0, 0.14], F, (p) => {p.dot(0.5, 0.45, 0.12, dot); p.text(0.82, 0.57, s, {size: 0.33, weight: 700});}, 0.8, 320);}; side('At the dock', '#ffb547', false); side('In stock', '#ffffff', true);

  // the traveller, its halo, and the light of the turn
  const num = words(scene, ['1,250 pcs'], 0.95, [0, 0, 0], {family: F, weight: 700, track: -0.02, glow: 1}), W = (num.geometry as THREE.PlaneGeometry).parameters.width, HOME: V3 = [-4.05 + W / 2, 1.64, 0.06], halo = pool(scene, '#1fc79a', 7, 3, [0, 0, 0.05]);
  const waits = pool(scene, '#ff9d2e', 7, 3.2, [2.85, 4.4, 0.08]), flood = [pool(scene, '#0fae86', 40, 28, [-2, 3, -1.15]), pool(scene, '#d9b45a', 18, 10, [7, 7, -1.05])];
  const lamp = keyLight(scene, '#d6fff2', 0.7); scene.add(new THREE.HemisphereLight('#7fd6bf', '#07100d', 0.35));

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    const aim = (a: V3, d: V3, i: number) => {lamp.position.set(a[0] + d[0] + lx * 1.3, a[1] + d[1] + ly * 1.3, a[2] + d[2]); lamp.target.position.set(...a); lamp.intensity = i;};
    const v = clamp((t + 4) / (LAND + 4)), after = t >= LAND ? decay(t - LAND, 0.14) : 0; num.position.set(...mix([HOME[0] - 7, HOME[1] - 0.6, 0], HOME, 1 - (1 - v) ** 3)); num.position.z = lerp(1.9, HOME[2], v ** 4); num.material.emissiveIntensity = t < LAND ? 1.2 : 0.55 + 0.65 * after; halo.mesh.position.set(num.position.x, num.position.y, 0.05); halo.on(t < LAND ? 0.5 * v : after);
    const turn = clamp((t - TURN + 3) / 12), lit = clamp((t - TURN) / 6); tile.rotation.x = Math.PI * (1 - (1 - turn) ** 2.4); tile.position.z = 0.2 + 0.9 * Math.sin(turn * Math.PI);
    waits.on(t >= CUT && t < TURN ? 0.4 : 0); flood[0].on(0.3 + 1.2 * lit); flood[1].on(0.7 * lit);
    if (t < CUT) {aim([0, 0, 0], [-10, 14, 12], 2.4); return cam([-1.6, 0.4, 0.2], lerp(11.6, 10.4, t / CUT), lerp(-28, -20, t / CUT), 30, 38, 0.14, 5);} // close, from the left
    const k = (t - CUT) / (DURATION - CUT); aim([2, 3, 0], [9, 13, 11], 2.2); return cam([1.7, 4.1, 0.3], lerp(7.6, 6.8, k), lerp(28, 20, k), 34, 38, 0.13, -5); // macro, from the right
  };
  return {scene, at};
};
