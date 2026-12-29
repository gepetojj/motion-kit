// The smallest complete stage: how `build`, matter, light, words and shots fit together. A technical example, not a look: replace every object, colour and
// position with your concept's. (A bench at dusk: a brass bell, a cord that knocks it, a lit window, engraved words.)
import * as THREE from 'three';
import {clamp, IO, key} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {blind, cord, hash, keyLight, litPanel, loadFaces, mix, noise, room, turned, words, type V3} from '../kit/matter';
import {CUT, DURATION, HIT} from './timing';

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  await loadFaces([{family: 'Film', file: 'fonts/inter.woff2', weight: '100 900'}]); // your brand's face
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0c0b');
  room(renderer, scene, new THREE.Color(0.02, 0.022, 0.02), [[[2.6, 1.6, 0.9], 9, 2, [-12, 6, 9]], [[0.4, 0.9, 0.8], 3, 16, [14, 0, 7]]], 1.3);
  // matter: every surface has uneven roughness and a fine bump
  const cloud = noise(1024, 0.3, 1, 0.25), wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), new THREE.MeshPhysicalMaterial({color: '#2f4a45', roughness: 0.6, roughnessMap: noise(1024, 0.3, 1, 0.25, [5, 8]), bumpMap: noise(512, 0, 1, 0.75, [22, 34]), bumpScale: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35}));
  wall.receiveShadow = true; scene.add(wall);
  const brass = new THREE.MeshStandardMaterial({color: '#d8a450', metalness: 1, roughness: 0.3, roughnessMap: cloud});
  const bell = new THREE.Mesh(turned([[0, 1.9], [0.25, 1.88], [0.3, 1.7], [0.9, 1.55], [1.5, 1.1], [1.8, 0.4], [2.1, 0.2], [2.12, 0.1], [2, 0.08]], 80), brass), hub = new THREE.Group(); bell.castShadow = bell.receiveShadow = true; hub.add(bell); hub.position.set(0, -1.6, 0.1); scene.add(hub);
  // the second, quieter layer: studs along the edge
  const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 20, 10), brass, 60), m = new THREE.Matrix4(); studs.castShadow = true; for (let i = 0; i < 60; i++) studs.setMatrixAt(i, m.makeTranslation(i % 2 ? 5.1 : -5.1, (i >> 1) * 0.9 - 13 + 0.05 * hash(i), 0.02)); scene.add(studs);
  const line = words(scene, ['One line', 'in the scene.'], 1.9, [0, 6.6, 0], {family: 'Film', max: 9});
  const panel = litPanel(scene, ['A lit window'], 'detail, 10:24', 7.6, 2, [0, 3, 0], 0.76, {centre: '#c9fff0', edge: '#5fc7ac', ink: '#06211b'}, brass, 'Film'), whip = cord(scene, '#e2603a');
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 24), new THREE.MeshPhysicalMaterial({color: '#e2603a', roughness: 0.35, roughnessMap: cloud, clearcoat: 0.6})); knob.castShadow = knob.receiveShadow = true; scene.add(knob);
  const sun = keyLight(scene, '#ffc48c'), slats = blind(scene), glow = new THREE.PointLight('#7fe8cc', 0, 30, 1.7); scene.add(glow, new THREE.HemisphereLight('#4f8a80', '#080a09', 0.35));

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    const from: V3 = [-21, 13, 20]; sun.position.set(from[0] + lx * 0.55, from[1] + ly * 0.55, from[2]); sun.intensity = 8; slats.position.set(from[0] * 0.55, from[1] * 0.55 + 0.004 * t, from[2] * 0.55); slats.lookAt(...from);
    const g = Math.max(0, t - HIT), on = key(t, [[HIT + 3, 0], [HIT + 6, 0.9], [HIT + 8, 0.4], [HIT + 12, 1]]); panel.lit(on); line.write(clamp((t - CUT) / 24)); glow.position.set(0, 3, 2); glow.intensity = 16 * on;
    hub.rotation.y = 0.12 * Math.exp(-g / 9) * Math.sin(g * 1.1) * (t > HIT ? 1 : 0); // the knock
    const u = clamp((t - HIT + 12) / 12) ** 3, tip = mix([7, -7, 6], [1.5, -2.7, 1.95], u), lag = 0.6 * Math.sin((t - 6) / 6) * (1 - 0.8 * u); knob.position.set(...tip); whip([tip, [tip[0] + 1.4, tip[1] - 0.8, tip[2] + 1], [6 + lag, -6 - lag, 3], [12, -5, 2]]);
    if (t < CUT) {const k = t / CUT; return {pos: mix([-5.2, -4.6, 7.4], [-4.2, -4, 6.4], k), look: [0.4, -1.8, 1], fov: 40, aperture: 0.15, roll: 4};} // close, from the side
    const k = IO(clamp((t - CUT) / (DURATION - CUT))); return {pos: mix([4, -2.4, 20], [3, -1.4, 19.4], k), look: [0, 1.7, 0], fov: 44, aperture: 0.2, roll: 1.5}; // the whole
  };
  return {scene, at};
};
