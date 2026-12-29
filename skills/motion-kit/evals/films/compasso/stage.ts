// "O círculo de oito": a pilates class is eight mats laid like a circle drawn with a compass. One rolls itself up and leaves; the compass draws up to the gap and
// waits; the phone offers the place; another mat rolls in; the compass closes the circle, which is the mark. One late sun, one floor.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {bez, clamp, decay, IO, lerp} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {hash, keyLight, loadFaces, mix, noise, normals, paint, room, turned, words, type V3} from '../kit/matter';
import {card, face, pen} from '../kit/panel';
import {FULL, H, INNER, L, mat, W} from './mat';
import {ACCEPT, CLOSE, DURATION, FLY, LAND, NAME, OFFER, RISE, ROLL, S2, S3, S4, S5, SLEEP} from './timing';

const F = 'Quick', C = {paper: '#F6F1E8', green: '#1F3D36', ink: '#0f2e28', coral: '#FF6B4A'}, RING = 10.35, FROM = 15, WAIT = 345, rad = Math.PI / 180;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), out = (u: number) => 1 - (1 - clamp(u)) ** 3;
const PULL = bez(0.45, 0.02, 0.3, 1); // lib clerk-agent-metrics: pull-back 1737-2151 has a long soft landing; the soft start is ours, because the shot is already moving
/** Floor coordinates of the second half of the film, seen from -z: right, away, up. */
const E = (r: number, u: number, h = 0): V3 => [-r, h, u];
/** Camera round a point: `az` 0 = from the near side, positive = from the right; `el` degrees above the floor. */
const camE = (look: V3, dist: number, az: number, el: number, fov: number, aperture: number, roll = 0): Shot => {const c = Math.cos(el * rad); return {pos: E(look[0] + dist * c * Math.sin(az * rad), look[1] - dist * c * Math.cos(az * rad), look[2] + dist * Math.sin(el * rad)), look: E(...look), fov, aperture, roll};};
const BOX: V3 = [19.4, -9.6, 1.5], PS = 0.2; // the box with the phone: right, away, height; phone scale

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  await loadFaces([{family: F, file: 'fonts/quicksand.woff2', weight: '300 700'}]);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9dfcf');
  room(renderer, scene, new THREE.Color(0.62, 0.55, 0.46), [[[5, 4.2, 3.2], 9, 12, [-14, 7, -6]], [[2.2, 2.3, 2.4], 12, 5, [6, 14, 8]], [[0.1, 0.13, 0.12], 16, 4, [8, -3, -12]]], 0.38);

  // ---- floor: pale oak boards, washed to the brand's off-white
  const boards = (relief: boolean) => {const S = 2048, n = 14, t = paint(S, S, (c) => {const bw = S / n; for (let i = 0; i < n; i++) {const cut = Math.floor(hash(i, 3) * S); for (const [k, y0] of [[0, cut - S], [1, cut]] as const) {const v = hash(i, 11 + k), g = 236 + 13 * v; c.fillStyle = relief ? '#fff' : `rgb(${g + 4},${g - 5 - 5 * v},${g - 20 - 9 * v})`; c.fillRect(i * bw, y0, bw, S);
    for (let q = 0; q < 26; q++) {const x = i * bw + hash(i * 31 + k, q) * bw, wob = 5 * hash(q, i + 7); c.strokeStyle = relief ? `rgba(0,0,0,${0.05 + 0.1 * hash(q, i)})` : `rgba(150,112,70,${0.03 + 0.1 * hash(q, i)})`; c.lineWidth = 1 + 3 * hash(i, q + 90); c.beginPath(); for (let y = 0; y <= S; y += 32) c.lineTo(clamp(x + wob * Math.sin(y / (90 + 60 * hash(q, 4)) + q), i * bw + 2, (i + 1) * bw - 2), y0 + y); c.stroke();}
    c.fillStyle = relief ? '#000' : 'rgba(92,66,40,.75)'; c.fillRect(i * bw, y0, bw, 3);} c.fillStyle = relief ? '#000' : 'rgba(92,66,40,.75)'; c.fillRect(i * bw, 0, 3, S);}}, !relief); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.anisotropy = 16; return t;};
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({map: boards(false), bumpMap: boards(true), bumpScale: 1.2, roughness: 0.62, roughnessMap: noise(512, 0.7, 1, 0.2, [18, 18])})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---- mats
  const foamN = normals(512, (x, y) => {const u = x * 16, v = y * 16, a = (u + v) % 1, b = (u - v + 16) % 1; return 0.55 * Math.min(1, 5 * Math.min(a, 1 - a, b, 1 - b)) + 0.4 * hash(Math.floor(x * 256), Math.floor(y * 256));}, 4.5); foamN.repeat.set(9, 3);
  const top = (base: string, draw?: (p: ReturnType<typeof pen>, c: CanvasRenderingContext2D) => void) => {const k = 260, t = paint(L * k, W * k, (c) => {c.fillStyle = base; c.fillRect(0, 0, L * k, W * k); draw?.(pen(c, k, F), c);}); t.anisotropy = 16; return new THREE.MeshPhysicalMaterial({map: t, normalMap: foamN, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.8, sheen: 0.08, sheenRoughness: 0.5, sheenColor: new THREE.Color('#cfe9df')});};
  const under = (c: string) => new THREE.MeshStandardMaterial({color: c, roughness: 0.85, normalMap: foamN, normalScale: new THREE.Vector2(1.2, 1.2)}), GT = '#24493f', gB = under('#3d6e60'), cB = under('#ffa48d');
  const seam = (p: ReturnType<typeof pen>, col: string) => p.box(0.14, 0.14, L - 0.28, W - 0.28, 0.22, undefined, col, 0.018);
  const print = (s: string) => (p: ReturnType<typeof pen>) => {seam(p, 'rgba(246,241,232,.35)'); p.text(L / 2, W / 2 + 0.44, s, {size: 1.36, weight: 700, colour: C.paper, align: 'center', track: -0.03});};
  const ring = new THREE.Group(); scene.add(ring);
  for (let i = 1; i < 8; i++) {const m = mat(ring, top(GT, (p, c) => {seam(p, 'rgba(246,241,232,.3)'); c.save(); c.translate(0.62 * 260, (W / 2) * 260); c.rotate(Math.PI / 2); p.text(0, 0.17, String(i), {size: 0.5, weight: 700, align: 'center', colour: 'rgba(246,241,232,.6)'}); c.restore();}), gB, true); m.group.rotation.y = -i * 45 * rad;}
  const livia = mat(ring, top(GT, print('Lívia')), gB, false), otavio = mat(ring, top('#ff5c4c', print('Otávio')), cB, true);
  const blob = paint(128, 64, (c) => {const d = c.createImageData(128, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {const u = (x - 63.5) / 64, v = Math.max(0, Math.abs((y - 31.5) / 32) - 0.72) / 0.28, o = (y * 128 + x) * 4; d.data[o] = 52; d.data[o + 1] = 34; d.data[o + 2] = 20; d.data[o + 3] = 255 * Math.exp(-u * u * 7) * (1 - v * v);} c.putImageData(d, 0, 0);});
  const touch = [0, 1].map(() => {const e = new THREE.Mesh(new THREE.PlaneGeometry(1.7, W + 0.5), new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5})); e.rotation.x = -Math.PI / 2; e.position.y = 0.016; scene.add(e); return e;}); // contact shadow under a roll
  // ---- the empty place, taped on the floor
  const dash = face(scene, L + 0.2, W + 0.2, [0, 0, 0], F, (p, w, h) => {const c = document.createElement('canvas'); void c; p.box(0.1, 0.1, w - 0.2, h - 0.2, RCORNER, 'rgba(255,107,74,.26)', C.coral, 0.1);}, 0.12, 160, false); dash.rotation.x = -Math.PI / 2; dash.position.set(INNER + L / 2, 0.012, 0);

  // ---- the compass: a drafting instrument as tall as a person, needle at the centre, coral lead on the circle
  const lacquer = new THREE.MeshPhysicalMaterial({color: '#23473e', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2}), steel = new THREE.MeshStandardMaterial({color: '#d8d2c6', metalness: 1, roughness: 0.28, roughnessMap: noise(256, 0.6, 1, 0.3, [2, 6])}), lead = new THREE.MeshPhysicalMaterial({color: C.coral, roughness: 0.45, clearcoat: 0.3});
  const comp = new THREE.Group(); scene.add(comp); const LEG = 11.6;
  const part = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D, y = 0) => {const e = new THREE.Mesh(g, m); e.position.y = y; e.castShadow = e.receiveShadow = true; p.add(e); return e;};
  const leg = (draws: boolean) => {const g = new THREE.Group(); comp.add(g); const up = part(new RoundedBoxGeometry(0.5, 6.9, 0.42, 4, 0.12), lacquer, g, LEG - 3.6); up.scale.x = 0.95; part(new THREE.CylinderGeometry(0.2, 0.17, 3.2, 28), steel, g, 3.2); part(new THREE.CylinderGeometry(0.31, 0.31, 0.5, 28), steel, g, 4.55);
    if (draws) {part(new THREE.CylinderGeometry(0.27, 0.27, 0.95, 28), steel, g, 1.75); part(new THREE.CylinderGeometry(0.14, 0.14, 1, 6), lead, g, 1.02); part(new THREE.CylinderGeometry(0.14, 0.02, 0.5, 6), lead, g, 0.27); const k = part(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 24), steel, g, 1.75); k.rotation.x = Math.PI / 2; k.position.z = 0.42;}
    else {part(new THREE.CylinderGeometry(0.17, 0.1, 0.6, 28), steel, g, 1.4); part(new THREE.CylinderGeometry(0.07, 0.012, 1.15, 16), steel, g, 0.56);} return g;};
  const legN = leg(false), legP = leg(true);
  const hub = new THREE.Group(); comp.add(hub); for (const [r, d, m] of [[0.78, 0.5, lacquer], [0.62, 0.66, steel], [0.24, 0.84, steel]] as const) {const e = part(new THREE.CylinderGeometry(r, r, d, 48), m, hub); e.rotation.x = Math.PI / 2;}
  part(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 32), steel, hub, 0.95); const grip = part(turned([[0, 0], [0.2, 0], [0.24, 0.08], [0.24, 1.3], [0.2, 1.38], [0, 1.38]]), steel, hub, 1.2); grip.rotation.x = -Math.PI / 2; for (let i = 0; i < 9; i++) part(new THREE.TorusGeometry(0.242, 0.018, 8, 36), steel, hub, 1.36 + i * 0.13).rotation.x = Math.PI / 2;
  part(turned([[0, 0], [0.84, 0], [0.9, 0.06], [0.9, 0.24], [0.8, 0.32], [0, 0.34]]), new THREE.MeshPhysicalMaterial({color: '#ff5c4c', roughness: 0.5, clearcoat: 0.3}), hub, 2.55).rotation.x = -Math.PI / 2; // the knob: seen from above, the dot at the centre of the mark
  const spread = (d: number) => {const k = Math.asin(d / 2 / LEG); legN.rotation.z = -k; legP.rotation.z = k; legP.position.x = d; hub.position.set(d / 2, LEG * Math.cos(k), 0);};
  const Y = new THREE.Vector3(0, 1, 0), LEAN = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(...E(-9.9, -6.2, 43.8)).normalize()); // seen from the last camera it is only its round head
  const SEG = 720, arcG = new THREE.RingGeometry(RING - 0.11, RING + 0.11, SEG, 1); const arc = new THREE.Mesh(arcG, new THREE.MeshStandardMaterial({color: '#ff5c4c', emissive: '#ff4a3a', emissiveIntensity: 0.2, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3})); arc.rotation.set(-Math.PI / 2, 0, FROM * rad); arc.position.y = 0.02; arc.receiveShadow = true; scene.add(arc);

  // ---- the box, the tea and the phone nobody touches
  const eg = (at: V3, turn = 0) => {const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)).setPosition(...E(...at)); if (turn) g.matrix.multiply(new THREE.Matrix4().makeRotationZ(turn)); scene.add(g); return g;};
  const oak = noise(512, 0.55, 1, 0.3, [1, 6]), grainT = paint(1024, 1024, (c) => {c.fillStyle = '#c49a6c'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 260; i++) {const y0 = hash(i, 61) * 1024, a = 3 + 16 * hash(i, 62), k = 1 + Math.floor(3 * hash(i, 63)); c.strokeStyle = hash(i, 64) > 0.4 ? `rgba(112,68,32,${0.08 + 0.22 * hash(i, 65)})` : `rgba(255,226,184,${0.1 + 0.2 * hash(i, 66)})`; c.lineWidth = 1 + 5 * hash(i, 67) ** 2; c.beginPath(); for (let x = 0; x <= 1024; x += 16) c.lineTo(x, y0 + a * Math.sin((x / 1024) * 6.283 * k + i * 0.02)); c.stroke();}}), wood = new THREE.MeshPhysicalMaterial({color: '#fff', map: grainT, roughness: 0.55, roughnessMap: oak, bumpMap: oak, bumpScale: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5}), box = new THREE.Mesh(new RoundedBoxGeometry(5.8, BOX[2], 2.8, 4, 0.1), wood); box.position.set(...E(BOX[0], BOX[1], BOX[2] / 2)); box.castShadow = box.receiveShadow = true; scene.add(box);
  const boxText = new THREE.Group(); boxText.position.set(...E(BOX[0], BOX[1] - 1.4, 0.74)); boxText.rotation.y = Math.PI; scene.add(boxText); const said = words(boxText, ['Renata, a dona,', 'nem tocou no celular.'], 0.52, [0, -0.02, 0], {family: F, weight: 700, colour: C.ink, glow: 0, track: -0.02});
  const clay = new THREE.MeshPhysicalMaterial({color: '#efe6d6', roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide}), mug = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.37, 0.05], [0.4, 0.75], [0.37, 0.77], [0.345, 0.72], [0.32, 0.1], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 56), clay); mug.position.set(...E(BOX[0] + 1.7, BOX[1] + 0.25, BOX[2])); mug.castShadow = mug.receiveShadow = true; scene.add(mug);
  const ear = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.05, 14, 40), clay); ear.position.set(-0.45, 0.4, 0); mug.add(ear); ear.castShadow = true; const tea = new THREE.Mesh(new THREE.CircleGeometry(0.35, 48), new THREE.MeshPhysicalMaterial({color: '#7a3a14', roughness: 0.08, clearcoat: 1})); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.62; mug.add(tea);

  const PW = 4.3, PH = 8.9, ph = eg([BOX[0] - 0.55, BOX[1] + 0.05, BOX[2] + 0.095], 0.1); ph.matrix.scale(new THREE.Vector3(PS, PS, PS)); const x = (v: number) => v - PW / 2, y = (v: number) => PH / 2 - v;
  card(ph, PW + 0.34, PH + 0.34, 0.46, [0, 0, -0.012], new THREE.MeshPhysicalMaterial({color: '#16302a', roughness: 0.35, metalness: 0.4, clearcoat: 0.6}), 0.72, 0.09);
  const glassM = new THREE.MeshStandardMaterial({color: '#fbf7ef', emissive: '#fff6e8', emissiveIntensity: 0.4, roughness: 0.6}), glass = card(ph, PW, PH, 0.03, [0, 0, 0.012], glassM, 0.58, 0.01); glass.castShadow = false; const on = new THREE.Group(), nightC = new THREE.Color('#0b1513'); ph.add(on);
  const ui = (w: number, h: number, at: V3, draw: (p: ReturnType<typeof pen>) => void, parent: THREE.Object3D = on) => {const e = face(parent, w, h, at, F, draw, 0, 230), m = e.material; (e as THREE.Mesh).material = new THREE.MeshLambertMaterial({map: m.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}); return e;}, D = '#24443c';
  ui(PW, PH, [0, 0, 0.012], (p) => {p.text(0.4, 1.32, 'Quinta, 18:00', {size: 0.56, weight: 700, colour: C.ink, track: -0.02}); p.line(0.4, 1.68, PW - 0.4, 1.68, 'rgba(31,61,54,.14)', 0.015);
    p.text(0.4, 5.74, 'Lista de espera', {size: 0.31, weight: 700, colour: D}); p.box(0.3, 7.82, PW - 0.6, 0.72, 0.24, 'rgba(31,61,54,.08)'); p.text(0.6, 8.29, 'Marina', {size: 0.32, weight: 700, colour: D}); p.text(PW - 0.55, 8.28, '2ª da lista', {size: 0.29, weight: 700, colour: D, align: 'right'}); p.box(PW / 2 - 0.55, PH - 0.2, 1.1, 0.06, 0.03, 'rgba(31,61,54,.35)');});
  const clocks = ['17:42', '17:43', '17:44'].map((s) => ui(1.4, 0.5, [x(0.92), y(0.5), 0.012], (p) => p.text(0.2, 0.36, s, {size: 0.36, weight: 700, colour: C.ink}))), counts = ['7 de 8', '8 de 8'].map((s) => ui(1.4, 0.6, [0, y(3.7), 0.02], (p) => p.text(0.7, 0.42, s, {size: 0.42, weight: 700, colour: C.ink, align: 'center', track: -0.02})));
  // eight small mats, raised from the glass: the same circle
  const petal = new THREE.MeshPhysicalMaterial({color: GT, roughness: 0.75, clearcoat: 0.15}), hot = new THREE.MeshPhysicalMaterial({color: C.coral, roughness: 0.45, clearcoat: 0.4, emissive: C.coral, emissiveIntensity: 0.15}), P0: V3 = [0, y(3.7), 0.16], pr = 1.32; for (let i = 0; i < 8; i++) {const a = Math.PI + i * 45 * rad, at: V3 = [pr * Math.cos(a), P0[1] + pr * Math.sin(a), 0.16]; if (i) card(on, 0.86, 0.4, 0.14, at, petal, 0.1, 0.03).rotation.z = a; else ui(0.94, 0.48, [at[0], at[1], 0.012], (p) => p.box(0.04, 0.04, 0.86, 0.4, 0.1, 'rgba(255,107,74,.15)', C.coral, 0.03));}
  const fly = card(on, 0.86, 0.4, 0.14, [0, 0, 0], hot, 0.1, 0.03);
  // Otávio's row: a card that lifts when he answers
  const row = new THREE.Group(); on.add(row); const rowM = new THREE.MeshPhysicalMaterial({color: '#fffdf8', roughness: 0.55, clearcoat: 0.2, emissive: '#fff6e8', emissiveIntensity: 0.3}); card(row, PW - 0.6, 1.56, 0.14, [0, 0, 0], rowM, 0.28, 0.04);
  const rp = (draw: (p: ReturnType<typeof pen>) => void) => ui(PW - 0.6, 1.56, [0, 0, 0], draw, row); rp((p) => {p.text(0.3, 0.52, 'Otávio', {size: 0.44, weight: 700, colour: C.ink, track: -0.02});}); const st = [rp((p) => p.text(0.3, 0.92, '1º da lista', {size: 0.28, weight: 700, colour: D})), rp((p) => p.text(0.3, 0.92, 'Vaga oferecida', {size: 0.3, weight: 700, colour: '#d9482a'})), rp((p) => p.text(0.3, 0.92, 'Aceitou às 17:44', {size: 0.3, weight: 700, colour: C.ink}))];
  rp((p) => {p.dot(0.4, 1.2, 0.095, C.green); p.line(0.36, 1.2, 0.39, 1.235, '#fff', 0.025); p.line(0.39, 1.235, 0.445, 1.165, '#fff', 0.025); p.text(0.6, 1.28, 'Mensalidade em dia', {size: 0.275, weight: 700, colour: D});});
  // ---- the studio, always out of focus: wall bars, balls, a bench
  const wall = new THREE.MeshStandardMaterial({color: '#efe6d8', roughness: 0.95}), ballG = new THREE.MeshPhysicalMaterial({color: '#2c564b', roughness: 0.5, clearcoat: 0.25}), ballC = new THREE.MeshPhysicalMaterial({color: '#e8dcc6', roughness: 0.5, clearcoat: 0.25});
  for (const s of [-1, 1]) {const w = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), wall); w.position.set(0, 30, s * 34); w.rotation.y = s > 0 ? Math.PI : 0; w.receiveShadow = true; scene.add(w); for (const bx of [-22, -13, 5, 14]) {for (const e of [-3.6, 3.6]) {const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 15, 1), wood); m.position.set(bx + e, 7.5, s * 33); scene.add(m);} for (let i = 0; i < 11; i++) {const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7.2, 12), wood); m.rotation.z = Math.PI / 2; m.position.set(bx, 1.5 + i * 1.25, s * 32.5); scene.add(m);}}}
  for (const s of [-1, 1]) {const w = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), wall); w.position.set(s * 46, 30, 0); w.rotation.y = -s * Math.PI / 2; w.receiveShadow = true; scene.add(w);}
  for (const [bx, bz, r, m] of [[-9, -24, 2.3, ballG], [-3.5, -26, 1.6, ballC], [21, -23, 1.9, ballC], [13, 23, 2.4, ballG], [7.4, 25, 1.7, ballC], [-20, 22, 2, ballG], [-31, 4, 2.3, ballC], [-33, -4, 1.9, ballG]] as [number, number, number, THREE.Material][]) {const b = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); b.position.set(bx, r, bz); b.castShadow = b.receiveShadow = true; scene.add(b);}

  // ---- words on the floor
  const fF = new THREE.Group(); fF.rotation.x = -Math.PI / 2; scene.add(fF); const ink = {family: F, weight: 700, colour: C.ink, glow: 0, track: -0.03, align: 'left' as const};
  const when = words(fF, ['Quinta, 17:42'], 0.74, [INNER + 0.05, -W / 2 - 0.72, 0], ink), gone = words(fF, ['Lívia cancelou', 'a aula das 18:00.'], 0.86, [INNER + 0.1, 0, 0], {...ink, leading: 1.08, max: L - 0.35}); gone.position.x = INNER + L / 2;
  const fE = eg([0, 0, 0]), back = words(fE, ['17:44'], 0.74, [-INNER - L + 0.05, -W / 2 - 0.72, 0], ink);
  const name = words(fE, ['Compasso'], 3.8, [-30.6, 3.1, 0], ink), claim = words(fE, ['A aula cheia,', 'a mensalidade em dia.'], 1.58, [-29.95, -1.75, 0], {...ink, track: -0.02, leading: 1.18, weight: 600}), site = words(fE, ['compasso.app'], 1.35, [-29.6, -5.8, 0], {...ink, colour: '#e2492a', track: -0.01});

  for (const e of [when, gone, back, name, claim, said]) {e.material.roughness = 1; e.material.metalness = 1; e.material.envMapIntensity = 0; e.material.color.set('#07483f');}
  // ---- the sun through a window with a plant on the sill
  const sun = keyLight(scene, '#ffdcb0', 0.5), sky = new THREE.HemisphereLight('#fff3e2', '#cbb89c', 1.5), win = new THREE.Group(), dark = new THREE.MeshBasicMaterial({color: 0, side: THREE.DoubleSide, colorWrite: false, depthWrite: false}); const warm = new THREE.Color('#ffdcb0'), noon = new THREE.Color('#fff0e6'); sun.shadow.mapSize.set(3072, 3072); scene.add(sky, win);
  const bar = (w: number, h: number, bx: number, by: number) => {const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dark); e.position.set(bx, by, 0); e.castShadow = true; win.add(e);}; for (let i = -4; i <= 4; i++) bar(i % 2 ? 0.28 : 1.5, 80, i * 4.6, 0); for (let i = -4; i <= 4; i++) bar(80, 0.28, 0, i * 5.2 + 1);
  const leafS = new THREE.Shape(); leafS.moveTo(0, 0); leafS.quadraticCurveTo(0.75, 1.3, 0, 3.1); leafS.quadraticCurveTo(-0.75, 1.3, 0, 0); const leafG = new THREE.ShapeGeometry(leafS), leaves = Array.from({length: 22}, (_, i) => {const e = new THREE.Mesh(leafG, dark); e.castShadow = true; const side = i % 2 ? 1 : -1, k = Math.floor(i / 2) / 10; e.position.set(-7 + 5 * k, -8 + 11 * k, 0.3); e.userData.a = side * (1.25 - 0.55 * k) - 0.35; e.scale.setScalar(1.05 - 0.4 * k); win.add(e); return e;});

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    sun.color.copy(warm); const one = t < S2, two = t >= S2 && t < S3, three = t >= S3 && t < S4, four = t >= S4 && t < S5, five = t >= S5;
    // Lívia's mat: starts rolling, keeps its speed, leaves to the right. invented: speed 0.175 a frame, so that the sentence is uncovered at reading pace
    const q = Math.max(0, t - ROLL), run = 0.175 * (q < 14 ? (q * q) / 28 : q - 7); livia.group.visible = t < S2 + 24; livia.set(L - run);
    // Otávio's mat: comes in at speed and lands
    const go = seg(t, S4 - 2, LAND), trip = -3.7 + (L + 3.7) * (1 - (1 - go) ** 1.75); otavio.group.visible = t >= S4 - 2; const g = Math.max(0, t - LAND), hop = 0.75 * Math.exp(-g / 4.5) * Math.abs(Math.sin((Math.PI * g) / 8)); otavio.set(Math.min(L, trip) - hop); // the free edge slaps, jumps once and lies down
    touch.forEach((e, i) => {const a = i ? Math.min(L, trip) : L - run; e.visible = i ? four && a < L - 0.05 : t < S2 + 24 && run > 0.02; e.position.x = INNER + L - a; (e.material as THREE.MeshBasicMaterial).opacity = 0.62 * clamp((L - a) / 2);}); 
    dash.visible = !one; when.visible = gone.visible = one; back.visible = four || t >= S5 && t < RISE + 20; if (four) back.write(seg(t, LAND - 14, LAND));
    // the compass
    const a = t < S3 ? lerp(250, WAIT, IO(seg(t, S2 - 30, S3 - 12))) : lerp(WAIT, FROM + 360, IO(seg(t, RISE + 16, CLOSE))); const rest = IO(seg(t, CLOSE + 4, CLOSE + 32)); spread(lerp(RING, 0.56, rest)); comp.quaternion.setFromAxisAngle(Y, a * rad).premultiply(new THREE.Quaternion().slerpQuaternions(new THREE.Quaternion(), LEAN, rest)); // the circle is closed: the compass folds and rests at the centre of the mark
    arcG.setDrawRange(0, 6 * Math.round(SEG * clamp((a - FROM) / 360)));
    // the phone
    const off = seg(t, OFFER, OFFER + 6), yes = seg(t, ACCEPT, ACCEPT + 6), late = t >= ACCEPT, lift = off * (1 - yes) + 1.2 * yes * decay(t - ACCEPT - 6, 0.12); row.position.set(0, y(6.92), 0.17 + 0.2 * lift); clocks.forEach((e, i) => {e.visible = i === (t < OFFER + 14 ? 0 : late ? 2 : 1);});
    st.forEach((e, i) => {e.visible = i === (late ? 2 : t >= OFFER ? 1 : 0);}); const f = seg(t, FLY, FLY + 20), fe = IO(f), end: V3 = [-pr, P0[1], 0.16]; fly.visible = t >= OFFER - 4; const seat: V3 = [1.35, y(6.62), 0.34 + 0.2 * lift]; const p = mix(seat, end, fe); fly.position.set(p[0] - 0.5 * Math.sin(fe * Math.PI), p[1], p[2] + 1.1 * Math.sin(fe * Math.PI)); fly.rotation.z = lerp(0, Math.PI, fe); fly.scale.setScalar(lerp(0.62, 1, fe) * (t < ACCEPT ? out(seg(t, OFFER - 4, OFFER + 6)) : 1)); hot.emissiveIntensity = t < FLY ? 0.2 + 0.2 * Math.sin((t - OFFER) / 4) ** 2 : 0.15 + 0.5 * (f >= 1 ? decay(t - FLY - 20, 0.15) : 0);
    counts[0].visible = f < 1; counts[1].visible = f >= 1;
    const sleep = seg(t, SLEEP, SLEEP + 9); on.visible = sleep < 0.5; glassM.color.set('#fbf7ef').lerp(nightC, sleep); glassM.emissiveIntensity = 0.4 * (1 - sleep); glassM.roughness = lerp(lerp(0.6, 0.3, sleep), 0.95, seg(t, RISE - 2, RISE + 8)); glassM.envMapIntensity = 1 - 0.85 * seg(t, RISE - 2, RISE + 8); said.visible = five; said.write(seg(t, S5 - 2, S5 + 16));
    // the name
    name.visible = claim.visible = site.visible = t > NAME - 9; name.write(seg(t, NAME - 8, NAME + 12)); claim.write(seg(t, NAME + 10, NAME + 34)); site.write(seg(t, NAME + 36, NAME + 48));

    // one sun, low, from the same window; its place is cheated per shot
    const shine = (aim: V3, from: V3, power: number, amb: number, angle: number, pane: number) => {const s = 1.1; sun.target.position.set(...aim); sun.position.set(aim[0] + from[0] + lx * s, aim[1] + from[1] + ly * s, aim[2] + from[2] + lx * s * 0.4); sun.intensity = power; sun.angle = angle; sky.intensity = amb; win.position.set(aim[0] + from[0] * 0.5 , aim[1] + from[1] * 0.5, aim[2] + from[2] * 0.5); win.lookAt(aim[0] + from[0], aim[1] + from[1], aim[2] + from[2]); win.scale.setScalar(pane); win.rotateZ(0.06); win.translateX(-0.004 * t);
      leaves.forEach((e, i) => {e.rotation.z = -e.userData.a + 0.05 * Math.sin(t / 19 + i * 0.7);});};
    if (one) {const v = t / S2; shine([6.6, 0, 0], [-26, 21, -38], 4.7, 0.52, 0.5, 0.42); return camF([6.7 + 0.5 * v, -0.35, 0.1], lerp(11.8, 10.8, v), lerp(-17, -10, v), 35, 34, 0.17, 2);}
    if (two) {const v = seg(t, S2, S3); shine(E(-6, 0), [30, 20, -34], 4.7, 0.5, 0.6, 0.6); return camE([-8.2 + 0.2 * v, 1.7 - 0.1 * v, lerp(4.3, 2.1, v)], lerp(18, 12.6, v), lerp(-64, -56, v), lerp(6, 12, v), 42, 0.1, -2);}
    if (three) {const v = seg(t, S3, S4), k = IO(seg(t, ACCEPT - 6, ACCEPT + 22)); shine(E(BOX[0], BOX[1], BOX[2]), [20, 22, 24], 3.4, 0.7, 0.2, 0.16); return camE([BOX[0] - 0.55, BOX[1] + lerp(-0.06, 0.06, k), BOX[2] + 0.1], lerp(2.28, 2.1, v), lerp(24, 13, v), 54, 34, 0.028, 5);}
    if (four) {const v = seg(t, S4, S5); shine(E(-6.6, 0), [-24, 19, 36], 4.7, 0.52, 0.5, 0.42); const k = IO(seg(t, S4 + 12, LAND - 4)), rx = -(INNER + L) + Math.min(L, trip); return camE([lerp(Math.max(rx, -12.6), -6.5, k), lerp(-0.5, -0.35, k), lerp(0.55, 0.2, k)], lerp(4.4, lerp(10.4, 9.7, v), k), lerp(-10, -13, k), lerp(20, 34, k), 34, lerp(0.07, 0.15, k), -3);}
    const e = PULL(seg(t, RISE - 8, NAME + 6)), v = seg(t, S5, RISE), w = seg(t, NAME, DURATION); // the distance grows by a factor
    const dist = lerp(8.2, 7.6, v) * Math.exp(Math.log(44.5 / 7.6) * e) * (1 - 0.012 * w), h = clamp((dist - 7.6) / 36.9); sun.color.copy(warm).lerp(noon, e); shine(mix(E(BOX[0], BOX[1], 1), E(-8, 0), e), mix([-20, 20, 34], [26, 34, 34], e), 4.4, 0.75, lerp(0.42, 0.62, e), lerp(0.42, 0.95, e));
    return camE(mix([BOX[0] - 0.3, BOX[1], 1.35], [-9.9, -0.1, 0], h), dist, lerp(lerp(24, 17, v), 0, e), lerp(14, 82, e), 34, lerp(0.1, 0.3, e), lerp(3, 0, e));
  };
  return {scene, at};
};
const RCORNER = 0.34;
/** The same camera for the first shot, seen from +z: right, away, up. */
const camF = (look: V3, dist: number, az: number, el: number, fov: number, aperture: number, roll = 0): Shot => {const s = camE(look, dist, az, el, fov, aperture, roll), f = ([a, b, c]: V3): V3 => [-a, b, -c]; return {...s, pos: f(s.pos), look: f(s.look)};};
