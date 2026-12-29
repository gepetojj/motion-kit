// Matter, light and words for a 3D stage (kit/lens.tsx), taken from the films that scored 9.5 and 10. Call them inside `build`. Everything is a pure
// function of its arguments: hash() instead of Math.random.
import {faceName} from './names';
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V3 = [number, number, number];
export const hash = (x: number, y = 0) => {let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;};
export const mix = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u) as V3;

/** Load the faces before anything is painted: a texture drawn too early falls back to a serif without an error. */
export const loadFaces = (faces: {family: string; file: string; weight: string}[]) => Promise.all(faces.map(async (f) => {document.fonts.add(await new FontFace(faceName(f.family), `url(${staticFile(f.file)})`, {weight: f.weight}).load());}));

export const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, colour = true) => {const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!);
  const t = new THREE.CanvasTexture(e); t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;};

/** Slow clouds plus grain, tiling: for roughnessMap (lo 0.3, hi 1, grain 0.25) and bumpMap (lo 0, hi 1, grain 0.75). What makes a colour a surface. */
export const noise = (size: number, lo: number, hi: number, grain: number, repeat: [number, number] = [1, 1]) => {
  const at = (x: number, y: number) => {const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, c = (a: number, b: number) => hash(a % 32, b % 32); return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v;};
  const t = paint(size, size, (c) => {const d = c.createImageData(size, size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {const u = (x / size) * 32, v = (y / size) * 32,
    n = 0.5 * at(u / 4, v / 4) + 0.3 * at(u, v) + 0.2 * at(u * 3, v * 3), w = 255 * (lo + (hi - lo) * (n * (1 - grain) + hash(x, y + 999) * grain)), o = (y * size + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = w; d.data[o + 3] = 255;} c.putImageData(d, 0, 0);}, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); return t;};

/** A normal map from a height function that tiles over 0..1: for close-ups and macros, where a bumpMap turns blocky. `depth` 2 to 10. */
export const normals = (size: number, height: (x: number, y: number) => number, depth: number) => {const a = new Float32Array(size * size), n = size; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = height(x / n, y / n);
  const t = paint(n, n, (c) => {const d = c.createImageData(n, n), q = (i: number, j: number) => a[((j + n) % n) * n + ((i + n) % n)]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {const dx = (q(x - 1, y) - q(x + 1, y)) * depth, dy = (q(x, y + 1) - q(x, y - 1)) * depth, l = Math.hypot(dx, dy, 1), o = (y * n + x) * 4;
    d.data[o] = 127.5 + (127.5 * dx) / l; d.data[o + 1] = 127.5 + (127.5 * dy) / l; d.data[o + 2] = 127.5 + 127.5 / l; d.data[o + 3] = 255;} c.putImageData(d, 0, 0);}, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;};
/** Height of a woven twill, for `normals` (1024, twill(32), 5). `threads` a multiple of 4, so that it tiles. */
export const twill = (threads: number) => (x: number, y: number) => {const u = x * threads, v = y * threads, i = Math.floor(u), j = Math.floor(v), fu = u - i - 0.5, fv = v - j - 0.5, over = (((i + j) % 4) + 4) % 4 < 2, bend = (f: number, g: number) => Math.sqrt(Math.max(0, 1 - 3.4 * f * f)) * (0.72 + 0.28 * Math.cos(g * 2.2));
  return (over ? bend(fu, fv) : 0.78 * bend(fv, fu)) + 0.12 * hash(Math.floor(x * 1024), Math.floor(y * 1024));};

/** How far the camera must stand for `width` world units to fit across the frame (`fov` is vertical). In 9:16 that is far: check every line of words with it. */
export const reach = (width: number, fov: number, aspect: number) => width / (2 * Math.tan((fov * Math.PI) / 360) * aspect);

/** What metal and lacquer reflect: a dark room with bright panes. Without it metal is black. `panes`: colour (may pass 1), width, height, position. */
export const room = (renderer: THREE.WebGLRenderer, scene: THREE.Scene, base: THREE.ColorRepresentation, panes: [V3, number, number, V3][], intensity = 1) => {const r = new THREE.Scene(); r.background = new THREE.Color(base);
  for (const [c, w, h, p] of panes) {const e = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(...c), side: THREE.DoubleSide})); e.position.set(...p); e.lookAt(0, 0, 0); r.add(e);}
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(r, 0.015).texture; scene.environmentIntensity = intensity;};

/** The one lamp, with shadows. In `at`, offset its position by the `lamp` argument times its size (0.5 to 1.6 units): that is what softens the shadows. */
export const keyLight = (scene: THREE.Scene, colour: THREE.ColorRepresentation, angle = 0.45) => {const l = new THREE.SpotLight(colour, 1, 0, angle, 0.6, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.03;
  l.shadow.camera.near = 4; l.shadow.camera.far = 200; scene.add(l, l.target); return l;};
/** A blind between the lamp and the scene: the shadow of a place that is never shown. Put it halfway to the lamp and `lookAt` the lamp. */
export const blind = (scene: THREE.Scene, slats = 16, width = 40, gap = 1.15) => {const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false}); for (let i = 0; i < slats; i++) {const e = new THREE.Mesh(new THREE.BoxGeometry(width, gap * 0.54, 0.05), m); e.position.y = (i - (slats - 1) / 2) * gap; e.castShadow = true; g.add(e);} scene.add(g); return g;};

export type Words = {family: string; weight?: number; colour?: string; glow?: number; align?: 'left' | 'center'; track?: number; leading?: number; max?: number};
/** Words painted on a surface: the light falls on them and shadows cross them. Measured, so they are never cut. `size` is the type size in world units;
 *  `max` a width it shrinks to fit. `.write(0..1)` writes the lines from left to right.
 *  Marked as words: `npm run gate` hides them to ask whether the picture stands without them. */
export const words = (parent: THREE.Object3D, lines: string[], size: number, at: V3, o: Words) => {
  const {weight = 700, colour = '#f3eee6', glow = 0.1, align = 'center', track = -0.03, leading = 1.02, max = Infinity} = o, px = 200, pad = 40, font = `${weight} ${px}px "${o.family}"`, pc = document.createElement('canvas').getContext('2d')!; pc.font = font; pc.letterSpacing = `${track * px}px`;
  const w = Math.ceil(Math.max(...lines.map((v) => pc.measureText(v).width))) + pad * 2, lh = px * leading, h = Math.ceil(lh * lines.length + pad * 2), k = Math.min(size / px, max / (w - pad * 2));
  const t = paint(w, h, (c) => {c.font = font; c.letterSpacing = `${track * px}px`; c.fillStyle = '#fff'; c.textAlign = align; lines.forEach((v, i) => c.fillText(v, align === 'left' ? pad : w / 2, pad + px * 0.8 + i * lh));});
  const e = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshStandardMaterial({color: colour, map: t, emissive: colour, emissiveMap: t, emissiveIntensity: glow, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
  // Which line owns each point: with tight leading the accent of a capital reaches into the line above, so a cut by height shows it too early. Painted as a map, one grey for each line.
  const n = lines.length, owner = paint(w, h, (c) => {c.font = font; c.letterSpacing = `${track * px}px`; c.textAlign = align; c.lineWidth = 8; c.lineJoin = 'round'; for (const pass of ['strokeText', 'fillText'] as const) lines.forEach((v, i) => {const g = Math.round((255 * (i + 1)) / n); c.fillStyle = c.strokeStyle = `rgb(${g},${g},${g})`; c[pass](v, align === 'left' ? pad : w / 2, pad + px * 0.8 + i * lh);});}, false);
  owner.minFilter = owner.magFilter = THREE.NearestFilter; owner.generateMipmaps = false;
  const cut = {value: 1}, rows = {value: n}, own = {value: owner}; // the line count is a uniform: written into the code, three.js would reuse one text's program for another and cut it
  e.material.onBeforeCompile = (s) => {Object.assign(s.uniforms, {cut, rows, own}); s.fragmentShader = `uniform float cut, rows; uniform sampler2D own;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\nif (cut < 1.0) {float line = floor(texture2D(own, vMapUv).r * rows + 0.5); if (line < 1.0 || (line - 1.0 + vMapUv.x) / rows > cut) discard;}`);};
  e.position.set(at[0] + (align === 'left' ? (w * k) / 2 : 0), at[1], at[2] + 0.015); e.receiveShadow = true; e.userData.words = true; parent.add(e);
  // for `npm run check` (kit/scenetext.ts): each line that is written to its end, where it stands on the plane
  const wide = lines.map((v) => pc.measureText(v).width); e.userData.read = () => lines.flatMap((text, i) => {const x0 = align === 'left' ? pad : (w - wide[i]) / 2, y = h / 2 - pad - i * lh; return text.trim() && (i + (x0 + wide[i]) / w) / n <= cut.value + 1e-6 ? [{text, line: lines.join(' '), box: [(x0 - w / 2) * k, (y - px) * k, (x0 + wide[i] - w / 2) * k, y * k]}] : [];}); return Object.assign(e, {write: (u: number) => {cut.value = u;}});};

/** A window of milk glass in a frame, lit from behind: interface as an object. Returns the group and `lit(0..1.2)`; give it a PointLight of the same colour in front. */
export const litPanel = (parent: THREE.Object3D, lines: string[], small: string, w: number, h: number, at: V3, size: number, tone: {centre: string; edge: string; ink: string}, frame: THREE.Material, family: string) => {
  const k = 150, W = w * k, H = h * k, draw = (text: boolean) => paint(W, H, (c) => {const r = c.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H / 2, W * 0.62); r.addColorStop(0, tone.centre); r.addColorStop(1, tone.edge); c.fillStyle = r; c.fillRect(0, 0, W, H); if (!text) return;
    let z = size; c.letterSpacing = '0px'; c.font = `700 ${z * k}px "${family}"`; const wide = Math.max(...lines.map((v) => c.measureText(v).width)), room = W - 0.84 * k; if (wide > room) z *= room / wide; // never cut a word
    c.fillStyle = tone.ink; const lh = z * 1.16 * k, top = (H - lh * lines.length - (small ? 0.55 * k : 0)) / 2; if (small) {c.font = `600 ${0.4 * k}px "${family}"`; c.globalAlpha = 0.72; c.fillText(small, 0.42 * k, top + 0.38 * k); c.globalAlpha = 1;}
    c.font = `700 ${z * k}px "${family}"`; lines.forEach((v, i) => c.fillText(v, 0.42 * k, top + (small ? 0.55 * k : 0) + z * 0.86 * k + i * lh));});
  const g = new THREE.Group(), full = draw(true), blank = draw(false), m = new THREE.MeshPhysicalMaterial({color: '#0a090d', roughness: 0.95, specularIntensity: 0.1, emissive: '#fff', emissiveMap: full, emissiveIntensity: 0}); g.position.set(...at);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), f = 0.16; glass.position.z = 0.1; glass.userData.wordless = () => {m.emissiveMap = blank;}; glass.userData.read = () => (m.emissiveIntensity > 0.25 ? [{text: lines.join(' '), line: lines.join(' '), box: [-w / 2 + 0.42, -h / 2 + 0.3, w / 2 - 0.42, h / 2 - 0.3]}] : []); g.add(glass);
  for (const [x, y, a, b] of [[0, h / 2 + f / 2, w + 2 * f, f], [0, -h / 2 - f / 2, w + 2 * f, f], [w / 2 + f / 2, 0, f, h], [-w / 2 - f / 2, 0, f, h]]) {const e = new THREE.Mesh(new RoundedBoxGeometry(a, b, 0.34, 2, 0.05), frame); e.position.set(x, y, 0.12); e.castShadow = e.receiveShadow = true; g.add(e);}
  parent.add(g); return {group: g, lit: (v: number) => {m.emissiveIntensity = v;}};};

/** A turned part (plug, knob, socket, bell) from a profile of [radius, z] pairs, from one end to the other; its axis is z, not three.js's usual y (stand it up with rotateX(-Math.PI / 2)). Close to the camera
 *  every step of the profile shows: round a shoulder with 8 or more pairs along the curve and use 96 `sides`. */
export const turned = (profile: [number, number][], sides = 40) => new THREE.LatheGeometry((profile[0][1] > profile.at(-1)![1] ? [...profile].reverse() : profile).map(([r, z]) => new THREE.Vector2(r, z)), sides).rotateX(Math.PI / 2);

/** A braided cord. Call the returned function in `at` with the points it passes through; give the middle ones a lag so that it whips. */
export const cord = (parent: THREE.Object3D, colour: THREE.ColorRepresentation, radius = 0.17, length = 16) => {
  const b = paint(256, 256, (c) => {c.fillStyle = '#555'; c.fillRect(0, 0, 256, 256); for (let i = -8; i < 16; i++) for (const s of [1, -1]) for (let k = 0; k < 8; k++) {if ((k + i) % 2 === (s > 0 ? 0 : 1)) continue;
    c.save(); c.translate(i * 32 + (s > 0 ? k * 32 : 256 - k * 32), k * 32 + 16); c.rotate((s * Math.PI) / 4); const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#222'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#222'); c.fillStyle = g; c.fillRect(-22, -11, 44, 22); c.restore();}}, false);
  b.wrapS = b.wrapT = THREE.RepeatWrapping; b.repeat.set(length * 1.1, 2); const e = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({color: colour, roughness: 0.75, bumpMap: b, bumpScale: 3.2, map: b})); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; parent.add(e);
  return (points: V3[]) => {e.geometry.dispose(); e.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 110, radius, 14);};};
