// An exercise mat that really rolls: a strip whose arc length is kept, flat up to `a` and wound on a spiral after it. a = L: flat; a = 0: a full roll at the
// strip's first end; a < 0: the roll has travelled -a further on, turning without sliding.
import * as THREE from 'three';
export const L = 6.2, W = 2.1, H = 0.15, PITCH = 0.168, CORE = 0.15, INNER = 3.5;
const rho = (s: number) => Math.sqrt(CORE * CORE + (s * PITCH) / Math.PI), phi = (s: number) => ((2 * Math.PI) / PITCH) * (rho(s) - CORE), N = 260, B = 0.045, RC = 0.32;
export const FULL = rho(L);
const half = (u: number) => {const d = Math.min(u, L - u); return W / 2 - (d < RC ? RC - Math.sqrt(RC * RC - (RC - d) ** 2) : 0);};
const US = Array.from({length: N}, (_, i) => {const x = i / (N - 1); return L * (x - Math.sin(2 * Math.PI * x) / (2 * Math.PI) * 0.75);}); // stations crowd at the round corners
// loop round the section, from the top's edge down and back: [side, inset, v, nz, nv]
const LOOP: [number, number, number, number, number][] = [[1, B, 0.5, 0, 1], [1, B * 0.3, 0.5 - (B * 0.3) / H, 0.7, 0.7], [1, 0, 0.5 - B / H, 1, 0], [1, 0, -0.5 + B / H, 1, 0], [1, B, -0.5, 0, -1], [-1, B, -0.5, 0, -1], [-1, 0, -0.5 + B / H, -1, 0], [-1, 0, 0.5 - B / H, -1, 0], [-1, B * 0.3, 0.5 - (B * 0.3) / H, -0.7, 0.7], [-1, B, 0.5, 0, 1]];

/** `flip`: which way its print reads (false: x to the right, seen from +z; true: from -z). The strip starts at the outer end of the place. */
export const mat = (parent: THREE.Object3D, top: THREE.Material, body: THREE.Material, flip: boolean) => {
  const strip = (cols: number, closed: boolean) => {const g = new THREE.BufferGeometry(), n = N * cols + 8, idx: number[] = []; for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < cols - 1; j++) {const p = i * cols + j, q = p + cols; idx.push(p, q, p + 1, p + 1, q, q + 1);} if (closed) for (const o of [0, 4]) {const p = N * cols + o; idx.push(p, p + 1, p + 2, p + 2, p + 1, p + 3);} g.setIndex(idx); return g;};
  const gt = strip(2, false), gb = strip(LOOP.length, true), group = new THREE.Group(); parent.add(group);
  for (const m of [top, body]) m.side = THREE.DoubleSide;
  for (const [g, m] of [[gt, top], [gb, body]] as const) {const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; group.add(e);}
  let last = NaN;
  const set = (a: number) => {if (a === last) return; last = a; const s = L - Math.max(0, a), r = rho(s), ph = phi(s) + Math.max(0, -a) / r, x0 = INNER + L;
    const frame = (u: number) => {if (u <= a) return [x0 - u, H / 2, 0, 1]; const q = L - u, R = rho(q), y = ph - phi(q); return [x0 - a - R * Math.sin(y), H / 2 + r - R * Math.cos(y), Math.sin(y), Math.cos(y)];}; // centre line x, y; normal x, y
    const put = (g: THREE.BufferGeometry, i: number, u: number, f: number[], z: number, v: number, n: [number, number, number]) => {g.attributes.position.setXYZ(i, f[0] + f[2] * v * H, f[1] + f[3] * v * H, z); g.attributes.normal.setXYZ(i, ...n); g.attributes.uv.setXY(i, flip ? u / L : 1 - u / L, (flip ? z : -z) / W + 0.5);};
    US.forEach((u, i) => {const f = frame(u), w = half(u); [-1, 1].forEach((k, j) => put(gt, i * 2 + j, u, f, k * (w - B), 0.5, [f[2], f[3], 0])); LOOP.forEach(([k, inset, v, nz, nv], j) => put(gb, i * LOOP.length + j, u, f, k * (w - inset), v, [f[2] * nv, f[3] * nv, nz]));});
    [0, L].forEach((u, e) => {const f = frame(u), w = half(u), d = e ? -1 : 1; [[-1, 0.5], [1, 0.5], [-1, -0.5], [1, -0.5]].forEach(([k, v], j) => put(gb, N * LOOP.length + e * 4 + j, u, f, k * w, v, [d * f[3], -d * f[2], 0]));});
    for (const g of [gt, gb]) for (const k of ['position', 'normal', 'uv']) g.attributes[k].needsUpdate = true;};
  set(L); return {group, set};
};
