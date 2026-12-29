// "O número que ninguém digita": one figure, R$ 289,90, leaves a Pix receipt and walks through the screens of the product: the sale, the approval, the
// commission, the week. Four screens on one wall, filmed close; the last shot shows the wall.
import * as THREE from 'three';
import {clamp, decay, IO, key, lerp} from '../kit/core';
import type {Shot, Stage} from '../kit/lens';
import {hash, keyLight, loadFaces, mix, noise, paint, room, words, type V3} from '../kit/matter';
import {card, counter, face, pointer, pool} from '../kit/panel';
import {LOGO} from './logo';
import {APPROVE, ARRIVE, BLOCK, CLICK, DURATION, LAND, LIFT, PAY, S2, S3, S4, S5, S6, S7, S8, SCAN} from './timing';

const LX = 7.6, R = 'Red Hat', D = 'Clash', C = {ink: '#ffffff', dim: '#8d89a8', faint: 'rgba(255,255,255,.09)', violet: '#5848ff', lilac: '#a29cfc', paper: '#f4f1ea', dark: '#17151f', amber: '#ffb547'};
const A: V3 = [-13, 0, 0], B: V3 = [-1.2, 2.3, 0], K: V3 = [-1.2, -5.55, 0], W: V3 = [11.2, 0, 0]; // conversation, sale, commission, week
const out = (u: number) => 1 - (1 - clamp(u)) ** 3, seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), br = (v: number) => v.toFixed(2).replace('.', ','), money = (v: number) => {const [i, d] = v.toFixed(2).split('.'); return `R$ ${i.replace(/\B(?=(\d{3})+$)/g, '.')},${d}`;};
/** Camera at `dist` from the point it looks at; `yaw` to the right, `pitch` from below (degrees). */
const cam = (look: V3, dist: number, yaw: number, pitch: number, fov: number, aperture: number, roll = 0): Shot => {const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180; return {pos: [look[0] + dist * Math.sin(y) * Math.cos(p), look[1] - dist * Math.sin(p), look[2] + dist * Math.cos(y) * Math.cos(p)], look, fov, aperture, roll};};

export const build = async (renderer: THREE.WebGLRenderer): Promise<Stage> => {
  await loadFaces([{family: R, file: 'fonts/redhat.woff2', weight: '300 900'}, {family: D, file: 'fonts/clash.ttf', weight: '200 700'}]);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#08080d');
  room(renderer, scene, new THREE.Color(0.012, 0.011, 0.022), [[[1.5, 1.35, 2.6], 16, 1.6, [-6, 13, 6]], [[0.5, 0.36, 2.4], 3, 18, [15, 0, 5]], [[0.9, 0.85, 1.2], 10, 0.8, [6, -12, 8]]], 1);
  const cloud = noise(1024, 0.78, 1, 0.35), glass = new THREE.MeshPhysicalMaterial({color: '#1a1826', roughness: 0.72, roughnessMap: cloud, clearcoat: 0.3, clearcoatRoughness: 0.4}), raised = new THREE.MeshPhysicalMaterial({color: '#29263b', roughness: 0.5, roughnessMap: cloud, clearcoat: 0.6, clearcoatRoughness: 0.25});
  const paper = new THREE.MeshPhysicalMaterial({color: C.paper, roughness: 0.75, roughnessMap: cloud, emissive: C.paper, emissiveIntensity: 0.1}), violet = new THREE.MeshPhysicalMaterial({color: '#6554ff', roughness: 0.4, roughnessMap: cloud, clearcoat: 0.35, clearcoatRoughness: 0.4, emissive: '#5a45ff', emissiveIntensity: 0.4}), white = new THREE.MeshPhysicalMaterial({color: '#f1efff', roughness: 0.4, emissive: '#dcd8ff', emissiveIntensity: 0.55, clearcoat: 0.5});
  // the wall: dark, with a fine grid of dots
  const dots = paint(128, 128, (c) => {c.fillStyle = '#4a4762'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#d9d5ff'; c.beginPath(); c.arc(64, 64, 4.2, 0, 7); c.fill();}); dots.wrapS = dots.wrapT = THREE.RepeatWrapping; dots.repeat.set(160, 100);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 100), new THREE.MeshPhysicalMaterial({color: '#1b1829', map: dots, roughness: 0.92, roughnessMap: noise(512, 0.75, 1, 0.3, [14, 9])})); wall.position.z = -1.3; wall.receiveShadow = true; scene.add(wall);
  const ui = new THREE.Group(); scene.add(ui); const P = (at: V3) => {const g = new THREE.Group(); g.position.set(...at); ui.add(g); return g;}, ga = P(A), gb = P(B), gk = P(K), gw = P(W);

  // ---- the conversation
  card(ga, 10, 15, 0.45, [0, 0, 0], glass);
  face(ga, 10, 15, [0, 0, 0], R, (p) => {p.dot(1.05, 1.1, 0.48, '#4b3df0'); p.text(1.05, 1.24, 'JU', {size: 0.38, weight: 700, align: 'center'}); p.text(1.8, 1.02, 'Juliana', {size: 0.5, weight: 700}); p.text(1.8, 1.5, 'WhatsApp · Em andamento', {size: 0.3, colour: C.dim});
    p.line(0, 2.05, 10, 2.05, C.faint); p.text(0.6, 2.6, 'Mensagens', {size: 0.3, weight: 700}); p.text(2.6, 2.6, 'Detalhes', {size: 0.3, colour: C.dim}); p.text(4.3, 2.6, 'Spark IA', {size: 0.3, colour: C.dim}); p.box(0.6, 2.82, 1.45, 0.05, 0.02, C.lilac); p.line(0, 2.86, 10, 2.86, C.faint);
    p.box(0.6, 13.75, 8.8, 0.85, 0.42, 'rgba(255,255,255,.05)', C.faint); p.text(1.1, 14.3, 'Mensagem', {size: 0.32, colour: C.dim}); p.dot(8.95, 14.17, 0.3, C.violet);});
  const bubble = (x: number, y: number, w: number, s: string, mine: boolean) => {const h = 0.95; card(ga, w, h, 0.22, [x, y, 0.2], mine ? violet : raised, 0.38, 0.04); face(ga, w, h, [x, y, 0.2], R, (p) => {p.text(0.35, 0.6, s, {size: 0.36});}, 0.4);};
  bubble(-1.6, 3.85, 5.6, 'Em casa. Dá para pagar no Pix?', false); bubble(1.95, 2.65, 5.35, 'Prontinho! Já te mando o Pix', true);
  const rec = new THREE.Group(); ga.add(rec); const RW = 6.2, RH = 5.5, rx = -1.3, ry = -1.05; card(rec, RW, RH, 0.24, [0, 0, 0], paper, 0.42, 0.05);
  const slip = (v: number) => face(rec, RW, RH, [0, 0, 0], R, (p) => {const i = C.dark, g = '#7d7887'; p.dot(0.85, 0.82, 0.32, '#22a57a'); p.line(0.7, 0.83, 0.82, 0.95, '#fff', 0.07); p.line(0.82, 0.95, 1.02, 0.7, '#fff', 0.07); p.text(1.35, 0.95, 'Comprovante de Pix', {size: 0.36, weight: 700, colour: i});
    p.line(0.5, 1.45, 5.7, 1.45, 'rgba(0,0,0,.12)'); if (v) p.text(0.5, 2.62, 'R$ 289,90', {size: 0.95, weight: 700, colour: i, track: -0.02}); p.text(0.5, 3.25, 'Hoje, 10:06', {size: 0.36, weight: 600, colour: i}); p.line(0.5, 3.65, 5.7, 3.65, 'rgba(0,0,0,.12)');
    p.text(0.5, 4.18, 'De', {size: 0.3, colour: g}); p.text(5.7, 4.18, 'Juliana', {size: 0.3, weight: 600, colour: i, align: 'right'}); p.text(0.5, 4.72, 'Para', {size: 0.3, colour: g}); p.text(5.7, 4.72, 'Loja Central', {size: 0.3, weight: 600, colour: i, align: 'right'});}, 0.12, 260);
  slip(0); const inkM = words(rec, ['R$ 289,90'], 0.95, [0, 0.4055, 0], {family: R, weight: 700, track: -0.02, glow: 0, colour: C.dark}); inkM.position.x = -2.79 + (inkM.geometry as THREE.PlaneGeometry).parameters.width / 2; const cap = new THREE.Group(); ga.add(cap); card(cap, 5.6, 0.95, 0.22, [0, 0, 0], raised, 0.38, 0.04); face(cap, 5.6, 0.95, [0, 0, 0], R, (p) => {p.text(0.35, 0.6, 'Paguei! Segue o comprovante', {size: 0.36});}, 0.4);
  // the reading light
  const bar = new THREE.Mesh(new THREE.BoxGeometry(RW + 0.5, 0.05, 0.05), new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.1, 7)})); rec.add(bar); const barL = new THREE.PointLight('#6a55ff', 0, 9, 1.6); rec.add(barL); const wash = pool(rec, '#4a36ff', 9, 2.4, [0, 0, 0.05]);
  const mark = (w: number, h: number, x: number, y: number) => {const g = new THREE.Group(); rec.add(g); g.position.set(x, y, 0.06); const m = new THREE.MeshBasicMaterial({color: new THREE.Color(1.1, 0.85, 4.5)}), q = 0.32, s = 0.045; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {const a = new THREE.Mesh(new THREE.BoxGeometry(q, s, s), m), b = new THREE.Mesh(new THREE.BoxGeometry(s, q, s), m); a.position.set(i * (w / 2 - q / 2), j * h / 2, 0); b.position.set(i * w / 2, j * (h / 2 - q / 2), 0); g.add(a, b);} return g;};
  const m1 = mark(5, 1.15, -0.32, 0.47), m2 = mark(2.3, 0.62, -1.62, -0.37);

  // ---- the sale
  card(gb, 9.4, 10.4, 0.45, [0, 0, 0], glass);
  face(gb, 9.4, 10.4, [0, 0, 0], R, (p) => {p.text(0.7, 1.15, 'Registrar venda', {size: 0.56, weight: 700}); p.text(0.7, 1.68, 'Comprovante lido pela IA', {size: 0.32, colour: C.lilac, weight: 600}); p.line(0, 2.2, 9.4, 2.2, C.faint);
    p.text(0.7, 2.85, 'Valor', {size: 0.32, colour: C.dim}); [['Data', 0.7, 5.05], ['Forma', 4.95, 5.05], ['Cliente', 0.7, 6.75], ['Vendedora', 4.95, 6.75]].forEach(([s, x, y]) => {p.text(x as number, y as number, s as string, {size: 0.32, colour: C.dim}); p.box(x as number, (y as number) + 0.2, 3.75, 0.85, 0.22, 'rgba(255,255,255,.05)', C.faint);}); p.box(0.7, 3.05, 8, 1.35, 0.28, 'rgba(255,255,255,.05)', C.faint);}, 0.35, 220);
  const at = (x: number, y: number): V3 => [x - 4.7, 5.2 - y, 0.02], fill = (s: string, x: number, y: number) => words(gb, [s], 0.42, at(x + 0.22, y + 0.66), {family: R, weight: 600, align: 'left', track: 0, glow: 0.5});
  const fields = [fill('Hoje, 10:06', 0.7, 5.05), fill('Pix', 4.95, 5.05), fill('Juliana', 0.7, 6.75), fill('Carla', 4.95, 6.75)];
  const btn = new THREE.Group(); gb.add(btn); card(btn, 8, 1.15, 0.36, [0, 0, 0], violet, 0.4, 0.06); face(btn, 8, 1.15, [0, 0, 0], R, (p) => {p.text(4, 0.73, 'Registrar venda', {size: 0.44, weight: 700, align: 'center'});}, 0.75);
  // its state turns over like a tile
  const chip = new THREE.Group(); gb.add(chip); chip.position.set(...at(6.95, 1.2)); const tile = (s: string, col: string, back: boolean) => {const g = new THREE.Group(); chip.add(g); if (back) g.rotation.x = Math.PI; card(g, 3.7, 0.86, 0.13, [0, 0, 0.13], back ? violet : raised, 0.42, 0.04); face(g, 3.7, 0.86, [0, 0, 0.14], R, (p) => {p.dot(0.48, 0.43, 0.12, col); p.text(0.78, 0.55, s, {size: 0.32, weight: 700});}, 0.8, 320);};
  tile('Enviada ao gestor', C.amber, false); tile('Venda aprovada', '#ffffff', true);

  // ---- the commission
  card(gk, 9.4, 3.9, 0.45, [0, 0, 0], glass);
  face(gk, 9.4, 3.9, [0, 0, 0], R, (p) => {p.text(0.7, 0.95, 'Comissões', {size: 0.46, weight: 700}); p.text(8.7, 0.95, 'Sem planilha', {size: 0.3, colour: C.dim, align: 'right'}); p.line(0, 1.4, 9.4, 1.4, C.faint);}, 0.35, 220);
  const row = new THREE.Group(); gk.add(row); row.position.set(0, -0.78, 0.2); card(row, 8.4, 1.6, 0.22, [0, 0, 0], raised, 0.42, 0.05); face(row, 8.4, 1.6, [0, 0, 0], R, (p) => {p.dot(0.95, 0.8, 0.46, C.violet); p.text(0.95, 0.94, 'CA', {size: 0.36, weight: 700, align: 'center'}); p.text(1.75, 0.74, 'Carla', {size: 0.44, weight: 700}); p.text(1.75, 1.18, 'Venda para Juliana, Pix', {size: 0.29, colour: C.dim});}, 0.4, 300);

  // ---- the week
  card(gw, 10.4, 15, 0.45, [0, 0, 0], glass); const TEAM: [string, number, number][] = [['Carla', 1850.1, 2140], ['Bia', 1630, 1630], ['Rafa', 1100, 1100]], BY = 10.95, U = 5.3 / 2140, bx = (i: number) => 1.95 + i * 3.25;
  face(gw, 10.4, 15, [0, 0, 0], R, (p) => {p.text(0.7, 1.15, 'Vendas da semana', {size: 0.46, weight: 700}); p.box(8.15, 0.7, 1.55, 0.62, 0.3, undefined, C.faint); p.text(8.925, 1.12, 'Exemplo', {size: 0.28, colour: C.dim, align: 'center'}); for (let i = 1; i < 5; i++) for (let x = 0.7; x < 9.6; x += 0.22) p.line(x, BY - i * 1.34, x + 0.09, BY - i * 1.34, 'rgba(255,255,255,.16)', 0.02);
    p.line(0.7, BY + 0.02, 9.7, BY + 0.02, 'rgba(255,255,255,.7)', 0.04); TEAM.forEach(([n], i) => p.text(bx(i), BY + 0.62, n, {size: 0.4, weight: 700, align: 'center'})); p.line(0, 13, 10.4, 13, C.faint); p.text(0.7, 13.62, 'Vieram de anúncio', {size: 0.3, colour: C.dim}); p.text(0.7, 14.16, 'Coleção de verão', {size: 0.38, weight: 600}); p.text(9.7, 14.16, '9 vendas', {size: 0.38, weight: 700, align: 'right'});}, 0.35, 200);
  const wx = (x: number, y: number): V3 => [x - 5.2, 7.5 - y, 0], total = counter(gw, 1.05, wx(0.66, 2.95), {family: R, weight: 700, places: 11, format: money, lit: 0.75});
  TEAM.forEach(([, v], i) => {const h = v * U; card(gw, 1.7, h, 0.55, [bx(i) - 5.2, 7.5 - BY + h / 2, 0.55], violet, 0.12, 0.05);});
  const tops = TEAM.map((_, i) => counter(gw, 0.42, [0, 0, 0.5], {family: R, weight: 700, places: 9, format: (v) => `R$ ${Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, '.')}`, lit: 0.6}));
  const hB = 289.9 * U, block = card(gw, 1.7, hB - 0.04, 0.55, [0, 0, 0], white, 0.12, 0.05), topY = 7.5 - BY + 1850.1 * U + hB / 2 + 0.02;

  // ---- the figure itself, and what splits from it
  const num = words(ui, ['R$ 289,90'], 0.95, [0, 0, 0], {family: R, weight: 700, track: -0.02, glow: 1.15, colour: '#e9e5ff'}), numL = new THREE.PointLight('#7a66ff', 0, 7, 1.7), part = words(ui, ['+ R$ 14,50'], 0.62, [0, 0, 0], {family: R, weight: 700, track: -0.01, glow: 1.1, colour: '#e9e5ff'}), halo = pool(ui, '#5a45ff', 7, 3, [0, 0, 0]); num.castShadow = false; num.renderOrder = 5; ui.add(numL);
  const wait = pool(ui, '#ff9d2e', 7.5, 3.4, [B[0] + 2.2, B[1] + 4, 0.09]);
  const cur = pointer(ui, '#5848ff', 0.95);
  // ---- light as an event
  const floods = [pool(ui, '#5236ff', 46, 34, [-3, 2, -1.15]), pool(ui, '#9a45ff', 30, 22, [8, -8, -1.1]), pool(ui, '#ff6a3d', 16, 9, [5.5, 9, -1.05])], back = [pool(ui, '#4a34d8', 22, 24, [A[0] - 2, -3, -1.2]), pool(ui, '#5236f0', 26, 26, [W[0] + 2, -2, -1.2])], front = pool(ui, '#6b57ff', 13, 5, [B[0] + 2.2, B[1] + 4, 0.1]);

  // ---- the name: it stands in front of the same screens, made of the white blocks of the film
  const EZ = 9, end = new THREE.Group(); end.position.set(-1, 0, EZ); scene.add(end);
  const arms = LOGO.map((ring) => {const S = 9.6, xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, g = new THREE.ExtrudeGeometry(new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2((x - cx) * S, (y - cy) * S))), {depth: 0.9, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 4}), e = new THREE.Mesh(g, white); e.castShadow = e.receiveShadow = true; end.add(e); return {e, home: [LX + cx * S, 0.2 + cy * S, 0] as V3};});
  const lines = [['Do Pix', 2.75, '#ffffff'], ['à comissão,', 0.35, '#ffffff'], ['sem planilha.', -2.05, C.lilac]].map(([s, y, c]) => words(end, [s as string], 2.25, [-13.4, y as number, 0.4], {family: D, weight: 600, glow: 0.5, track: -0.015, align: 'left', colour: c as string})), site = words(end, ['crmspark.com.br'], 0.8, [-13.2, -4.4, 0.4], {family: R, weight: 600, glow: 0.6, track: 0, align: 'left'}), endL = new THREE.PointLight('#7a5bff', 0, 26, 1.4); end.add(endL); endL.position.set(LX, -6, 4);

  const veil = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.MeshBasicMaterial({color: '#07060f', transparent: true, opacity: 0, depthWrite: false})); veil.position.z = 4; veil.renderOrder = 6; scene.add(veil); const rim = pool(scene, '#5a3bff', 34, 26, [LX - 1, -1, 4.2]), ember = pool(scene, '#ff6a3d', 26, 12, [LX + 9, 10, 4.2]); rim.mesh.renderOrder = ember.mesh.renderOrder = 7; end.traverse((o) => {o.renderOrder = 8;});
  const inks: THREE.MeshStandardMaterial[] = []; ui.traverse((o) => {if (o.userData.words && (o as THREE.Mesh).isMesh) inks.push((o as THREE.Mesh).material as THREE.MeshStandardMaterial);}); for (const g of [total.group, ...tops.map((q) => q.group)]) for (const o of g.children) inks.push((o as THREE.Mesh).material as THREE.MeshStandardMaterial);
  const lamp = keyLight(scene, '#d9d3ff', 0.7), fillL = new THREE.HemisphereLight('#8f86ff', '#0a0912', 0.35); scene.add(fillL);
  const VAL: V3 = [B[0] + at(0, 0)[0] + 0.7 + 2.5, B[1] + 5.2 - 3.72 , 0.55], FROM: V3 = [A[0] + rx - 2.6 + (num.geometry as THREE.PlaneGeometry).parameters.width / 2 - 0.19, A[1] + ry + 0.4055, 0.262];

  const night = new THREE.Color('#2a2540'), blue = new THREE.Color('#4a35ff'), lit = new THREE.Color('#e9e5ff');
  const stage = (t: number, [lx, ly]: [number, number]): Shot => {
    const last = t >= S8, z8 = t <= S8 - 4 ? 0 : IO(seg(t, S8 - 4, S8 + 26)); end.visible = t >= S8 - 18;
    // the conversation: the receipt comes up from the input, then its caption
    const u = 1 - decay(t - ARRIVE, 0.16), c = 1 - decay(t - ARRIVE - 9, 0.18); rec.position.set(rx, lerp(-7, ry, u), 0.24 + 1.2 * (1 - u)); rec.scale.setScalar(lerp(0.5, 1, u)); rec.rotation.x = -0.5 * (1 - u); cap.position.set(-1.6, lerp(-7.4, -4.45, c), 0.22); cap.scale.setScalar(Math.max(0.001, c)); rec.visible = t > ARRIVE; cap.visible = t > ARRIVE + 9;
    const sc = seg(t, SCAN, SCAN + 30), y = lerp(RH / 2 + 0.1, -RH / 2 - 0.1, IO(sc)), on = seg(t, SCAN - 1, SCAN + 4) * (1 - seg(t, SCAN + 27, SCAN + 37)); bar.visible = on > 0; bar.position.set(0, y, 0.16); bar.scale.x = Math.max(0.001, on); barL.position.set(0, y, 0.9); barL.intensity = 16 * on; wash.mesh.position.y = y + 0.5; wash.on(0.9 * on);
    const near = (yy: number) => clamp((yy - y) / 0.5); m1.visible = on > 0 && near(0.47) > 0 || t >= SCAN + 30; m2.visible = on > 0 && near(-0.37) > 0 || t >= SCAN + 30; if (t >= S3) m1.visible = m2.visible = false; m1.scale.setScalar(1 + 0.12 * (1 - near(0.47))); m2.scale.setScalar(1 + 0.12 * (1 - near(-0.37)));
    // the figure: lit where it was read, lifted, carried across the cut, set into the field; then it is on the way to the week
    const read = t >= SCAN && near(0.47) > 0.2 ? 1 : 0; let p: V3 = FROM, s = 1, g = 1; const lift = seg(t, LIFT, S3);
    if (t < S3) p = [FROM[0] + 7 * lift ** 3, FROM[1] - 0.2 * lift, FROM[2] + 0.9 * out(lift * 1.6)]; else {const v = seg(t, S3, LAND), e = 1 - (1 - v) ** 3; p = mix([VAL[0] - 6, VAL[1] - 0.5, 1.9], VAL, e); s = 1; g = 1 - 0.55 * seg(t, LAND, LAND + 14); p[2] = lerp(1.9, 0.06, v ** 4);}
    num.visible = (read > 0 || t >= LIFT) && t < S7 + 400; num.position.set(...p); num.scale.setScalar(s); num.material.emissiveIntensity = 1.3 * g; const pale = t < S3 ? clamp((lift - 0.78) / 0.2) : 1; inkM.material.opacity = t < LIFT ? 1 : t < S3 ? 1 - 0.8 * clamp(lift * 3) : 1; num.material.color.copy(blue).lerp(lit, pale); num.material.emissive.copy(num.material.color);
    const fly = t >= LIFT && t < LAND + 10 ? 1 : 0; numL.position.set(p[0], p[1], p[2] + 0.4); numL.intensity = 14 * fly * (1 - seg(t, LAND, LAND + 10)); halo.mesh.position.set(p[0], p[1], 0.32); halo.on(t >= LIFT && t < S4 ? 0.55 * seg(t, LIFT, LIFT + 6) * (1 - seg(t, LAND, LAND + 16)) + 1.1 * (t >= LAND ? decay(t - LAND, 0.2) : 0) : 0);
    fields.forEach((e, i) => e.write(seg(t, LAND + 6 + 6 * i, LAND + 15 + 6 * i)));
    const press = key(t, [[CLICK - 3, 0], [CLICK, 1], [CLICK + 3, 1], [CLICK + 10, 0]]); btn.position.set(0, -4.05, 0.42 - 0.22 * press); 
    const cu = IO(seg(t, CLICK - 34, CLICK - 5)), cp = mix([9, -9.5, 1.1], [B[0] + 1.6, B[1] - 4.05, 0.95], cu); cur.visible = t >= S3 && t < S4; cur.position.set(cp[0] + 0.9 * Math.sin(cu * Math.PI), cp[1], cp[2] - 0.25 * press); cur.rotation.z = 0.35 * Math.sin(cu * Math.PI); cur.scale.setScalar(0.95 * (1 - 0.1 * press));
    // the manager's yes
    const sent = 1 - decay(t - CLICK - 4, 0.25), yes = seg(t, APPROVE - 3, APPROVE + 9), turn = 1 - (1 - yes) ** 2.4; chip.visible = t > CLICK + 4; chip.scale.setScalar(Math.max(0.001, sent)); chip.rotation.x = Math.PI * (turn + 0.05 * Math.sin(yes * 9) * (1 - yes)); chip.position.z = 0.16 + 0.9 * Math.sin(yes * Math.PI);
    const f = t < APPROVE ? 0 : t < S5 ? 0.35 + 0.95 * decay(t - APPROVE - 6, 0.05) : t < S7 ? 0.22 : 0.3 + 0.15 * seg(t, S7, S8), k0 = seg(t, APPROVE, APPROVE + 6); floods[0].on(f * k0 * 1.5); floods[1].on(f * k0 * 1.1); floods[2].on(f * k0 * 0.55); front.on(t >= APPROVE && t < S5 ? 0.9 * k0 * decay(t - APPROVE - 6, 0.06) : 0); back[0].on(t < S3 ? 0.55 : 0.3); back[1].on(0.5);
    wait.on(t > CLICK + 4 && t < APPROVE ? sent * (0.34 + 0.16 * Math.sin((t - CLICK) / 5)) : 0);
    // the commission splits off
    const pv = seg(t, S5, PAY), pe = 1 - (1 - pv) ** 3, pp = mix([K[0] - 2, K[1] + 4.6, 2.2], [K[0] + 2.35, K[1] - 0.98, 0.24], pe); part.visible = t >= S5; part.position.set(pp[0], pp[1], lerp(2.2, 0.24, pv ** 4)); part.material.emissiveIntensity = 1.1 - 0.5 * seg(t, PAY, PAY + 14); row.position.z = 0.2 - 0.1 * (t > PAY ? decay(t - PAY, 0.25) : 0);
    if (t >= S5 && t < S6) {halo.mesh.position.set(pp[0], pp[1], 0.3); halo.on(t < PAY ? 0.5 * pv : decay(t - PAY, 0.12)); numL.position.set(pp[0], pp[1] + 0.8, pp[2] + 1.8); numL.intensity = 9 * (t < PAY ? 1 : decay(t - PAY, 0.12));}
    // the week: the sale is the last piece on Carla's bar
    const bv = seg(t, S6 + 6, BLOCK), be = bv ** 2.2, hit = t >= BLOCK ? decay(t - BLOCK, 0.16) : 0; block.visible = t >= S6 + 6; block.position.set(bx(0) - 5.2 - 6.5 * (1 - be) ** 1.6, topY - 1.6 * (1 - be) + 1.5 * Math.sin(be * Math.PI), 0.55 + 1.6 * (1 - be) ** 1.3); block.rotation.z = -0.35 * (1 - be); white.emissiveIntensity = last ? lerp(0.4, 0.16, z8) : 0.4 + 0.5 * hit;
    const grow = out(seg(t, BLOCK, BLOCK + 26)); total.set(4580.1 + 289.9 * grow); TEAM.forEach(([, a, z], i) => {const v = a + (z - a) * grow, w = tops[i].set(v); tops[i].group.position.set(bx(i) - 5.2 - w / 2, 7.5 - BY + (i === 0 ? 1850.1 + 289.9 * out(seg(t, BLOCK - 6, BLOCK)) : z) * U + 0.42, 0.45);});
    if (t >= S6 && t < S7) {numL.position.set(gw.position.x + block.position.x, block.position.y, 2.4); numL.intensity = 2 * (bv > 0 ? 1 : 0) * (t < BLOCK ? 1 : decay(t - BLOCK, 0.08));}
    lamp.angle = 0.7; const aim = (a: V3, d: V3, i: number) => {lamp.position.set(a[0] + d[0] + lx * 1.3, a[1] + d[1] + ly * 1.3, a[2] + d[2]); lamp.target.position.set(...a); lamp.intensity = i;};

    veil.visible = z8 > 0; (veil.material as THREE.MeshBasicMaterial).opacity = 0.62 * z8; rim.on(0.75 * z8); ember.on(0.02 * z8); paper.color.set(C.paper).lerp(night, 0.93 * z8); paper.emissiveIntensity = 0.1 * (1 - z8); for (const m of inks) m.opacity = (m === inkM.material ? (t < S7 ? m.opacity : 1) : 1) * (1 - 0.92 * z8);
    if (t < S2) {const v = t / S2, l = mix([A[0] - 1.2, A[1] + 1.4, 0.2], [A[0] - 1, A[1] - 1.5, 0.3], IO(seg(t, 4, 46))); aim(A, [-13, 12, 13], 2.6); return cam(l, lerp(12.6, 10.6, v), lerp(-34, -27, v), 34, 34, 0.16, 7);}
    if (t < S3) {const v = seg(t, S2, S3); aim(A, [-10, 13, 14], 2.2); return {...cam([A[0] + rx - 3 + 1.6 * v ** 3, A[1] + ry - 0.45, 0.3], lerp(10.2, 9.5, v), lerp(20, 16, v), 26, 38, 0.13, -4), };}
    if (t < S4) {const v = seg(t, S3, S4), d = IO(seg(t, CLICK - 40, CLICK - 6)); aim(B, [-6, 16, 11], 2.5); return cam(mix([B[0] - 2.6, B[1] + 0.3, 0.2], [B[0] - 2.4, B[1] - 1.9, 0.2], d), lerp(13, 12, v), lerp(-22, -14, v), 30, 38, 0.13, 4);}
    if (t < S5) {const v = seg(t, S4, S5), l = B; aim(l, [9, 14, 11], 2.2); return cam([B[0] - 0.7, B[1] + 3.3, 0.3], lerp(10.6, 9.6, v), lerp(26, 18, v), 33, 38, 0.15, -5);}
    if (t < S6) {const v = seg(t, S5, S6); aim(K, [-10, 11, 12], 2.4); return cam([K[0] - 1.3, K[1] - 1.3, 0.2], lerp(10.4, 9.6, v), lerp(-26, -20, v), 32, 38, 0.15, 6);}
    if (t < S7) {const v = seg(t, S6, S7); aim(W, [11, 15, 13], 2.5); return cam([W[0] - 1.1, W[1] + 0.3 + 0.4 * v, 0.3], lerp(15, 14.2, v), lerp(24, 17, v), 40, 40, 0.16, -3);}
    // the whole wall, and out of it the name
    const v = seg(t, S7, S8), e = 1 - (1 - v) ** 3.2, z = 1 / lerp(1 / 15, 1 / 41, e);
    if (end.visible) {
      arms.forEach(({e: m, home}, i) => {const q = seg(t, S8 - 18 + 2.5 * i, S8 + 6 + 2.5 * i), k = 1 - (1 - q) ** 3, from: V3 = [[-12, 1, -8], [11, 3, -8], [-2, 5, -8], [-12, -4, -8], [12, -2, -8], [2, -5, -8], [-1, -7, -8]][i % 7] as V3, p = mix(from, home, k); m.visible = q > 0; m.position.set(p[0], p[1] + 2.4 * Math.sin(k * Math.PI), p[2]); m.rotation.set(1.6 * (1 - k), -1.9 * (1 - k), 1.2 * (1 - k)); m.scale.setScalar(lerp(0.12, 1, k));});
      lines.forEach((l, i) => {l.write(seg(t, S8 + 10 + 7 * i, S8 + 22 + 7 * i)); l.visible = t > S8 + 9 + 7 * i;}); site.write(seg(t, S8 + 32, S8 + 44)); site.visible = t > S8 + 31; endL.intensity = 30 * z8;
      for (const [i, d] of [[0, 0.7], [1, 0.9], [2, 0.6]] as const) floods[i].on(lerp(f * [1.5, 1.1, 0.55][i], d, z8));
    }
    fillL.intensity = lerp(0.35, 0.2, z8); aim(mix([-1, 0, 0], [3, 0, EZ], z8), [-16, 20, 26], lerp(2.5, 2.2, z8));
    const drift = (t - S8) / (DURATION - S8), far: Shot = cam(mix([W[0] - 1, W[1] + 1.4, 0], [-1, 0, 0], e), z, lerp(16, -3, e), lerp(30, 6, e), 30, 0.16, lerp(-3, 0, e)), close = cam([-0.6, 0, EZ], lerp(30, 28.6, drift), lerp(-6, -2, drift), 3, 34, 1.1, 0);
    return {pos: mix(far.pos as V3, close.pos as V3, z8), look: mix(far.look as V3, close.look as V3, z8), fov: lerp(30, 34, z8), aperture: lerp(0.16, 1.1, z8), roll: lerp(-3, 0, e)};
  };
  return {scene, at: stage};
};
