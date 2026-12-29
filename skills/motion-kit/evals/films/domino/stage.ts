// The world: a trail of standing dominoes, one per service, that writes "farol" when seen from above. The lamp is the full stop of the name.
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {clamp, IO, key} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {CATCH, DURATION, GAP_SHOT, LEAN, NAME, RIGHT, RISE, SHOT2, SHOT3} from './timing';

const MAP = 2048;
const W = 2.5, H = 4.6, T = 0.62, GAP = 1.52; // a domino, and the distance from one to the next
type P = [number, number]; // x to the right, z towards the viewer; the baseline is z = 0, the x-height 24
const X = 24;
const line = (a: P, b: P): P[] => [a, b];
const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 90): P[] => Array.from({length: n + 1}, (_, i) => {
  const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cz - r * Math.sin(a)];});
// one entry per stroke, in the order a hand writes it
const STROKES: P[][] = [
  [...arc(12, -31, 7, 45, 180, 40), [5, 0]], line([-1.5, -X], [13, -X]), // f
  arc(31, -12, 12, 28, 332), line([43.5, -X - 0.5], [43.5, 0]), // a
  line([55, -X], [55, 0]), arc(64.5, -14.5, 9.2, 160, 48, 40), // r
  arc(87, -12, 12, 0, 356), // o
  line([108, -38], [108, 0]), // l
];
export const DOT: P = [117, -1.5];
export const CENTRE: P = [58, -18];

type Piece = {x: number; z: number; a: number; stroke: number};
const walk = (p: P[], stroke: number): Piece[] => {
  const seg = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), len = seg.reduce((s, v) => s + v, 0), n = Math.round(len / GAP), out: Piece[] = [];
  for (let k = 0; k <= n; k++) {
    let d = (len * k) / n, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const u = Math.min(1, d / seg[i]), a = p[i], b = p[i + 1];
    out.push({x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, a: Math.atan2(b[0] - a[0], b[1] - a[1]), stroke});
  }
  return out;
};
export const PIECES = STROKES.flatMap((s, i) => walk(s, i));

const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

// The hero stands at the foot of the "o", where the trail runs left to right for the viewer.
const O = PIECES.findIndex(p => p.stroke === 6), HERO = O + 36;

/** How far the hero leans, in degrees. It gives slowly, then faster, stops a hair before the next one, trembles, and is put back. */
export const lean = (t: number) => {
  if (t < LEAN) return 0;
  const fall = 9.5 * Math.pow(clamp((t - LEAN) / (CATCH - LEAN)), 2.6), held = t > CATCH ? 0.5 * Math.exp(-(t - CATCH) / 9) * Math.sin((t - CATCH) * 1.1) : 0;
  const back = IO(clamp((t - RIGHT + 26) / 26)), settle = t > RIGHT ? 1.6 * Math.exp(-(t - RIGHT) / 7) * Math.sin((t - RIGHT) / 2.4) : 0;
  return (fall + held) * (1 - back) - settle;
};

const mix = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u) as [number, number, number];
const hx = PIECES[HERO].x, hz = PIECES[HERO].z;
const near = (x: number, y: number, z: number): [number, number, number] => [hx + x, y, hz + z]; // relative to the hero

const noise = (size: number, lo: number, hi: number, grain: number) => { // speckle and slow clouds: a surface, not a fill
  let k = 7; const rnd = () => {k = (k * 16807) % 2147483647; return k / 2147483647;};
  const g = Array.from({length: 33 * 33}, rnd), at = (x: number, y: number) => {const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, c = (a: number, b: number) => g[((b % 32) * 33) + (a % 32)];
    return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v;};
  const t = tex(size, size, c => {const d = c.createImageData(size, size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * 32, v = (y / size) * 32, n = 0.5 * at(u / 4, v / 4) + 0.3 * at(u, v) + 0.2 * at(u * 3, v * 3), w = 255 * (lo + (hi - lo) * (n * (1 - grain) + rnd() * grain)), o = (y * size + x) * 4;
    d.data[o] = d.data[o + 1] = d.data[o + 2] = w; d.data[o + 3] = 255;} c.putImageData(d, 0, 0);});
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
};

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  const face = await new FontFace('Bricolage', `url(${staticFile('fonts/bricolage.woff2')})`, {weight: '200 800'}).load(); document.fonts.add(face);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#01030a'); scene.fog = new THREE.FogExp2('#02050e', 0.006);
  // what the glaze reflects: a dark room with one long cool window and a faint warm one
  const room = new THREE.Scene(), pane = (c: THREE.Color, w: number, h: number, x: number, y: number, z: number) => {const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide}));
    e.position.set(x, y, z); e.lookAt(0, 0, 0); room.add(e);};
  room.background = new THREE.Color(0.006, 0.01, 0.022); pane(new THREE.Color(0.5, 0.9, 2.2), 30, 3, -6, 11, -14); pane(new THREE.Color(1.6, 0.9, 0.4), 4, 9, 18, 5, 4);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, 0.02).texture; scene.environmentIntensity = 0.55;

  const cloud = noise(1024, 0.35, 1, 0.35), fine = noise(512, 0, 1, 0.8), floorMap = cloud.clone(), floorBump = fine.clone();
  floorMap.repeat.set(9, 9); floorBump.repeat.set(70, 70);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({color: '#59637c', roughness: 0.95, roughnessMap: floorMap, bumpMap: floorBump, bumpScale: 1.2, metalness: 0.15, envMapIntensity: 0.25}));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const geo = new RoundedBoxGeometry(W, H, T, 2, 0.11); geo.translate(0, H / 2, 0);
  const speck = fine.clone(); speck.repeat.set(1.5, 1.5);
  const mat = new THREE.MeshPhysicalMaterial({color: '#efe7d6', roughness: 0.55, roughnessMap: cloud, bumpMap: speck, bumpScale: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.22});
  const all = new THREE.InstancedMesh(geo, mat, PIECES.length); all.castShadow = all.receiveShadow = true; all.frustumCulled = false; scene.add(all);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  PIECES.forEach((p, i) => {q.setFromAxisAngle(up, p.a + 0.05 * Math.sin(i * 12.9)); m.compose(new THREE.Vector3(p.x, i === HERO ? -50 : 0, p.z), q, one); all.setMatrixAt(i, m);});
  const hero = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Mesh(geo, mat.clone()), skin = body.material as THREE.MeshPhysicalMaterial; body.castShadow = body.receiveShadow = true;
  hero.position.set(hx, 0, hz); hero.rotation.y = PIECES[HERO].a; tilt.position.z = T / 2; body.position.z = -T / 2; tilt.add(body); hero.add(tilt); scene.add(hero);

  // words are painted on the floor: the light reveals them and the shadows cross them
  const paint = (s: string[], size: number, x: number, z: number, on: [number, number], color = '#fff6e4', align: 'left' | 'center' = 'left', glow = 0.16) => {
    const px = 150, pad = 30, probe = document.createElement('canvas').getContext('2d')!; probe.font = `700 ${px}px Bricolage`; probe.letterSpacing = '-4px';
    const w = Math.ceil(Math.max(...s.map(v => probe.measureText(v).width))) + pad * 2, lh = px * 1.12, h = Math.ceil(lh * s.length + pad * 2), k = size / px;
    const t = tex(w, h, c => {c.font = probe.font; c.letterSpacing = '-4px'; c.fillStyle = '#fff'; c.textAlign = align; s.forEach((v, i) => c.fillText(v, align === 'left' ? pad : w / 2, pad + px * 0.8 + i * lh));});
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshStandardMaterial({color, map: t, emissive: color, emissiveMap: t, emissiveIntensity: glow, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
    e.rotation.x = -Math.PI / 2; e.position.set(x + (align === 'left' ? (w * k) / 2 : 0), 0.02, z); e.receiveShadow = true; scene.add(e); return {e, on};
  };
  const words = [
    paint(['Algo vai cair', 'hoje.'], 3.7, hx - 9.5, hz + 9.2, [0, SHOT2]),
    paint(['pagamentos'], 1.05, hx - 0.9, hz + 3.1, [SHOT2, RISE + 30]), paint(['estoque'], 1.05, hx - 7.2, hz + 3.1, [SHOT2, RISE + 30]), paint(['entregas'], 1.05, hx + 6.6, hz + 3.1, [SHOT2, RISE + 30]),
    paint(['Visto 40 segundos', 'antes.'], 1.2, hx - 4.6, hz + 5.6, [SHOT3, RISE + 24], '#ffc56b'),
    paint(['Acha a falha antes', 'do efeito dominó.'], 7, 1, 18, [RISE + 24, 9999]),
  ];

  const lamp = new THREE.SpotLight('#ffd6a0', 1, 0, 0.3, 0.8, 1.1); lamp.castShadow = true; lamp.shadow.mapSize.set(MAP, MAP); lamp.shadow.bias = -0.0004; lamp.shadow.normalBias = 0.02;
  lamp.shadow.camera.near = 2; lamp.shadow.camera.far = 240; scene.add(lamp, lamp.target);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(2.1, 40, 24), new THREE.MeshBasicMaterial({color: new THREE.Color(9, 5.2, 1.8), fog: false})); scene.add(bulb);
  const rim = new THREE.DirectionalLight('#6f93ea', 0.22); rim.position.set(-40, 18, -70); scene.add(new THREE.HemisphereLight('#3b5da8', '#05070f', 0.12), rim);

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    tilt.rotation.x = (lean(t) * Math.PI) / 180;
    skin.color.set('#efe7d6').lerp(new THREE.Color('#ff8a12'), key(t, [[LEAN + 14, 0], [CATCH, 1], [RIGHT - 22, 1], [RIGHT, 0]]));
    skin.emissive.set('#ff6a00'); skin.emissiveIntensity = key(t, [[LEAN + 14, 0], [CATCH, 0.045], [RIGHT - 22, 0.045], [RIGHT, 0]]);
    words.forEach(({e, on}, i) => {e.visible = t >= on[0] && t < on[1]; if (!i) e.material.emissiveIntensity = key(t, [[6, 0], [40, 0.16]]);});
    const u = IO(clamp((t - RISE) / (NAME - RISE)));
    // the lamp: behind the row, low, so shadows fall towards the viewer; in the last shot it goes to its place, the full stop
    const swing = t < SHOT2 ? -30 + (t / SHOT2) * 52 : t < SHOT3 ? key(t, [[SHOT2, -46], [CATCH - 18, -8]]) : key(t, [[SHOT3, 7], [RISE, 10]]);
    const p = mix(near(swing, t < SHOT2 ? 12 : 11, t < SHOT2 ? -26 : -17), [DOT[0], 20, DOT[1]], u), aim = mix(near(t < SHOT2 ? -swing * 0.18 : 0, 0, t < SHOT2 ? 5 : 2), [48, 0, -4], u);
    lamp.position.set(p[0] + lx * (0.9 + u), p[1] + ly * (0.9 + u), p[2]); lamp.target.position.set(...aim);
    lamp.angle = (t < SHOT2 ? 0.52 : t < SHOT3 ? 0.4 : 0.42) * (1 - u) + 1.25 * u; const tight = t >= GAP_SHOT && t < SHOT3, late = clamp((t - NAME) / (DURATION - NAME));
    if (tight) lamp.position.set(hx + key(t, [[GAP_SHOT, -5], [CATCH, 0.6], [SHOT3, 1.6]]) + lx * 0.7, 7 + ly * 0.7, hz - 15);
    lamp.position.y -= 5 * late; lamp.intensity = (t < SHOT2 ? 330 * key(t, [[0, 0], [16, 1]]) : tight ? 60 : 200) * (1 - u) + 620 * u;
    bulb.position.set(DOT[0], 2.1, DOT[1]); bulb.scale.setScalar(Math.max(0.001, clamp((t - RISE - 20) / 30)));
    return shot(t);
  };
  return {scene, at};
};

const shot = (t: number): Shot => {
  if (t < SHOT2) {const u = t / SHOT2; return {pos: mix(near(-8, 10.5, 28), near(-4, 9.6, 26), u), look: mix(near(-1.5, 0, 5), near(0.5, 0, 5), u), fov: 38, aperture: 0.34, roll: -3};}
  if (t < GAP_SHOT) {const u = (t - SHOT2) / (GAP_SHOT - SHOT2); return {pos: mix(near(-7, 4.2, 11.5), near(-4.6, 3.8, 10.4), u), look: mix(near(0.6, 2.2, 0.6), near(0.9, 2.4, 0.6), u), fov: 34, aperture: 0.26, focus: 11.6 - u, roll: 2};}
  if (t < SHOT3) {const u = (t - GAP_SHOT) / (SHOT3 - GAP_SHOT); return {pos: mix(near(0.5, 5.5, 5.7), near(1.0, 5.2, 5), u), look: mix(near(0.95, 4.05, 1.1), near(1.1, 4.1, 1.1), u), fov: 27, aperture: 0.085, roll: -5};}
  const v = clamp((t - SHOT3) / (RISE - SHOT3)), a: Shot = {pos: mix(near(4, 10, 14), near(3, 9.6, 13.6), v), look: near(0.3, 2, 2.4), fov: 36, aperture: 0.24};
  const u = IO(clamp((t - RISE) / (NAME - RISE))), late = clamp((t - NAME + 20) / (DURATION - NAME + 20)) ** 1.5;
  return {pos: mix(a.pos, [CENTRE[0] - 1, 112 - 7 * late, CENTRE[1] + 66 - 4 * late], u), look: mix(a.look, [CENTRE[0] - 1, 0, CENTRE[1] + 15], u), fov: 34 + 8 * u, aperture: 0.24 + 0.6 * u, roll: 0};
};
