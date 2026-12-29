// The world: a mountain range at dawn that is ground coffee in a bowl. One sun, one matter, three distances. The brand is the range.
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {clamp, IO, key} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {DURATION, FALL, LAND, LIFT, NAME} from './timing';

const R = 40, V = THREE.Vector3;
const hash = (x: number, y: number) => {let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;};
const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const vnoise = (x: number, y: number) => {const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;};
/** Height of the range: ridges that run left to right, broken by smaller ones, falling to a flat edge at the bowl. */
export const height = (x: number, z: number) => {
  const wx = x + 7 * vnoise(x / 15 + 9, z / 15), wz = z + 9 * vnoise(x / 17, z / 17 + 5);
  let a = 1, s = 0, n = 0, f = 1 / 19, w = 1;
  for (let o = 0; o < 6; o++) {let r = 1 - Math.abs(2 * vnoise(wx * f * 0.8 + 31 * o, wz * f * 1.25 + 17 * o) - 1); r = r * r * w; w = clamp(r * 1.7); s += r * a; n += a; a *= 0.46; f *= 2.07;}
  const e = Math.hypot(x, z) / R; return 1.5 + 17 * Math.pow(s / n, 1.35) * (1 - clamp((e - 0.55) / 0.42) ** 2);
};
const mix = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u) as [number, number, number];
const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const t = new THREE.CanvasTexture(e); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;};
// grounds: thousands of overlapping chips, the same ones for colour and for relief
const chips = (relief: boolean) => {const t = canvas(1024, 1024, c => {c.fillStyle = relief ? '#000' : '#2a1309'; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 15000; i++) {const x = hash(i, 1) * 1024, y = hash(i, 2) * 1024, r = 3 + 8 * hash(i, 3) ** 2, a = hash(i, 4) * 6.3, l = hash(i, 5);
    for (const ox of [0, -1024, 1024]) for (const oy of [0, -1024, 1024]) {if (x + ox < -14 || x + ox > 1038 || y + oy < -14 || y + oy > 1038) continue;
      c.save(); c.translate(x + ox, y + oy); c.rotate(a); c.beginPath(); c.moveTo(r, 0); for (let k = 1; k < 6; k++) {const q = r * (0.65 + 0.45 * hash(i, 10 + k)); c.lineTo(q * Math.cos((k * 6.28) / 6), 0.8 * q * Math.sin((k * 6.28) / 6));} c.closePath();
      const v = Math.round(relief ? 60 + 195 * l : 0); c.fillStyle = relief ? `rgb(${v},${v},${v})` : l > 0.975 ? '#c08a4c' : `hsl(${16 + 8 * l} ${46 + 12 * l}% ${9 + 17 * l}%)`; c.fill(); c.restore();}}}, !relief);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;};
const beanShape = (nu: number, nv: number) => {const g = new THREE.SphereGeometry(1, nu, nv), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i), top = y > 0 ? 1 : 0, c = 0.13 * Math.sin(x * 2.6), lip = top * smooth(clamp(y * 3.2)), k = Math.exp(-(((z - c) / 0.085) ** 2)) * lip;
    p.setXYZ(i, x * 1.32, top ? y * 0.42 - 0.27 * k : y * 0.74, z * (0.92 - 0.04 * x) + 0);}
  g.computeVertexNormals(); return g;};

const BX = 2, BZ = 11; // where the bean lands; moved on to the nearest crest in build
export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  document.fonts.add(await new FontFace('Bricolage', `url(${staticFile('fonts/bricolage.woff2')})`, {weight: '200 800'}).load());
  const scene = new THREE.Scene(), fog = new THREE.FogExp2('#eda468', 0.02); scene.fog = fog;
  const room = new THREE.Scene(); room.background = new THREE.Color(0.32, 0.2, 0.13); const pane = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshBasicMaterial({color: new THREE.Color(6, 4.6, 3.2), side: THREE.DoubleSide})); pane.position.set(-8, 10, -9); pane.lookAt(0, 0, 0); room.add(pane);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.03).texture; scene.environmentIntensity = 0.5;

  // the range: a disc of rings, finer towards the viewer's side is not needed; relief of the grounds comes from the chips
  const n = 440, geo = new THREE.PlaneGeometry(2 * R, 2 * R, n, n); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.hypot(p.getX(i), p.getZ(i)) > R - 0.4 ? -3 : height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const uv = geo.attributes.uv, id = geo.index!, keep: number[] = [], inside = (i: number) => Math.hypot(p.getX(i), p.getZ(i)) < R;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.45 * p.getY(i)) / (2 * R), (p.getZ(i) - 0.9 * p.getY(i)) / (2 * R)); // slopes get their own share of grain
  for (let i = 0; i < id.count; i += 3) if (inside(id.getX(i)) && inside(id.getX(i + 1)) && inside(id.getX(i + 2))) keep.push(id.getX(i), id.getX(i + 1), id.getX(i + 2)); geo.setIndex(keep);
  const col = chips(false), rel = chips(true); col.repeat.set(11, 11); rel.repeat.set(11, 11);
  const coffee = new THREE.MeshStandardMaterial({map: col, bumpMap: rel, bumpScale: 5, roughness: 0.86}); const range = new THREE.Mesh(geo, coffee); range.castShadow = range.receiveShadow = true; scene.add(range);

  const paper = rel.clone(); paper.repeat.set(170, 170);
  const bowl = new THREE.Group(), glaze = new THREE.MeshPhysicalMaterial({color: '#f6ecdb', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide});
  const prof = [[0, -9], [17, -9], [19, -8.4], [31, -3], [39.5, 3.5], [42, 8.2], [42.6, 9.4], [43.6, 9.9], [44.6, 9.4], [44.4, 8], [42, 2], [33, -5], [20, -10.4], [18, -11.5], [0, -11.5]].map(([x, y]) => new THREE.Vector2(x, y));
  const shell = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(70), 120), glaze); shell.castShadow = shell.receiveShadow = true; bowl.add(shell);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({color: '#cf4a26', roughness: 0.92, bumpMap: paper, bumpScale: 0.5})); table.rotation.x = -Math.PI / 2; table.position.y = -11.5; table.receiveShadow = true; bowl.add(table); scene.add(bowl);

  // one bean, and the others that never made it into the bowl
  const skinRel = rel.clone(); skinRel.repeat.set(3, 2);
  const skin = new THREE.MeshPhysicalMaterial({color: '#6b3417', roughness: 0.52, bumpMap: skinRel, bumpScale: 1.1, clearcoat: 0.35, clearcoatRoughness: 0.35});
  const bean = new THREE.Mesh(beanShape(240, 170), skin); bean.castShadow = bean.receiveShadow = true; bean.scale.setScalar(1.55); scene.add(bean);
  const few = new THREE.InstancedMesh(beanShape(48, 34), skin, 26), m = new THREE.Matrix4(), q = new THREE.Quaternion(); few.castShadow = few.receiveShadow = true; few.frustumCulled = false;
  for (let i = 0; i < 26; i++) {const a = -0.5 + 2.2 * hash(i, 7), d = 52 + 34 * hash(i, 8); q.setFromEuler(new THREE.Euler(0.5 * (hash(i, 9) - 0.5), hash(i, 6) * 6.3, i % 3 ? 0 : Math.PI)); m.compose(new V(d * Math.cos(a), -10, -d * Math.sin(a)), q, new V(2.1, 2.1, 2.1)); few.setMatrixAt(i, m);}
  bowl.add(few);
  let bx = BX, bz = BZ; for (let k = 0; k < 400; k++) {const x = BX + 9 * (hash(k, 40) - 0.5), z = BZ + 9 * (hash(k, 41) - 0.5); if (height(x, z) > height(bx, bz)) {bx = x; bz = z;}}
  const by = height(bx, bz);
  // the grains it throws up
  const puff = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.13, 1), coffee, 420); puff.castShadow = true; puff.frustumCulled = false; scene.add(puff);

  // loose grains on the crest: they break the smooth edge of the mesh where the camera is close
  const loose = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.14, 1), coffee, 1500); loose.castShadow = loose.receiveShadow = true; loose.frustumCulled = false; scene.add(loose);
  for (let i = 0; i < 1500; i++) {const x = bx + 14 * (hash(i, 50) - 0.5), z = bz - 5 + 12 * hash(i, 51); q.setFromEuler(new THREE.Euler(i, i * 2, i * 3)); m.compose(new V(x, height(x, z), z), q, new V(1, 1, 1).multiplyScalar(0.35 + 0.8 * hash(i, 52) ** 2)); loose.setMatrixAt(i, m);}

  const words = (s: string[], size: number, ink: string, lit: boolean, align: 'left' | 'center' = 'center') => {const px = 170, pad = 40, pr = document.createElement('canvas').getContext('2d')!; pr.font = `700 ${px}px Bricolage`; pr.letterSpacing = '-5px';
    const w = Math.ceil(Math.max(...s.map(v => pr.measureText(v).width))) + 2 * pad, lh = px * 1.02, h = Math.ceil(lh * s.length + 2 * pad), k = size / px;
    const t = canvas(w, h, c => {c.font = pr.font; c.letterSpacing = '-5px'; c.fillStyle = '#fff'; c.textAlign = align; s.forEach((v, i) => c.fillText(v, align === 'left' ? pad : w / 2, pad + px * 0.8 + i * lh));});
    const mt = lit ? new THREE.MeshStandardMaterial({color: ink, map: t, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4}) : new THREE.MeshBasicMaterial({color: ink, map: t, transparent: true, fog: false});
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), mt); e.receiveShadow = lit; scene.add(e); return e;};
  const high = words(['A 1.200', 'metros.'], 7.6, '#43170a', false); high.position.set(0, 21, -22);
  const fresh = words(['Torrado há', '48 horas.'], 1.15, '#fff3df', false);
  const name = words(['Serra Alta'], 21, '#fff0dc', true); name.rotation.x = -Math.PI / 2; name.position.set(0, -11.4, 72);
  const door = words(['Na sua porta ainda fresco.'], 7, '#ffd2b4', true); door.rotation.x = -Math.PI / 2; door.position.set(0, -11.4, 90);

  const dawn = canvas(8, 512, c => {const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#e58a4d'); g.addColorStop(0.3, '#f3b877'); g.addColorStop(0.62, '#fbdcae'); g.addColorStop(1, '#f2bd85'); c.fillStyle = g; c.fillRect(0, 0, 8, 512);});
  // mist lies in the valleys: soft cards between the crests, drifting
  const cloud = canvas(512, 256, c => {const d = c.createImageData(512, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {const v = 0.5 * vnoise(x / 70, y / 28) + 0.3 * vnoise(x / 30 + 9, y / 14) + 0.2 * vnoise(x / 12, y / 7 + 4),
    e = Math.sin((Math.PI * x) / 512) * Math.sin((Math.PI * y) / 256) ** 1.5, o = (y * 512 + x) * 4; d.data[o] = 255; d.data[o + 1] = 232; d.data[o + 2] = 204; d.data[o + 3] = 255 * clamp((v - 0.3) * 1.9) * e;} c.putImageData(d, 0, 0);});
  const mist = [[-4, 8.5, 14, 74, 9], [10, 9.5, 2, 84, 9], [-8, 10.5, -10, 96, 10], [6, 11, -19, 100, 10]].map(([x, y, z, a, b]) => {const e = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({map: cloud, transparent: true, opacity: 0.75, depthWrite: false, fog: false})); e.position.set(x, y, z); e.userData.x = x; scene.add(e); return e;});
  const disc = new THREE.Mesh(new THREE.CircleGeometry(23, 96), new THREE.MeshBasicMaterial({color: new THREE.Color(1.05, 0.15, 0.045), fog: false})); scene.add(disc);
  const sun = new THREE.DirectionalLight('#ffd3a1', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  const sky = new THREE.HemisphereLight('#ffcfa4', '#5a2413', 0.5); scene.add(sky);
  const box = (s: number) => {const c = sun.shadow.camera; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = 420; c.updateProjectionMatrix();};

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    mist.forEach((e, i) => {e.visible = t < FALL; e.position.x = e.userData.x + (i % 2 ? 1 : -1) * 0.035 * t;});
    const one = t < FALL, two = t >= FALL && t < LIFT, three = t >= LIFT;
    bowl.visible = three; high.visible = disc.visible = one; fresh.visible = two; name.visible = door.visible = three; few.visible = three; bean.visible = !one; puff.visible = two; loose.visible = !one;
    // the bean: it falls, bounces once, rolls a little and rests with its crease to the light
    const g = t - LAND, y = g < 0 ? 0.075 * g * g : 1.9 * Math.exp(-g / 7) * Math.abs(Math.sin((Math.PI * g) / 13)), roll = 1.5 * Math.exp(-Math.max(0, g) / 10) + (g < 0 ? -0.1 * g : 0);
    bean.position.set(bx, by + 0.72 + y, bz); bean.rotation.set(0.95 + 0.6 * roll, 0.5 - 0.5 * roll, 0.12 + roll);
    for (let i = 0; i < 420; i++) {const a = hash(i, 20) * 6.3, v = 0.05 + 0.17 * hash(i, 21), u = 0.12 + 0.26 * hash(i, 22), d = Math.max(0, g), x = bx + Math.cos(a) * (0.9 + v * d), z = bz + Math.sin(a) * (0.9 + v * d), top = height(x, z) + 0.05;
      q.setFromEuler(new THREE.Euler(d * v * 3 + i, i * 2, d * u)); const yy = Math.max(top, by + 0.1 + u * d - 0.014 * d * d); m.compose(new V(x, yy, z), q, new V(1, 1, 1).multiplyScalar(g < 0 ? 0.001 : 0.25 + 1.1 * hash(i, 23) ** 3)); puff.setMatrixAt(i, m);} puff.instanceMatrix.needsUpdate = true;

    const w = 5;
    if (one) {fog.color.set('#f2bd85'); fog.density = 0.0175; scene.background = dawn; sun.color.set('#ffb574'); sun.intensity = 4.2; box(48); sun.position.set(-34 + lx * w, 15 + 5 * (t / FALL) + ly * w, -90); sun.target.position.set(0, 4, 0); sky.intensity = 0.55; disc.position.set(3, 6 + 11 * (t / FALL), -120);}
    if (two) {fog.color.set('#c4562a'); fog.density = 0.026; scene.background = fog.color; sun.color.set('#ffd9b0'); sun.intensity = 5; box(16); sun.position.set(bx - 70 + lx * w, by + 40 + ly * w, bz - 4); sun.target.position.set(bx, by, bz); sky.intensity = 0.4;
      const j = Math.max(0, t - LAND - 1), pop = 1 - Math.exp(-j / 4.2) * Math.cos(j / 5.2); fresh.visible = j > 0; // the landing knocks the words up from behind the crest
      fresh.position.set(bx - 0.4, by - 3 + 7.75 * pop, bz - 1.1); }
    const e = IO(clamp((t - LIFT) / (NAME - LIFT))), u = (Math.exp(2.3 * e) - 1) / (Math.exp(2.3) - 1); // the distance grows by a factor, so the pull-back feels even
    if (three) {fog.density = 0; scene.background = new THREE.Color('#cf4a26'); sun.color.set('#ffe2c2'); sun.intensity = 3.6; box(112); sun.position.set(-130 + lx * w * 2, 78 + ly * w * 2 + 14 * ((t - LIFT) / (DURATION - LIFT)), -95); sun.target.position.set(0, 0, 16); sky.intensity = 0.55;}
    if (one) {const k = t / FALL; return {pos: mix([1, 17, 47], [0, 15.5, 41], k), look: mix([1, 14.5, -10], [0, 15, -10], k), fov: 38, aperture: 0.16, focus: 58};}
    if (two) {const k = clamp((t - FALL) / (LIFT - FALL)); return {pos: mix([bx + 2.4, by + 3.4, bz + 14.5], [bx + 1, by + 3, bz + 12.2], k), look: [bx, by + 2.2, bz], fov: 34, aperture: 0.24};}
    const late = clamp((t - NAME) / (DURATION - NAME));
    return {pos: mix([bx + 1, by + 26, bz + 15], [0, 250 - 8 * late, 92 - 3 * late], u), look: mix([bx, by, bz], [0, -4, 27], u), fov: 34 + 3 * u, aperture: 0.3 + 1.5 * u};
  };
  return {scene, at};
};
