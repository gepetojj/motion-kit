// The world: a telephone switchboard in a closed shop at night. Customers are lamps that call. Cords plug themselves in: answering and connecting are the
// same gesture, and the contact makes a spark. Only the last shot shows who holds the cords: the brand's mark, whose eight rays they are.
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {clamp, IO, key} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {DURATION, HIT, HITA, HITB, HITC, MSG, NAME, PRESS, REPLY, RING, SHOT2, SHOT3, SHOT4, SHOT5, SHOT6} from './timing';

type V3 = [number, number, number];
const V = THREE.Vector3, P = 1.6; // distance between two stations
const hash = (x: number, y: number) => {let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;};
const mix = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u) as V3;
const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const t = new THREE.CanvasTexture(e); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;};
const noise = (size: number, lo: number, hi: number, grain: number) => {
  const at = (x: number, y: number) => {const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, c = (a: number, b: number) => hash(a % 32, b % 32); return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v;};
  const t = canvas(size, size, c => {const d = c.createImageData(size, size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {const u = (x / size) * 32, v = (y / size) * 32,
    n = 0.5 * at(u / 4, v / 4) + 0.3 * at(u, v) + 0.2 * at(u * 3, v * 3), w = 255 * (lo + (hi - lo) * (n * (1 - grain) + hash(x, y + 999) * grain)), o = (y * size + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = w; d.data[o + 3] = 255;} c.putImageData(d, 0, 0);}, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;};

const AMBER = new THREE.Color(1, 0.42, 0.07), VIOLET = new THREE.Color(0.2, 0.13, 1), OFF = new THREE.Color(0.012, 0.01, 0.014);
/** The call: a lamp that breathes in and goes out, like an old incandescent one. */
const blink = (t: number, period = 17) => {const u = (((t % period) + period) % period) / period; return u < 0.55 ? Math.min(1, u / 0.12) : Math.max(0, 1 - (u - 0.55) / 0.2);};
const flash = (t: number, at: number) => t < at ? 0 : Math.exp(-(t - at) / 2.6);

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  for (const [n, f, w] of [['RedHat', 'redhat.woff2', '300 900'], ['Clash', 'clash.ttf', '200 700']]) document.fonts.add(await new FontFace(n, `url(${staticFile('fonts/' + f)})`, {weight: w}).load());
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050409');
  const room = new THREE.Scene(), pane = (c: THREE.Color, w: number, h: number, p: V3) => {const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide})); e.position.set(...p); e.lookAt(0, 0, 0); room.add(e);};
  room.background = new THREE.Color(0.012, 0.01, 0.022); for (let i = 0; i < 5; i++) pane(new THREE.Color(2.6, 1.5, 0.75), 9, 0.7, [-12, 3 + i * 1.7, 9]); pane(new THREE.Color(0.5, 0.42, 2), 3, 16, [14, 0, 7]);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.015).texture; scene.environmentIntensity = 1.5;

  const cloud = noise(1024, 0.3, 1, 0.25), fine = noise(512, 0, 1, 0.75); const pr = cloud.clone(), pb = fine.clone(); pr.repeat.set(5, 9); pb.repeat.set(26, 46);
  const enamel = new THREE.MeshPhysicalMaterial({color: '#3a3360', roughness: 0.58, roughnessMap: pr, bumpMap: pb, bumpScale: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.7});
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 160), enamel); wall.receiveShadow = true; scene.add(wall);
  const nickel = new THREE.MeshStandardMaterial({color: '#d9cdb8', metalness: 1, roughness: 0.27, roughnessMap: cloud}), brass = new THREE.MeshStandardMaterial({color: '#d8a450', metalness: 1, roughness: 0.3, roughnessMap: cloud});
  const dark = new THREE.MeshStandardMaterial({color: '#07060a', roughness: 0.8}), bake = new THREE.MeshPhysicalMaterial({color: '#13101c', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.15});
  // braided cord: two families of threads crossing
  const braid = canvas(256, 256, c => {c.fillStyle = '#555'; c.fillRect(0, 0, 256, 256); for (let i = -8; i < 16; i++) for (const s of [1, -1]) for (let k = 0; k < 8; k++) {if ((k + i) % 2 === (s > 0 ? 0 : 1)) continue;
    c.save(); c.translate(i * 32 + (s > 0 ? k * 32 : 256 - k * 32), k * 32 + 16); c.rotate((s * Math.PI) / 4); const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#222'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#222'); c.fillStyle = g; c.fillRect(-22, -11, 44, 22); c.restore();}}, false);
  braid.wrapS = braid.wrapT = THREE.RepeatWrapping;
  const cordMat = (len: number) => {const b = braid.clone(); b.repeat.set(len * 1.1, 2); return new THREE.MeshStandardMaterial({color: '#6a5cff', roughness: 0.75, bumpMap: b, bumpScale: 3.2, map: (() => {const m = b.clone(); return m;})(), emissive: '#2a1cff', emissiveIntensity: 0.05});};

  const at2 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), one = new V(1, 1, 1);
  const lathe = (p: number[][], n = 40) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n).rotateX(Math.PI / 2);
  type Sta = {x: number; y: number};
  type Grid = {list: Sta[]; lamps: THREE.InstancedMesh};
  /** Stations: a lamp over a socket. `skip` leaves room for windows and words. */
  const grid = (g: THREE.Object3D, nx: number, ny: number, cx: number, cy: number, skip: (x: number, y: number) => boolean, hi: boolean): Grid => {
    const list: Sta[] = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const x = cx + (i - (nx - 1) / 2) * P, y = cy + (j - (ny - 1) / 2) * 2.1; if (!skip(x, y)) list.push({x, y});}
    const n = hi ? 36 : 14, ring = lathe([[0.17, -0.02], [0.17, 0.1], [0.2, 0.14], [0.27, 0.14], [0.33, 0.09], [0.36, 0]], n), hole = new THREE.CircleGeometry(0.18, n).translate(0, 0, 0.012), bezel = lathe([[0.19, 0.02], [0.2, 0.13], [0.25, 0.13], [0.28, 0]], n);
    const dome = new THREE.SphereGeometry(0.2, hi ? 28 : 12, hi ? 14 : 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.85).translate(0, 0, 0.06);
    const put = (geo: THREE.BufferGeometry, m: THREE.Material, dy: number) => {const e = new THREE.InstancedMesh(geo, m, list.length); e.frustumCulled = false; e.castShadow = hi; e.receiveShadow = true; list.forEach((s, i) => {at2.compose(new V(s.x, s.y + dy, 0), q0, one); e.setMatrixAt(i, at2);}); g.add(e); return e;};
    put(ring, nickel, 0); put(hole, new THREE.MeshBasicMaterial({color: '#020203'}), 0); put(bezel, brass, 0.92);
    const lamps = put(dome, new THREE.MeshBasicMaterial({color: '#fff'}), 0.92); lamps.castShadow = false; list.forEach((_, i) => lamps.setColorAt(i, OFF)); return {list, lamps};
  };
  const setLamp = (g: Grid, f: (s: Sta, i: number) => THREE.Color) => {g.list.forEach((s, i) => g.lamps.setColorAt(i, f(s, i))); g.lamps.instanceColor!.needsUpdate = true;};

  // engraved things: numbers, headlines, the wordmark
  const paint = (g: THREE.Object3D, s: string[], size: number, p: V3, o: {font?: string; weight?: number; color?: string; glow?: number; align?: 'left' | 'center'; track?: number} = {}) => {
    const {font = 'RedHat', weight = 700, color = '#f3eee6', glow = 0.1, align = 'center', track = -0.03} = o, px = 200, pad = 40, pc = document.createElement('canvas').getContext('2d')!; pc.font = `${weight} ${px}px ${font}`; pc.letterSpacing = `${track * px}px`;
    const w = Math.ceil(Math.max(...s.map(v => pc.measureText(v).width))) + pad * 2, lh = px * 1.02, h = Math.ceil(lh * s.length + pad * 2), k = size / px;
    const t = canvas(w, h, c => {c.font = pc.font; c.letterSpacing = pc.letterSpacing; c.fillStyle = '#fff'; c.textAlign = align; s.forEach((v, i) => c.fillText(v, align === 'left' ? pad : w / 2, pad + px * 0.8 + i * lh));});
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshStandardMaterial({color, map: t, emissive: color, emissiveMap: t, emissiveIntensity: glow, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
    e.position.set(p[0] + (align === 'left' ? (w * k) / 2 : 0), p[1], p[2] + 0.015); e.receiveShadow = true; g.add(e); return e;};
  const numbers = (g: THREE.Object3D, list: Sta[], seed: number) => {const cols = 8, atlas = canvas(1024, 1024, c => {c.fillStyle = '#fff'; c.font = '600 46px RedHat'; c.textAlign = 'center'; for (let i = 0; i < 64; i++) c.fillText(String(1000 + Math.floor(hash(i, seed) * 8999)), (i % cols) * 128 + 64, Math.floor(i / cols) * 128 + 80);});
    const pos: number[] = [], uv: number[] = [], idx: number[] = []; list.forEach((s, i) => {const c = i % 64, u = (c % cols) / cols, v = 1 - (Math.floor(c / cols) + 1) / cols, b = pos.length / 3, w = 0.5; pos.push(s.x - w, s.y - 0.62 - w, 0.012, s.x + w, s.y - 0.62 - w, 0.012, s.x + w, s.y - 0.62 + w, 0.012, s.x - w, s.y - 0.62 + w, 0.012);
      uv.push(u, v, u + 1 / cols, v, u + 1 / cols, v + 1 / cols, u, v + 1 / cols); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);});
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const e = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: atlas, color: '#8f88b8', transparent: true, roughness: 0.8})); e.receiveShadow = true; g.add(e);};

  // a window of milk glass lit from behind; ink on the glass
  const pane2 = (g: THREE.Object3D, s: string[], small: string, w: number, h: number, p: V3, size: number, tone: 'amber' | 'violet', align: 'left' | 'center' = 'left') => {const k = 150, W = w * k, H = h * k;
    const t = canvas(W, H, c => {const r = c.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H / 2, W * 0.62); if (tone === 'amber') {r.addColorStop(0, '#ffdca0'); r.addColorStop(1, '#ee9a3c');} else {r.addColorStop(0, '#7466ff'); r.addColorStop(1, '#4030e0');} c.fillStyle = r; c.fillRect(0, 0, W, H);
      const ink = tone === 'amber' ? '#2a1204' : '#ffffff', x = align === 'left' ? 0.42 * k : W / 2; c.textAlign = align; c.fillStyle = ink; const lh = size * 1.16 * k, top = (H - lh * s.length - (small ? 0.55 * k : 0)) / 2;
      if (small) {c.font = `600 ${0.4 * k}px RedHat`; c.globalAlpha = 0.72; c.fillText(small, x, top + 0.38 * k); c.globalAlpha = 1;} c.font = `700 ${size * k}px RedHat`; c.letterSpacing = `${-0.02 * size * k}px`; s.forEach((v, i) => c.fillText(v, x, top + (small ? 0.55 * k : 0) + size * 0.86 * k + i * lh));});
    const grp = new THREE.Group(); grp.position.set(...p); const mt = new THREE.MeshPhysicalMaterial({color: '#0a090d', roughness: 0.95, specularIntensity: 0.1, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0});
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); glass.position.z = 0.1; grp.add(glass);
    const f = 0.16; for (const [x, y, a, b] of [[0, h / 2 + f / 2, w + 2 * f, f], [0, -h / 2 - f / 2, w + 2 * f, f], [w / 2 + f / 2, 0, f, h], [-w / 2 - f / 2, 0, f, h]]) {const e = new THREE.Mesh(new RoundedBoxGeometry(a, b, 0.34, 2, 0.05), brass); e.position.set(x, y, 0.12); e.castShadow = e.receiveShadow = true; grp.add(e);}
    g.add(grp); return {grp, mt};};
  const lit = (p: {mt: THREE.MeshPhysicalMaterial}, v: number) => {p.mt.emissiveIntensity = v;};

  // the plug and its cord. Local -z is the tip.
  const plug = (g: THREE.Object3D, len: number) => {const b = new THREE.Group(); const add = (geo: THREE.BufferGeometry, m: THREE.Material) => {const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; b.add(e);};
    add(lathe([[0, -0.95], [0.07, -0.93], [0.12, -0.84], [0.09, -0.74], [0.13, -0.66], [0.13, 0]], 32), brass); add(lathe([[0.13, 0], [0.3, 0], [0.32, 0.04], [0.32, 0.2], [0.3, 0.24], [0.28, 0.24]], 40), nickel);
    add(lathe([[0.27, 0.24], [0.29, 0.3], [0.29, 1.35], [0.26, 1.5], [0.2, 1.85], [0.19, 1.95], [0, 1.95]], 40), bake); for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.29, 0.022, 8, 40).translate(0, 0, 0.45 + i * 0.14), bake);
    g.add(b); const mat = cordMat(len), tube = new THREE.Mesh(new THREE.BufferGeometry(), mat); tube.castShadow = tube.receiveShadow = true; tube.frustumCulled = false; g.add(tube);
    return (tip: V3, dir: V3, via: V3[]) => {const d = new V(...dir).normalize(), p0 = new V(...tip); b.position.copy(p0); b.quaternion.setFromUnitVectors(new V(0, 0, -1), d);
      const pts = [p0.clone().addScaledVector(d, -1.8), p0.clone().addScaledVector(d, -2.8), ...via.map(v => new V(...v))]; tube.geometry.dispose(); tube.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 110, 0.17, 14);};};

  // sparks at the contact
  const N = 90, spGeo = new THREE.CylinderGeometry(0.009, 0.002, 1, 5), sparks = new THREE.InstancedMesh(spGeo, new THREE.MeshBasicMaterial({color: new THREE.Color(7, 6, 12)}), N); sparks.frustumCulled = false; scene.add(sparks);
  const burst = (t: number, at: number, [x, y, z]: V3) => {const g = t - at; sparks.visible = g >= 0 && g < 20; if (!sparks.visible) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V(0, 1, 0);
    for (let i = 0; i < N; i++) {const a = hash(i, 61) * 6.283, s = 0.1 + 0.34 * hash(i, 62) ** 2, vz = 0.05 + 0.22 * hash(i, 63), life = 7 + 13 * hash(i, 64), k = clamp(1 - g / life), dr = (1 - Math.exp(-g * 0.13)) / 0.13, v = new V(Math.cos(a) * s, Math.sin(a) * s - 0.02 * g, vz);
      m.compose(new V(x + Math.cos(a) * (s * dr + 0.22), y + Math.sin(a) * (s * dr + 0.22) - 0.016 * g * g, z + vz * dr), q.setFromUnitVectors(up, v.clone().normalize()), new V(k > 0 ? 1.4 * k : 0.0001, k > 0 ? 0.05 + 2.4 * s * k * Math.exp(-g / 9) : 0.0001, k > 0 ? 1.4 * k : 0.0001)); sparks.setMatrixAt(i, m);} sparks.instanceMatrix.needsUpdate = true;};

  // ---- sets
  const A = new THREE.Group(), B = new THREE.Group(), C = new THREE.Group(), D = new THREE.Group(); scene.add(A, B, C, D);
  // A: one customer
  const gA = grid(A, 13, 15, 0, 0, (x, y) => (Math.abs(x) < 4.6 && ((y > 1.5 && y < 9.6) || (y > -4.4 && y < -1.4))) , true); numbers(A, gA.list, 5);
  const heroA = gA.list.findIndex(s => Math.abs(s.x) < 0.1 && Math.abs(s.y) < 0.1);
  const ask = pane2(A, ['Oi! Ainda tem o tênis', 'branco da vitrine?'], 'Marina, 23:12', 7.6, 2.35, [0, 3.35, 0], 0.68, 'amber');
  const ans = pane2(A, ['Oi, Marina! Tem sim,', 'do 35 ao 39.'], 'Spark Agent, 23:12', 7.6, 2.35, [0, -2.9, 0], 0.68, 'violet');
  const closed = paint(A, ['Loja', 'fechada.'], 2, [0, 7.05, 0]), alone = paint(A, ['Atende', 'sozinho.'], 2, [0, 7.05, 0]);
  const plugA = plug(A, 16);
  // B: three tools
  const TY = [3.1, -0.5, -4.1], HB = [HITA, HITB, HITC], names = ['Nuvemshop', 'Google Agenda', 'Asaas'], subs = ['produtos e pedidos', 'horários livres', 'cobrança Pix'];
  const gB = grid(B, 13, 17, 0, 0, (x, y) => (Math.abs(x) < 4.7 && y > -5.9 && y < 9.6), true); numbers(B, gB.list, 9);
  const jB = grid(B, 1, 1, -3, 0, () => true, true); void jB;
  const own = TY.map(y => grid(B, 1, 1, -2.5, y - 0.3, () => false, true)), tags = TY.map((y, i) => pane2(B, [names[i]], subs[i], 5.2, 1.9, [1.7, y, 0], 0.66, 'violet'));
  paint(B, ['Conecta', 'sozinho.'], 2, [0, 7.05, 0]); const plugB = TY.map(() => plug(B, 16));
  // C: the key
  const gC = grid(C, 13, 17, 0, 0, (x, y) => (Math.abs(x) < 4.7 && y > -5 && y < 9.6), true); numbers(C, gC.list, 3);
  paint(C, ['Vende com', 'o seu ok.'], 1.72, [0, 7.05, 0]);
  const bill = pane2(C, ['Pix de R$ 289,90'], 'Marina, tênis branco 38', 7.6, 2, [0, 3.2, 0], 0.84, 'amber'), sent = pane2(C, ['Pix enviado'], 'aprovado por você', 7.6, 2, [0, 3.2, 0], 0.84, 'violet');
  const face = (tone: 'amber' | 'violet', word: string) => canvas(1024, 1024, c => {const r = c.createRadialGradient(512, 540, 40, 512, 512, 560); if (tone === 'amber') {r.addColorStop(0, '#ffdf9f'); r.addColorStop(1, '#ec8a2a');} else {r.addColorStop(0, '#8175ff'); r.addColorStop(1, '#3c2bdc');} c.fillStyle = r; c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = tone === 'amber' ? '#2a1204' : '#fff'; c.font = '800 196px RedHat'; c.letterSpacing = '-4px'; c.textAlign = 'center'; c.fillText(word, 512, 575);});
  const capA = face('amber', 'Aprovar'), capV = face('violet', 'Aprovado'), capMat = new THREE.MeshPhysicalMaterial({color: '#0d0b10', roughness: 0.95, specularIntensity: 0.1, emissive: '#fff', emissiveMap: capA, emissiveIntensity: 1}), KY = -1.7;
  const cap = new THREE.Group(), side = new THREE.Mesh(lathe([[1.98, 0], [1.98, 0.75], [1.9, 0.9], [1.78, 0.95]], 90), new THREE.MeshPhysicalMaterial({color: '#6b3c14', roughness: 0.3, clearcoat: 1, emissive: '#ff8a24', emissiveIntensity: 0.25})), top = new THREE.Mesh(new THREE.CircleGeometry(1.79, 90), capMat); top.position.z = 0.95; cap.add(side, top); cap.position.set(0, KY, 0); side.castShadow = true; C.add(cap);
  const collar = new THREE.Mesh(lathe([[2.03, 0], [2.03, 0.42], [2.12, 0.5], [2.4, 0.5], [2.55, 0.38], [2.6, 0]], 90), nickel); collar.position.set(0, KY, 0); collar.castShadow = collar.receiveShadow = true; C.add(collar);
  // D: the whole board, the mark, the cords
  const S = 11, k5 = S / 507, piece = () => {const s = new THREE.Shape(), c = (x: number, y: number): [number, number] => [(x - 253.5) * k5, (253.5 - y) * k5]; s.moveTo(...c(250, 0)); s.lineTo(...c(306, 0)); s.lineTo(...c(306, 85)); // one quarter of the mark, measured on the brand's own file
    for (let i = 1; i <= 24; i++) {const a = ((i / 24) * 135 * Math.PI) / 180; s.lineTo(...c(213 + 93 * Math.cos(a), 85 + 93 * Math.sin(a)));} s.lineTo(...c(0, 0)); s.lineTo(...c(83, 0)); s.lineTo(...c(250, 168)); s.closePath(); return s;};
  const markMat = new THREE.MeshPhysicalMaterial({color: '#e9e4ff', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#d9d0ff', emissiveIntensity: 0.3}), qGeo = new THREE.ExtrudeGeometry(piece(), {depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 24});
  for (let i = 0; i < 4; i++) {const e = new THREE.Mesh(qGeo, markMat); e.rotation.z = (i * Math.PI) / 2; e.castShadow = true; e.position.z = 0.1; D.add(e);}
  const NY = -9.4;
  const gD = grid(D, 25, 33, 0, -3, (x, y) => (Math.abs(x) < 6.8 && Math.abs(y + 0.4) < 7.2) || (Math.abs(x) < 9.7 && y < -6.5 && y > -17.8), false);
  const far = gD.list.map((s, i) => ({s, i, d: Math.hypot(s.x, s.y)})).filter(o => o.d > 8 && Math.abs(o.s.x) < 17 && o.s.y < 24 && o.s.y > -30), served = new Map<number, number>();
  // rays leave the mark in its own eight directions, then find a socket
  const endGeo = lathe([[0.3, 0.05], [0.3, 1.1], [0.2, 1.5], [0, 1.5]], 14);
  const rays = [90, 135, 180, 225, 270, 315, 0, 45].map(a => (a * Math.PI) / 180), cords: {m: THREE.Mesh; end: THREE.Mesh; n: number; t0: number; t1: number}[] = [];
  const exits: [number, number][] = [[278, 0], [40, 0], [0, 221], [0, 460], [226, 507], [465, 507], [507, 280], [507, 40]].map(([x, y]) => [(x - 253.5) * k5, (253.5 - y) * k5]);
  for (let r = 0; r < 8; r++) {const a = rays[r], pool = far.filter(o => Math.cos(Math.atan2(o.s.y, o.s.x) - a) > (r === 4 ? 0.1 : 0.8) && (r !== 4 || o.s.y < -19) && (o.s.y > -5 || Math.abs(o.s.x) > 10.6 || r === 4) && (r === 4 || o.s.y > -17) && Math.abs(o.s.x) < 14 && !served.has(o.i)).sort((p, q) => hash(p.i, 77) - hash(q.i, 77)).slice(0, 6);
    pool.forEach((o, c) => {const [ex, ey] = exits[r], ux = Math.cos(a), uy = Math.sin(a), off = (c - 2.5) * 0.17, z = 0.26 + 0.17 * (c % 3), t0 = SHOT6 + 8 + 3 * c + r, t1 = t0 + 22 + o.d * 0.75; served.set(o.i, t1);
      const st = new V(ex - ux * 0.05 - uy * off, ey - uy * 0.05 + ux * off, z), go = r === 4 ? new V((c % 2 ? 1 : -1) * (11 + c * 0.24), -11, z) : null, pts = [st, new V(st.x + ux * (r === 3 || r === 5 ? 3 : 2.2), st.y + uy * (r === 4 ? 0.7 : 2.2), z + 0.5)]; if (go) pts.push(new V(go.x * 0.78, ey - 1.5 - 0.08 * c, z + 0.4), go, new V(go.x, -18.5, z));
      if ((r === 3 || r === 5) && o.s.y < -5) pts.push(new V(Math.sign(ux) * (10.7 + 0.2 * c), -8 - 0.3 * c, 1)); const e = new V(o.s.x, o.s.y, 0), md = pts[pts.length - 1].clone().lerp(e, 0.55); md.x += 1.3 * (hash(o.i, 5) - 0.5); md.y -= 1.1; md.z = 1.1; pts.push(md, new V(e.x, e.y - 0.15, 1.9), new V(e.x, e.y, 0.5));
      const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = 90, m = new THREE.Mesh(new THREE.TubeGeometry(cv, n, 0.15, 9), new THREE.MeshStandardMaterial({color: '#6a5cff', roughness: 0.6, emissive: '#4a38ff', emissiveIntensity: 0.35})); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; D.add(m); const end = new THREE.Mesh(endGeo, bake); end.position.copy(e); end.castShadow = true; D.add(end); cords.push({m, end, n, t0, t1});});}
  const word = paint(D, ['Spark Agent'], 2.6, [0, NY, 0], {font: 'Clash', weight: 600, glow: 0.75, color: '#ffffff', track: -0.01}), tag1 = paint(D, ['Atende e conecta sozinho.', 'Vende com o seu ok.'], 1.2, [0, NY - 3.6, 0], {weight: 600, glow: 0.6, color: '#e6e2ff'}), url = paint(D, ['crmspark.com.br'], 1.05, [0, NY - 6.6, 0], {weight: 700, glow: 0.7, color: '#a29cfc', track: 0});

  // ---- light: the street through the blind; each lamp is a real light
  const keyL = new THREE.SpotLight('#ffbf85', 1, 0, 0.5, 0.6, 0); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0005; keyL.shadow.normalBias = 0.03; keyL.shadow.camera.near = 4; keyL.shadow.camera.far = 160; scene.add(keyL, keyL.target);
  const blind = new THREE.Group(); for (let i = 0; i < 16; i++) {const e = new THREE.Mesh(new THREE.BoxGeometry(40, 0.62, 0.05), dark); e.position.y = (i - 7.5) * 1.15; e.castShadow = true; blind.add(e);} scene.add(blind);
  const p1 = new THREE.PointLight('#fff', 0, 30, 1.7), p2 = p1.clone(), p3 = p1.clone(), zap = new THREE.PointLight('#b9b0ff', 0, 40, 1.6); scene.add(p1, p2, p3, zap, new THREE.HemisphereLight('#5a4fb0', '#0a0812', 0.34));
  const point = (l: THREE.PointLight, c: THREE.ColorRepresentation, i: number, p: V3) => {l.color.set(c); l.intensity = i; l.position.set(...p);};
  const lampC = new THREE.Color(), glowOf = (c: THREE.Color, v: number) => lampC.copy(OFF).lerp(c, Math.min(1, v)).multiplyScalar(1 + 5 * v);

  const thrust = (t: number, hit: number, from: V3, hover: V3, home: V3): {tip: V3; u: number} => {const a = clamp((t - (hit - 40)) / 27), h = IO(a), b = clamp((t - (hit - 9)) / 9) ** 3, r = t > hit ? 0.13 * Math.exp(-(t - hit) / 3) * Math.sin((t - hit) * 1.3) : 0;
    const w = (1 - b) * h, tip = mix(mix(from, hover, h), home, b); return {tip: [tip[0] + 0.16 * w * Math.sin(t / 5), tip[1] + 0.12 * w * Math.cos(t / 4), tip[2] + Math.abs(r)], u: b};};

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    const s1 = t < SHOT4, s4 = t >= SHOT4 && t < SHOT5, s5 = t >= SHOT5 && t < SHOT6, s6 = t >= SHOT6;
    A.visible = s1; B.visible = s4; C.visible = s5; D.visible = s6; sparks.visible = false; zap.intensity = 0; p1.intensity = p2.intensity = p3.intensity = 0; blind.visible = !s6;
    const kp: V3 = s6 ? [-46, 30, 34] : [-21, 13, 20], w = s6 ? 1.6 : 0.55; keyL.position.set(kp[0] + lx * w, kp[1] + ly * w, kp[2]); keyL.target.position.set(0, s6 ? -4 : 1.5, 0); keyL.angle = s6 ? 0.62 : 0.42; keyL.intensity = s6 ? 4 : 9;
    blind.position.set(kp[0] * 0.55, kp[1] * 0.55 + 0.7 + 0.004 * t, kp[2] * 0.55); blind.lookAt(kp[0], kp[1], kp[2]);
    if (s1) {
      const on = t >= HIT, call = t < RING ? 1 : blink(t - RING); setLamp(gA, (s, i) => i === heroA ? glowOf(on ? VIOLET : AMBER, on ? 1 : call) : glowOf(AMBER, hash(i, 31) > 0.93 ? 0.55 * blink(t + 40 * hash(i, 32), 19 + 9 * hash(i, 33)) : 0));
      const m = key(t, [[MSG, 0], [MSG + 3, 0.9], [MSG + 5, 0.35], [MSG + 9, 1]]), r = key(t, [[REPLY, 0], [REPLY + 3, 0.8], [REPLY + 5, 0.3], [REPLY + 9, 1]]); lit(ask, 0.95 * m); lit(ans, 1.15 * r);
      closed.visible = t < SHOT2; alone.visible = t >= SHOT3;
      point(p1, on ? '#6a58ff' : '#ff9a3c', on ? 5 : 7 * call, [0, 0.9, 0.9]); point(p2, '#ffb060', 13 * m, [0, 3.3, 2]); point(p3, '#5a48ff', 20 * r, [0, -2.9, 2]);
      const {tip, u} = thrust(t, HIT, [5, -7, 7], [0.2, -0.15, 2.3], [0, 0, 0.2]), dir = mix([-0.25, 0.25, -1], [0, 0, -1], u), lag = 0.6 * Math.sin((t - 6) / 6) * (1 - u) + 0.05 * Math.sin(t / 14);
      plugA(tip, dir, [[tip[0] + 2.2, tip[1] - 0.7 + lag, tip[2] + 3.6 - 1.4 * u], [6 + lag, -1.2 - lag, 4], [11, 3, 2.4], [16, 9, 2]]); if (t < SHOT3) burst(t, HIT, [0, 0, 0.25]); zap.position.set(0, -0.1, 1.2); zap.intensity = 90 * flash(t, HIT) * (0.7 + 0.3 * Math.cos(t * 5));
      if (t < SHOT2) {const k = IO(clamp((t - 4) / 46)), d = t / SHOT2; return {pos: mix([-3.2, -2.6, 6.2], [-4.6 + d, -1.2, 18.9 - 0.7 * d], k), look: mix([0.1, 1.1, 0], [0, 3.3, 0], k), fov: 42, aperture: 0.2, roll: -6 + 4 * k};}
      if (t < SHOT3) {const k = (t - SHOT2) / (SHOT3 - SHOT2); return {pos: mix([-8.6, -2.6, 6.6], [-6.6, -1.7, 5.2], k), look: mix([0.6, 0.1, 2.2], [0.1, 0.25, 1.1], k), fov: 44, aperture: 0.17, roll: 5};}
      const k = (t - SHOT3) / (SHOT4 - SHOT3); return {pos: mix([4.4, -2.6, 20.5], [3.2, -1.6, 19.6], k), look: mix([0, 1.7, 0], [0, 1.9, 0], k), fov: 44, aperture: 0.2, roll: 2};
    }
    if (s4) {
      setLamp(gB, (_, i) => glowOf(hash(i, 34) > 0.5 ? VIOLET : AMBER, hash(i, 31) > 0.9 ? (hash(i, 34) > 0.5 ? 0.7 : 0.5 * blink(t + 40 * hash(i, 32), 19)) : 0));
      let last = -1; HB.forEach((h, i) => {const on = t >= h, home: V3 = [-2.5, TY[i] - 0.3, 0.2]; setLamp(own[i], () => glowOf(VIOLET, on ? 1 : 0)); lit(tags[i], on ? 1.15 * key(t, [[h, 0.2], [h + 2, 1], [h + 4, 0.4], [h + 8, 1]]) : 0.05); if (on) last = i;
        const {tip, u} = thrust(t, h, [-8, TY[i] - 6, 8], [-2.4, TY[i] - 0.5, 2.6], home), lag = 0.5 * Math.sin((t - 5 + i * 9) / 6) * (1 - u); plugB[i](tip, mix([0.2, 0.2, -1], [0, 0, -1], u), [[tip[0] - 1.6, tip[1] - 0.8 + lag, tip[2] + 3.2 - 1.2 * u], [-7 + lag, TY[i] - 2.6, 3.6], [-11, TY[i] - 1, 2.6], [-17, TY[i] + 5, 2]]);
        point([p1, p2, p3][i], '#5a48ff', on ? 14 : 0, [1.2, TY[i], 1.8]);});
      if (last >= 0) {burst(t, HB[last], [-2.5, TY[last] - 0.3, 0.25]); zap.position.set(-2.5, TY[last] - 0.4, 1.3); zap.intensity = 90 * flash(t, HB[last]);}
      const k = (t - SHOT4) / (SHOT5 - SHOT4), kick = last < 0 ? 0 : 0.12 * flash(t, HB[last]); // close on each contact, travelling down with the hits; then the three together
      const y = key(t, [[SHOT4, TY[0] + 0.35], [HITA + 5, TY[0]], [HITB - 8, TY[1]], [HITB + 5, TY[1] - 0.1], [HITC - 8, TY[2]], [HITC + 6, TY[2] - 0.1]]), o = IO(clamp((t - HITC - 6) / 24));
      return {pos: mix([1.6, y - 3, 13.4], [3.4 - 0.4 * k, -2.6, 20.6 - 0.4 * k], o), look: mix([-0.15, y - 0.1 - kick, 0.7], [0.35, 1.5, 0], o), fov: 44, aperture: 0.16 + 0.04 * o, roll: 4 - 3.5 * o};
    }
    if (s5) {
      const g = t - PRESS, done = g >= 0, dn = key(t, [[PRESS - 5, 0], [PRESS, 1], [PRESS + 5, 1], [PRESS + 12, 0.35]]), wait = 0.72 + 0.28 * Math.sin((t - SHOT5) / 5.5); setLamp(gC, (_, i) => glowOf(VIOLET, hash(i, 31) > 0.84 ? 0.7 : 0));
      cap.position.z = -0.5 * dn; capMat.emissiveMap = done ? capV : capA; capMat.emissiveIntensity = done ? 1.15 + 1.4 * flash(t, PRESS) : wait; (side.material as THREE.MeshPhysicalMaterial).emissive.set(done ? '#4a38ff' : '#ff8a24'); (side.material as THREE.MeshPhysicalMaterial).color.set(done ? '#2b1f7a' : '#6b3c14');
      bill.grp.visible = !done; sent.grp.visible = done; lit(bill, 0.95 * key(t, [[SHOT5 + 4, 0], [SHOT5 + 8, 1]])); lit(sent, 1.15 * key(t, [[PRESS, 0.2], [PRESS + 3, 1]]));
      point(p1, done ? '#5a48ff' : '#ff9a3c', done ? 24 : 15 * wait, [0, KY, 2.8]); point(p2, done ? '#5a48ff' : '#ffb060', 12, [0, 3.2, 2]); zap.position.set(0, KY, 3); zap.intensity = 50 * flash(t, PRESS);
      const k = (t - SHOT5) / (SHOT6 - SHOT5); const o = IO(clamp((t - PRESS + 24) / 22)); return {pos: mix(mix([-5.6, -5, 18], [-4.4, -4.2, 17.2], k), [-4.2 + k, -5.4, 11.2], o), look: mix([0, 2.05, 0], [-0.25, 0.2, 0.4], o), fov: 46, aperture: 0.2, roll: -2 - 3 * o};
    }
    setLamp(gD, (s, i) => {const d = Math.hypot(s.x, s.y), hit = served.get(i) ?? SHOT6 + 26 + d * 1.6 + 14 * hash(i, 41), busy = hash(i, 42) > 0.3 || served.has(i); const again = NAME + 6 + 70 * hash(i, 44); return t >= hit ? hash(i, 43) > 0.86 && t > again - 9 && t < again ? glowOf(AMBER, 1) : glowOf(VIOLET, (busy ? 0.42 + flash(t, hit) : 0.12) + (hash(i, 43) > 0.86 ? flash(t, again) : 0)) : glowOf(AMBER, busy ? 0.7 * blink(t + 40 * hash(i, 32), 17 + 8 * hash(i, 33)) : 0);});
    cords.forEach(c => {const u = IO(clamp((t - c.t0) / (c.t1 - c.t0))); c.m.visible = u > 0; c.end.visible = t >= c.t1 - 2; c.m.geometry.setDrawRange(0, Math.floor(u * c.n) * 9 * 6);});
    const e = IO(clamp((t - SHOT6) / (NAME - SHOT6))), u = (Math.exp(1.8 * e) - 1) / (Math.exp(1.8) - 1), late = clamp((t - NAME) / (DURATION - NAME)), fade = (a: number) => key(t, [[a, 0], [a + 14, 1]]);
    markMat.emissiveIntensity = 0.28 + 0.5 * flash(t, SHOT6) + 0.35 * Math.exp(-(((t - NAME) / 9) ** 2)); for (const [m, a, g] of [[word, NAME - 22, 0.75], [tag1, NAME - 8, 0.6], [url, NAME + 6, 0.7]] as [typeof word, number, number][]) {m.material.opacity = fade(a); m.material.emissiveIntensity = g * fade(a);}
    point(p1, '#8f84ff', 30, [0, 0, 6]); point(p2, '#5a48ff', 40, [-9, 12, 5]); point(p3, '#5a48ff', 40, [10, -20, 5]);
    return {pos: mix([-3, -4, 13], [-7 + 2 * late, -15, 62 - 1.6 * late], u), look: mix([0, 0.5, 0], [0, -6.2, 0], u), fov: 42, aperture: 0.15 + 0.3 * u, roll: 4 * (1 - u)};
  };
  return {scene, at};
};
