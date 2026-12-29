// One beach, one gesture. White soles hide their colour underneath; a surfboard falls, the sandals leap and turn, and the colour comes up.
import * as THREE from 'three';
import {clamp, IO, key} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {hash, keyLight, loadFaces, mix, noise, normals, paint, room, words, type V3} from '../kit/matter';
import {gesture, parts, rubber, THICK, wordmark, type Leap} from './sandal';
import {AIR, DOWN, DURATION, HIT, LAND, NAME, PAIR, STAND, TOP} from './timing';

const INK = '#0b2a4a', BLUE = '#319dc6', WHITE = '#d2cfc6';
// strap and sole colours of the field; the names are the shop's own families of colour (turquesa, amarelo, vermelho, rosa, verde, laranja, azul-marinho, lilás)
const COLOURS = ['#ffc400', '#e8182a', '#ff3f8e', '#0fa85a', '#ff6a13', '#1fb5c9', '#1b3a93', '#9b6bd3', '#8fce1c'];
const S = (u: number) => {const v = clamp(u); return v * v * (3 - 2 * v);};
const vn = (x: number, y: number) => {const i = Math.floor(x), j = Math.floor(y), u = S(x - i), v = S(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;};

const HOME: V3 = [16.2, THICK / 2 + 0.05, 11], BL = 72, BW = 20.5, DECK = 1.62; // the hero's place in the sand; the board: 1.94 m by 55 cm
const near = (x: number, z: number) => clamp(1.15 - Math.hypot(x - HOME[0], z - HOME[2]) / 14);
const ground = (x: number, z: number) => {const flat = 1 - 0.85 * near(x, z), far = clamp((Math.abs(x) - 60) / 60); return flat * (0.5 * vn(x / 9 + 3, z / 9) + 0.34 * vn(x / 3.1, z / 2.2 + 7) + 0.13 * vn(x * 0.9, z * 0.7) + 0.16 * Math.abs(Math.sin(z * 1.15 + x * 0.22 + 2.6 * vn(x / 5, z / 5))) - 0.7) - 0.02 + far * 1.5;};

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  await loadFaces([{family: 'Film', file: 'havaianas/manrope-ExtraBold.ttf', weight: '500 900'}]);
  const scene = new THREE.Scene(), fog = new THREE.Fog('#cfeaea', 90, 420); scene.fog = fog;
  room(renderer, scene, new THREE.Color(0.42, 0.5, 0.56), [[[5, 4.2, 3], 8, 5, [9, 9, -8]], [[0.9, 0.66, 0.4], 40, 40, [0, -9, 0]]], 0.55);
  const sky = paint(8, 1024, (c) => {const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#2b9fcb'); g.addColorStop(0.32, '#7fcfdf'); g.addColorStop(0.5, '#d8f0ea'); g.addColorStop(0.56, '#fdf3dc'); g.addColorStop(1, '#fbe6bd'); c.fillStyle = g; c.fillRect(0, 0, 8, 1024);});
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 32), new THREE.MeshBasicMaterial({map: sky, side: THREE.BackSide, fog: false})); scene.add(dome);

  // sand: real relief, a grain in the normal, and paler and darker patches
  const n = 300, sg = new THREE.PlaneGeometry(1, 1, n, n), p = sg.attributes.position, uv = sg.attributes.uv, warp = (v: number) => 170 * Math.sign(v) * Math.abs(v * 2) ** 1.9;
  for (let i = 0; i < p.count; i++) {const x = warp(p.getX(i)) + 6, z = warp(p.getY(i)) + 6; p.setXYZ(i, x, ground(x, z), z); uv.setXY(i, x / 10, z / 10);} const ix = sg.index!; for (let i = 0; i < ix.count; i += 3) {const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a);} sg.computeVertexNormals();
  const tone = paint(1024, 1024, (c) => {const d = c.createImageData(1024, 1024); for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {const g = hash(x, y), k = 0.86 + 0.14 * vn(x / 90, y / 60) + 0.13 * (g - 0.5), o = 4 * (y * 1024 + x), dark = g > 0.985 ? 0.6 : 1; d.data[o] = Math.min(255, 236 * k * dark); d.data[o + 1] = Math.min(255, 184 * k * dark); d.data[o + 2] = Math.min(255, 122 * k * dark); d.data[o + 3] = 255;} c.putImageData(d, 0, 0);});
  tone.wrapS = tone.wrapT = THREE.RepeatWrapping; const sand = new THREE.MeshStandardMaterial({map: tone, normalMap: normals(1024, (x, y) => {const w = (f: number, o: number) => {const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = S(X - i), v = S(Y - j), c = (a: number, b: number) => hash((a % f) + o, (b % f) + o); return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v;}; return 0.9 * w(16, 3) + 0.5 * w(42, 50) + 0.2 * w(128, 90) + 0.07 * hash(Math.floor(x * 1024), Math.floor(y * 1024));}, 9), roughness: 0.95});
  sand.normalMap!.repeat.set(0.9, 0.9);
  const beach = new THREE.Mesh(sg, sand); beach.receiveShadow = true; scene.add(beach);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 420), new THREE.MeshPhysicalMaterial({color: '#0b8fa6', roughness: 0.28, bumpMap: noise(512, 0, 1, 0.2, [60, 44]), bumpScale: 9, envMapIntensity: 1.2})); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.7, -118 - 210); scene.add(sea);
  const foamMap = paint(1024, 128, (c) => {for (let x = 0; x < 1024; x++) {const h = 30 + 50 * vn(x / 64, 3) + 14 * vn(x / 11, 9); const g = c.createLinearGradient(0, 0, 0, h + 20); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(x, 0, 1, h + 20);}});
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(420, 16), new THREE.MeshStandardMaterial({map: foamMap, transparent: true, roughness: 0.8, depthWrite: false})); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 1.0, -116); scene.add(foam);
  // loose grains round the hero, for the macro
  const grit = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshStandardMaterial({roughness: 0.7}), 5200), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), tint = new THREE.Color(); grit.receiveShadow = grit.castShadow = true; grit.frustumCulled = false; scene.add(grit);
  for (let i = 0; i < 5200; i++) {const a = hash(i, 1) * 6.283, d = 1.4 + 8.5 * hash(i, 2) ** 1.2, x = HOME[0] + Math.cos(a) * d * 0.75, z = HOME[2] + Math.sin(a) * d * 1.05; q.setFromEuler(e3.set(i, i * 2, i * 3)); m.compose(new THREE.Vector3(x, ground(x, z) + 0.02, z), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.4 + 1.1 * hash(i, 3) ** 3)); grit.setMatrixAt(i, m); grit.setColorAt(i, tint.set(['#d9b47a', '#c08c4a', '#ead3a4', '#8f5c2c', '#cfa060'][i % 5]));}

  // what the tide left: broken shells and small stones
  const bits = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({roughness: 0.6}), 420); bits.castShadow = bits.receiveShadow = true; bits.frustumCulled = false; scene.add(bits);
  for (let i = 0; i < 420; i++) {const x = 8 + 20 * hash(i, 80) + (i > 220 ? 60 * (hash(i, 84) - 0.7) : 0), z = i > 220 ? 100 * (hash(i, 81) - 0.5) : -2 + 28 * hash(i, 81), k = 0.25 + 1.1 * hash(i, 82) ** 4; q.setFromEuler(e3.set(0.4 * hash(i, 5), i, 0.4 * hash(i, 6))); m.compose(new THREE.Vector3(x, ground(x, z) + 0.05 * k, z), q, new THREE.Vector3(k, k * 0.45, k * (0.6 + 0.6 * hash(i, 83)))); bits.setMatrixAt(i, m); bits.setColorAt(i, tint.set(['#f3e6cf', '#c78f68', '#8a6a4c', '#e9c7ae', '#fff7e8'][i % 5]));}

  // somebody barefoot went from the sea to the board and on: the surfer is never seen
  const print = paint(512, 1024, (c) => {const e = document.createElement('canvas'); e.width = 512; e.height = 1024; const g = e.getContext('2d')!; g.fillStyle = '#5a3812'; for (const [x, y, a, b, k] of [[262, 330, 150, 150, 0], [305, 560, 82, 200, 0.06], [262, 790, 108, 130, 0], [150, 118, 50, 66, 0.1], [246, 88, 34, 44, 0], [320, 102, 30, 39, 0], [382, 138, 27, 34, 0], [430, 188, 24, 30, 0]]) {g.beginPath(); g.ellipse(x, y, a, b, k, 0, 7); g.fill();}
    const l = document.createElement('canvas'); l.width = 512; l.height = 1024; const h = l.getContext('2d')!; h.drawImage(e, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#fff0cc'; h.fillRect(0, 0, 512, 1024);
    c.filter = 'blur(13px)'; c.globalAlpha = 0.5; c.drawImage(l, -14, -12); c.globalAlpha = 0.34; c.drawImage(e, 0, 0); c.filter = 'blur(26px)'; c.globalAlpha = 0.3; c.drawImage(e, 9, 9);}); // the light rim is the wall of the print turned to the sun
  const foot = new THREE.MeshBasicMaterial({map: print, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  ([[20.6, 4.6, 1, 0.12], [24.4, 14.5, -1, 0.02], [20.4, 25.4, 1, 0.1], [21.4, -14, 1, 0.3], [17.5, -4.5, -1, 0.35], [25, 35, -1, 0.1], [21, 46, 1, 0.15]] as const).forEach(([x, z, k, a]) => {const o = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 9.4), foot); o.rotation.set(-Math.PI / 2, 0, Math.PI + a); o.scale.x = k; o.position.set(x, 0.12, z); scene.add(o);});

  // the hero
  const {face, side, strap, stamp} = rubber(), fine = parts(true), hero = {sole: new THREE.Group(), strap: new THREE.Group()}, whiteM = [face(WHITE, 3), side(WHITE)], blueM = [face(BLUE, 1.5), side(BLUE)], one = strap(BLUE, true), two = strap(BLUE, false);
  const put = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[]) => {const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o;};
  put(hero.sole, fine.white, whiteM); put(hero.sole, fine.colour, blueM); put(hero.strap, fine.arms[0], one); put(hero.strap, fine.arms[1], two); put(hero.strap, fine.post, new THREE.MeshPhysicalMaterial({color: BLUE, roughness: 0.42, clearcoat: 0.25}));
  const oval = new THREE.Shape(); oval.absellipse(0, 0, 0.98, 0.6, 0, Math.PI * 2, false, 0); const og = new THREE.ShapeGeometry(oval, 48), ou = og.attributes.uv, op = og.attributes.position; for (let i = 0; i < ou.count; i++) ou.setXY(i, 0.5 + op.getX(i) / 2.06, 0.5 + op.getY(i) / 1.29); og.rotateX(-Math.PI / 2);
  const seal = stamp(); for (const [y, c, r] of [[THICK / 2 + 0.006, WHITE, 0], [-THICK / 2 - 0.006, BLUE, Math.PI]] as const) {const o = put(hero.sole, og, new THREE.MeshPhysicalMaterial({color: c, roughness: 0.6, normalMap: seal, clearcoat: 0.12})); o.castShadow = false; o.position.set(0.12, y, 1.0); o.rotation.z = r;}
  // its pair, for the other foot: the same rubber mirrored, with a stamp that still reads
  const mate = {sole: new THREE.Group(), strap: new THREE.Group()}; for (const [from, to] of [[hero.sole, mate.sole], [hero.strap, mate.strap]]) for (const o of from.children as THREE.Mesh[]) {const c = o.clone(); if (o.material === one) c.material = two; if (o.geometry === og) {c.scale.x = -1; c.position.x = 0.12;} to.add(c);}
  for (const g of [hero.sole, hero.strap, mate.sole, mate.strap]) {g.matrixAutoUpdate = false; scene.add(g);}

  // the field: every one the same sandal, set down by hand, never quite straight
  const coarse = parts(false), seats: {l: Leap; t0: number; col: string; late: boolean}[] = [];
  for (let r = -5; r <= 5; r++) for (let c = -5; c <= 5; c++) {const side = Math.sign(c) || 1; if (c === 0) continue; const x = side * (10.4 + 5.6 * (Math.abs(c) - 0.5)) + 1.0 * (hash(r, c + 40) - 0.5), z = r * 12.1 + (c % 2 ? 0 : 5.6) + 2 * (hash(r + 9, c) - 0.5); if (Math.abs(x - HOME[0]) < 8 && Math.abs(z - 11) < 12) continue; /* the hero's own place stays bare, with the footprints, in every shot */ const late = Math.abs(x - HOME[0] - 3) < 9 && Math.abs(z - HOME[2] - 4) < 17;
    const a = 0.42 * (hash(r, c) - 0.5) + (hash(c, r + 5) > 0.8 ? Math.PI : 0), y = ground(x, z) + THICK / 2 + 0.24, d = Math.hypot(x, z); seats.push({late, t0: LAND - 2 + d * 0.42 + 3 * hash(r, c + 7), col: COLOURS[Math.floor(hash(r * 3 + 1, c * 7 + 2) * COLOURS.length)], l: {from: [x, y, z], to: [x + 0.4 * side, y, z], turn0: a, turn1: a + 0.5 * (hash(r + 2, c + 3) - 0.5), high: 7 + 3 * hash(c, r), long: 17, open: 1.7}});}
  for (let i = 1; i < seats.length; i++) for (let k = 0; k < 6 && seats.slice(Math.max(0, i - 11), i).some((o) => o.col === seats[i].col && Math.hypot(o.l.from[0] - seats[i].l.from[0], o.l.from[2] - seats[i].l.from[2]) < 13); k++) seats[i].col = COLOURS[(COLOURS.indexOf(seats[i].col) + 1) % COLOURS.length];
  const N = seats.length, inst = (g: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], coloured: boolean) => {const o = new THREE.InstancedMesh(g, mat, N); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (coloured) seats.forEach((s, i) => o.setColorAt(i, tint.set(s.col))); scene.add(o); return o;};
  const fs = [inst(coarse.white, whiteM, false), inst(coarse.colour, [face('#ffffff', 1.5), side('#ffffff')], true)], ft = [inst(coarse.arms[0], strap('#ffffff', true), true), inst(coarse.arms[1], strap('#ffffff', false), true), inst(coarse.post, new THREE.MeshPhysicalMaterial({roughness: 0.42}), true)];

  // the board: resin over foam, a wooden stringer, a red pin line, wax where the feet go; the name is on the deck, which nobody sees until it has fallen
  const board = new THREE.Group(), half = (v: number) => {const e = Math.abs(v), nose = v > 0 ? 0.5 : 0.62; return (BW / 2) * Math.pow(clamp(1 - Math.pow(e, v > 0 ? 2.5 : 3.4)), nose);};
  const NU = 120, NV = 40, bp: number[] = [], bu: number[] = [], bi: number[] = []; for (let i = 0; i <= NU; i++) {const v = -Math.cos((Math.PI * i) / NU), w = Math.max(half(v), 0.02), th = DECK * 0.5 * Math.pow(clamp(1 - Math.abs(v) ** 5), 0.6) + 0.04; for (let j = 0; j <= NV; j++) {const a = (j / NV) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * w, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * th + 1.6 * clamp(v - 0.72) ** 1.6 * 4; bp.push(x, y, v * (BL / 2)); bu.push(0.5 + x / BW, 0.5 - v / 2);}}
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {const a = i * (NV + 1) + j, b = a + NV + 1; bi.push(a, a + 1, b, b, a + 1, b + 1);} const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2)); bg.setIndex(bi); bg.computeVertexNormals();
  const BLANK = '#f5efdf', art = (deck: boolean, name: boolean) => paint(1200, 4096, (c) => {const W = 1200, H = 4096; c.fillStyle = BLANK; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {c.fillStyle = `rgba(150,110,50,${0.018 * hash(i, 1)})`; c.beginPath(); c.ellipse(hash(i, 2) * W, hash(i, 3) * H, 20 + 90 * hash(i, 4), 10 + 40 * hash(i, 5), hash(i, 6) * 6, 0, 7); c.fill();}
    const edge = (inset: number) => {c.beginPath(); for (const s of [1, -1]) for (let k = 0; k <= 160; k++) {const v = (-1 + (2 * k) / 160) * s * 0.975, x = (Math.max(0, half(v) - inset) / BW) * s; c[k || s < 0 ? 'lineTo' : 'moveTo']((0.5 + x) * W, (0.5 + v / 2) * H);} c.closePath();};
    {c.save(); edge(0); c.clip(); c.fillStyle = '#e8182a'; for (const [y, h] of [[0.2, 0.05], [0.265, 0.018], [0.295, 0.008]]) c.fillRect(0, y * H, W, h * H); c.restore();}
    c.strokeStyle = '#e8182a'; c.lineWidth = 13; edge(1.25); c.stroke(); c.lineWidth = 4; edge(1.75); c.stroke();
    c.fillStyle = '#b98a50'; c.fillRect(W / 2 - 7, 0, 14, H * (name ? 0.375 : 1)); if (name) c.fillRect(W / 2 - 7, H * 0.535, 14, H); c.fillStyle = 'rgba(70,40,10,.35)'; c.fillRect(W / 2 - 8, 0, 2, H * (name ? 0.375 : 1)); if (name) c.fillRect(W / 2 - 8, H * 0.535, 2, H);
    if (deck && name) {c.fillStyle = '#ff0303'; const w = 850; wordmark(c, (W - w) / 2, H * 0.4, w); c.fillStyle = INK; c.font = '800 112px Film'; c.textAlign = 'center'; c.letterSpacing = '-2px'; c.fillText('Top. Desde 1994.', W / 2, H * 0.505);}});
  // `W / BW` and `H / BL` differ a little: 58.5 and 56.9 px a unit, so the wordmark keeps its shape within 3%
  const wax = noise(512, 0, 1, 0.55, [9, 32]), resin = {color: '#ffffff', roughness: 0.34, bumpMap: wax, bumpScale: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.7}, full = art(true, true), bare = art(true, false), deckM = new THREE.MeshPhysicalMaterial({...resin, map: bare}), ink = {value: full as THREE.Texture}, told = {value: new THREE.Vector2()}, backM = new THREE.MeshPhysicalMaterial({...resin, map: art(false, false), emissive: '#b98f5c', emissiveIntensity: 0.16});
  deckM.onBeforeCompile = (o) => {Object.assign(o.uniforms, {ink, told}); o.fragmentShader = `uniform sampler2D ink; uniform vec2 told;\n${o.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>
{float row = vMapUv.y > 0.527 ? told.x : told.y; diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(ink, vMapUv).rgb, smoothstep(0.0, 0.05, row * 1.05 - vMapUv.x));}`);};
  // the deck is the upper half of the section, the bottom the lower one
  const deckI: number[] = [], backI: number[] = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) deckI === deckI && (j < NV / 2 ? deckI : backI).push(...bi.slice(6 * (i * NV + j), 6 * (i * NV + j) + 6)); bg.setIndex([...deckI, ...backI]); bg.addGroup(0, deckI.length, 0); bg.addGroup(deckI.length, backI.length, 1);
  const plank = new THREE.Mesh(bg, [deckM, backM]); plank.castShadow = plank.receiveShadow = true; plank.userData.wordless = () => {ink.value = bare;}; board.add(plank); scene.add(board);
  const said = new THREE.Object3D(); said.rotation.x = -Math.PI / 2; said.position.y = DECK * 0.5; said.userData.read = () => (told.value.y >= 1 ? [{text: 'Top. Desde 1994.', line: 'Top. Desde 1994.', box: [-5.8, -1.2, 5.8, 0.4]}] : []); board.add(said);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20), sand); mound.scale.set(9.5, 2.6, 4.2); mound.position.set(0, -0.5, -BL / 2 + 0.6); mound.castShadow = mound.receiveShadow = true; scene.add(mound);
  // drops of the sea still on the deck
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.34, envMapIntensity: 2.4, clearcoat: 1}), 420); drops.frustumCulled = false; for (let i = 0; i < 420; i++) {const v = 1.7 * (hash(i, 70) - 0.5), x = 1.7 * (hash(i, 71) - 0.5) * half(v), s = 0.05 + 0.24 * hash(i, 72) ** 4; m.compose(new THREE.Vector3(x, DECK * 0.5 * (1 - Math.abs(x / (half(v) + 1e-3)) ** 3 * 0.32) + 0.03, v * 36), q.identity(), new THREE.Vector3(s * (1 + 0.4 * hash(i, 73)), s * 0.4, s)); drops.setMatrixAt(i, m);} board.add(drops);

  // sand thrown up by the board
  const SPRAY = 7000, spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), new THREE.MeshStandardMaterial({color: '#e9c086', roughness: 0.9}), SPRAY); spray.castShadow = true; spray.frustumCulled = false; scene.add(spray);
  // the shade of a palm that is never in the picture
  const palm = new THREE.Group(), shade = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false, side: THREE.DoubleSide}), leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(4, 0.5, 9, 0); leaf.quadraticCurveTo(4, -0.45, 0, 0); const leafG = new THREE.ShapeGeometry(leaf, 6);
  for (let f = 0; f < 2; f++) {const frond = new THREE.Group(); for (let i = 0; i < 30; i++) for (const s of [1, -1]) {const o = new THREE.Mesh(leafG, shade); o.castShadow = true; o.position.x = 1.15 * i; o.rotation.z = s * (1.25 - 0.022 * i); o.scale.set(1, 1.7, 1).multiplyScalar(0.55 + 0.9 * Math.sin((Math.PI * (i + 3)) / 36)); frond.add(o);} const rib = new THREE.Mesh(new THREE.PlaneGeometry(36, 0.4), shade); rib.position.x = 17; rib.castShadow = true; frond.add(rib); frond.rotation.z = -0.35 + 0.8 * f; palm.add(frond);} scene.add(palm);

  const hid = words(scene, ['A cor ficava', 'embaixo.'], 0.6, [0, 0, 0], {family: 'Film', weight: 800, colour: INK, glow: 0, track: -0.045, leading: 0.98}), turnW = words(scene, ['Até os surfistas', 'virarem.'], 1.6, [0, 0, 0], {family: 'Film', weight: 800, colour: INK, glow: 0, track: -0.045, leading: 0.98});
  for (const o of [hid]) {const w = o.material as THREE.MeshStandardMaterial; w.fog = false; w.envMapIntensity = 0; o.receiveShadow = false;} turnW.rotation.x = -Math.PI / 2;
  const sun = keyLight(scene, '#fff0d2', 0.5), fill = new THREE.HemisphereLight('#bfe6f5', '#d9a665', 1.0); scene.add(fill); sun.shadow.mapSize.set(3072, 3072); sun.shadow.normalBias = 0.05;

  // invented: heights, lengths and turns of the leaps, the 2.5 power of the board's fall, its bounce, the speed of the wave of colour (0.42 frame a unit)
  const MATE: Leap = {from: [31, THICK, 31], to: [-2.5, DECK + THICK / 2 + 0.1, 14.6], turn0: -0.7, turn1: 0.14, high: 11, long: 24, open: 2, start: 0.1}, FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);
  const HERO: Leap = {from: HOME, to: [2.5, DECK + THICK / 2 + 0.1, 14.2], turn0: 0, turn1: -0.16, high: 8.6, long: LAND - HIT, open: 2.3, start: 0.16, drift: [0.76, -2.4]}, A = new THREE.Matrix4(), B = new THREE.Matrix4();
  // the leap in slow motion while we are near it: the time that passes in the air is bent, the ends are not
  const flight = (t: number) => key(t, [[HIT, 0], [AIR, 0.12], [AIR + 12, 0.27], [TOP - 14, 0.72], [TOP, 0.88], [LAND, 1], [LAND + 30, 2]]);

  const at = (t: number, [lx, ly]: [number, number]): Shot => {
    const a = t < STAND, b = t >= STAND && t < AIR, c = t >= AIR && t < TOP, d = t >= TOP;
    told.value.set(clamp((t - DOWN - 8) / 20), clamp((t - PAIR - 1) / 11)); // the name in the descent; the line when the pair is complete
    // the board: it stands in the sand, leans, falls towards us, bounces a little
    const fall = clamp((t - STAND + 2) / (HIT - STAND + 2)) ** 2.5, ring = t > HIT ? 0.1 * Math.exp(-(t - HIT) / 4) * Math.abs(Math.sin((t - HIT) * 0.52)) : 0, tilt = (Math.PI / 2) * (1 - fall) * 0.985 + ring; board.visible = !a; mound.visible = b;
    board.position.set(0, 0, 0); board.rotation.set(-tilt, 0, 0); board.position.set(0, DECK * 0.5 + (BL / 2 - 4) * Math.sin(tilt), -BL / 2 + (BL / 2) * Math.cos(tilt));
    const g = Math.max(0, t - HIT);
    gesture(HERO, flight(t), A, B); hero.sole.matrix.copy(A); hero.strap.matrix.copy(B); hero.sole.matrixWorldNeedsUpdate = hero.strap.matrixWorldNeedsUpdate = true;
    gesture(MATE, (t - PAIR + 24) / 24, A, B); mate.sole.visible = mate.strap.visible = t > PAIR - 24; mate.sole.matrix.copy(A).multiply(FLIP); mate.strap.matrix.copy(B).multiply(FLIP); mate.sole.matrixWorldNeedsUpdate = mate.strap.matrixWorldNeedsUpdate = true;
    const jolt = (x: number, z: number) => {const s = g - Math.hypot(x, z * 0.4) * 0.1; return s > 0 ? 1.5 * Math.exp(-s / 7) * Math.abs(Math.sin(s * 0.42)) : 0;};
    seats.forEach((s, i) => {gesture(s.l, (t - s.t0) / s.l.long, A, B); const j = t < s.t0 ? jolt(s.l.from[0], s.l.from[2]) : 0; A.elements[13] += j; B.elements[13] += j; if (s.late && !d) {A.makeScale(0, 0, 0); B.makeScale(0, 0, 0);} for (const o of fs) o.setMatrixAt(i, A); for (const o of ft) o.setMatrixAt(i, B);}); for (const o of [...fs, ...ft]) {o.instanceMatrix.needsUpdate = true; o.visible = true;}
    spray.visible = (b || c) && g > 0; if (spray.visible) {for (let i = 0; i < SPRAY; i++) {const v = 1.9 * (hash(i, 30) - 0.5), s = hash(i, 31) > 0.5 ? 1 : -1, x0 = s * half(v), w = 0.2 + 0.7 * hash(i, 32), up = 0.35 + 1.5 * hash(i, 33) ** 1.6, x = x0 + s * w * g * 0.8, y = 0.2 + up * g - 0.055 * g * g; m.compose(new THREE.Vector3(x, Math.max(ground(x, v * 36), y), v * 36 + (hash(i, 34) - 0.5) * g), q.setFromEuler(e3.set(i + g * 0.3, i, g * 0.2)), new THREE.Vector3(1, 1, 1).multiplyScalar(0.35 + 1.7 * hash(i, 35) ** 3)); spray.setMatrixAt(i, m);} spray.instanceMatrix.needsUpdate = true;}
    grit.visible = a || b; hid.visible = a; turnW.visible = c; dome.visible = a || b; scene.background = null; sea.visible = foam.visible = a || b; drops.visible = d;

    // one sun, low, from the upper left; it is brought round a little for each shot
    const dir: V3 = a ? [60, 34, -14] : b ? [-70, 62, 6] : c ? [-52, 66, -44] : [-62, 62, -48], aim: V3 = a ? HOME : b ? [2, 0, 0] : c ? [15, 0, 10] : [0, 0, 6], dist = a ? 0.62 : b || d ? 1.9 : 0.8;
    sun.target.position.set(...aim); sun.position.set(aim[0] + dir[0] * dist + lx * 2.4 * dist, aim[1] + dir[1] * dist + ly * 2.4 * dist, aim[2] + dir[2] * dist); sun.intensity = a ? 2.7 : 3.1; const L = Math.hypot(...dir) * dist; sun.angle = Math.atan((a ? 14 : c ? 38 : b ? 62 : key(t, [[DOWN, 66], [NAME, 34]], IO)) / L); sun.penumbra = 0.15; sun.shadow.camera.near = L * 0.3; sun.shadow.camera.far = L * 2; fill.intensity = a ? 0.62 : 0.6;
    palm.visible = d; const sway = 0.035 * Math.sin(t / 17); {palm.position.set(aim[0] + dir[0] * 0.45 + (c ? -11 : -30), 30, aim[2] + dir[2] * 0.45 + (c ? -20 : -47));} palm.rotation.set(-Math.PI / 2, 0, sway - 0.7); palm.scale.setScalar(d ? 1.35 : 0.62);

    if (a) {const u = IO(clamp((t + 3) / 44)), th = 0.22 + (1.72 - 0.22) * u + 0.0012 * t, rad = 6.2 + 4.6 * u, s: Shot = {pos: [HOME[0] + Math.sin(th) * rad, 3.3 - 1.75 * u, HOME[2] + 0.4 + Math.cos(th) * rad], look: mix([HOME[0] + 0.1, 0.6, HOME[2] - 0.5], [HOME[0], 2.0, HOME[2] - 0.6], u), fov: 40, aperture: 0.035 + 0.075 * u, roll: 0}; s.focus = 4.2 + 4.9 * u;
      hid.position.set(HOME[0] + 1.1, 3.4, HOME[2] - 0.69); hid.rotation.set(0, Math.PI / 2, 0); hid.write(clamp((t - 29) / 11)); return s;}
    if (b) {const k = clamp((t - STAND) / (AIR - STAND)), hit = g > 0 ? 0.7 * Math.exp(-g / 2.8) * Math.sin(g * 2.2) : 0; const lift = 5 * S((t - HIT + 7) / 11); /* invented: the camera rises with the blow, so that the red bands of the deck are seen */ return {pos: [21 - k, 5 + 1.6 * k + lift + hit, 40 - 1.5 * k], look: [6 + 3.5 * k, 18 - 16.5 * S((t - STAND - 10) / 17) + hit, -6], fov: 56, aperture: 0.16, focus: 30, roll: -1.5};}
    if (c) {const k = (t - AIR) / (TOP - AIR); turnW.position.set(16.2, 0.3, 17); turnW.write(clamp((t - AIR - 5) / 16)); return {pos: mix([16.6, 37, 14.6], [16, 35, 14], k), look: mix([16.6, 0, 11.7], [16, 0, 11.6], k), fov: 38, aperture: 0.42, focus: 31, roll: 0};}
    const e = IO(clamp((t - DOWN) / (NAME - DOWN))), far = 122 - 56 * (1 - IO(clamp((t - TOP + 4) / 28))), dst = far * Math.pow(50 / far, e) - 1.6 * clamp((t - NAME) / (DURATION - NAME)); // by a factor, so that the descent feels even
    return {pos: [0, dst, 8 + 0.16 * dst - 4 * e], look: mix([0, 0, 2], [0, 0, 4.6], e), fov: 52, aperture: 0.35, focus: dst, roll: mix([5], [0], e)[0]};
  };
  return {scene, at};
};
