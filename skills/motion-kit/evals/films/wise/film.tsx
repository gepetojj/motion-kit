// "A fronteira" (Wise, internal test). One edge between the brand's two greens is a border: it takes a piece of every coin that crosses it; two friends stop crossing it;
// it becomes hundreds of borders where money only goes up and down; then it tilts and is the flag of the logo. references/drawn.md
// Motion: arrivals `decay` 0.113 (lib ai-studio-voice: word rise); camera moves IO over 24-40 frames (lib ai-studio-voice: camera pushes). The rest is marked.
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import type {CSSProperties, ReactNode} from 'react';
import {bez, clamp, decay, IO, key, lerp, OUT} from '../kit/core';
import {inter, INTER_FACE, measure, useFonts} from '../kit/fonts';
import {cam} from '../kit/drawn';
import {pathOf} from '../kit/drawing';
import {C, Coin, colour, Engraving, FACE, heavy, ON_BRIGHT, ON_DARK, outline, plain, reach, Well} from './art';
import type {Cut, Pal} from './art';
import {FLAG_P, LETTERS} from './logo'; // the brand's own outlines, not in this folder (evals/briefs.md)
import {ALL, ALL2, ARRIVE, ASK, CARD, DIVE, DROP, DURATION, FEE, FLAG, FPS, HIT1, HIT2, HIT3, LAND, LOGO_AT, PAIR, PRESS, PULL, PUSH, ROLL, STOP, SWAP, TILT, WHOLE} from './timing';

const W = 1920, H = 1080, IN = bez(0.5, 0, 0.9, 0.5), CAP = 0.7; // Wise Sans: capitals are 0.7 em; with lineHeight 1 the baseline lies at 0.9 em (hhea 1000/-200 in a box of 1)
const at = (x: number, y: number, more: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, ...more});
/** Text by the top of its capitals: `side` -1 ends at x, 1 starts at x, 0 is centred on it. */
const Caps = ({x, y, size, side = 1, colour: c, children, line, bleed, style}: {x: number; y: number; size: number; side?: -1 | 0 | 1; colour: string; children: string; line?: string; bleed?: boolean; style?: CSSProperties}) =>
  <div data-line={line} data-bleed={bleed || undefined} style={at(x, y - size * 0.2, {...heavy(size), color: c, transform: `translateX(${side < 0 ? -100 : side ? 0 : -50}%)`, ...style})}>{children}</div>;
const enter = (f: number, a: number, dist = 59) => dist * decay(f - a), seen = (f: number, a: number, z = 1e6) => key(f, [[a, 0], [a + 5, 1], [z, 1], [z + 5, 0]]);

// 1. the road: the sentence, one word (or two) in each country, and the coin rolling on its capitals
const ROAD = -2700, SIZE = 430, R = 235, WORDS = ['CADA', 'FRONTEIRA', 'TIRA UM', 'PEDAÇO'], SENT = 'Cada fronteira tira um pedaço', GAP = 34;
let wide: number[] | null = null; const words = () => (wide ??= WORDS.map((w) => measure(w, heavy(SIZE)) + 2 * GAP));
// 2. the grid of countries
const PITCH = 620, ROW = 380, K = 4, KX = K * PITCH, SYM = ['kr', '$', 'zł', '₹', '£', '€', '¥', 'A$', 'R$', '€', '₺', '฿', '₩', 'Ft', '₱'], sym = (k: number) => SYM[(((k + 4) % SYM.length) + SYM.length) % SYM.length];
const edgeAt = (k: number, f: number) => {const w = words(), road = k === 0 ? 0 : k === -1 ? -w[2] : k === -2 ? -w[2] - w[1] : k < 0 ? -60000 + k * 1000 : 60000 + k * 1000, far = KX + (k - K) * 2400; // borders outside the picture wait far away
  const a = key(f, [[PULL - 6, 0], [PULL + 26, 1]], IO), b = key(f, [[DIVE, 0], [DIVE + 32, 1]], IO);
  return b > 0 ? lerp(k * PITCH, far, b) : a > 0 ? lerp(Math.abs(road) > 4000 ? Math.sign(k) * (900 + 700 * Math.abs(k)) : road, k * PITCH, a) : road;};

// the coin of the road: position, turn and cuts are functions of the frame
const X = (f: number) => {const w = words(), e1 = -w[2] - w[1], e2 = -w[2], o = R * 0.62, v = (e2 - e1) / (HIT2 - HIT1), z = w[3] * 0.5; return f < HIT1 ? e1 + o + (f - HIT1) * v * 0.62 : f < HIT2 ? key(f, [[HIT1, e1 + o], [HIT2, e2 + o]], bez(0.3, 0.2, 0.7, 0.8)) : f < HIT3 ? key(f, [[HIT2, e2 + o], [HIT3, o]], bez(0.3, 0.3, 0.7, 0.75)) : key(f, [[HIT3, o], [HIT3 + 32, z]], OUT);};
const turn = (f: number) => X(f) / R, HITS = [HIT1, HIT2, HIT3], DEPTH = [0.6, 0.52, 0.12];
const cutsAt = (f: number): Cut[] => HITS.filter((h) => f >= h).map((h, i) => ({a: Math.PI - turn(h), d: DEPTH[i]}));
/** invented: a border is a skin. It gives way to what pushes it and springs back once. Returns [y, reach, push] in world px. */
const bumps = (f: number, k: number): [number, number, number][] => {
  const i = k + 2, out: [number, number, number][] = [];
  if (i >= 0 && i < 3 && f > HITS[i] - 14 && f < HITS[i] + 24) {const h = HITS[i], gone = f - h; const lead = X(f) + R * 0.98 - edgeAt(k, f); out.push([ROAD - R, 250, gone < -3 ? clamp(lead, 0, 120) : 120 * Math.exp(-0.2 * (gone + 3)) * Math.cos(0.75 * (gone + 3))]);}
  if (k === 0 && f > PUSH - 14 && f < PUSH + 40) {const p = press(f); out.push([-ROW / 2, 170, -p], [ROW / 2, 170, p]);}
  return out;};
const press = (f: number) => (f < PUSH + 14 ? 105 * key(f, [[PUSH - 8, 0], [PUSH, 0.72], [PUSH + 14, 1.2]], OUT) : 126 * Math.exp(-0.2 * (f - PUSH - 14)) * Math.cos(0.5 * (f - PUSH - 14)));

/** The bright countries as one path in px of the picture. */
const brightPath = (f: number, v: {s: number; x: number; y: number}) => {
  const sx = (x: number) => (x - v.x) * v.s + W / 2, sy = (y: number) => (y - v.y) * v.s + H / 2, line = (k: number): [number, number][] => {const x = sx(edgeAt(k, f)), b = bumps(f, k); if (!b.length) return [[x, -20], [x, H + 20]]; return Array.from({length: 131}, (_, i) => {const y = -20 + i * 8.7; return [x + v.s * b.reduce((s, [cy, w, push]) => s + push * Math.exp(-(((y - sy(cy)) / (w * v.s)) ** 2)), 0), y];});};
  const out: [number, number][][] = [];
  for (let k = -12; k <= 22; k += 2) {const a = line(k - 1), b = line(k); if (b[0][0] < -200 || a[0][0] > W + 200) continue; out.push([...a.map(([x, y]) => [Math.max(-400, x), y] as [number, number]), ...b.reverse().map(([x, y]) => [Math.min(W + 400, x), y] as [number, number])]);}
  return pathOf(...out);};

/** The pieces fall with the camera and pass it: the eye follows them from the sentence to the two friends. invented */
const dropOf = (f: number) => key(f, [[DROP - 11, 0], [DROP + 25, 3750]], bez(0.42, 0, 0.45, 0.92));
const Road = ({f, p}: {f: number; p: Pal}) => {
  if (f > DROP + 34) return null; const w = words(), xs = [-w[2] - w[1] - w[0], -w[2] - w[1], -w[2], 0], c = cutsAt(f), out = outline(c), th = turn(f), soft = key(f, [[0, 0], [1, 1]]);
  return <>{WORDS.map((t, i) => <Caps key={t} x={xs[i] + GAP} y={ROAD} size={SIZE} colour={p.ink} line={SENT} bleed>{t}</Caps>)}
    <Coin x={X(f)} y={ROAD - R * lerp(1, reach(out, th), soft) - R * 0.07} r={R} sym="€" skin={plain(p)} rot={th} cuts={c}/>
    {HITS.map((h, i) => {const t = f - h; if (t < 0) return null; const go = Math.max(0, f - DROP + 9 - i * 2), away = 26 * (1 - decay(t, 0.3)); // the border keeps the piece; then all fall. invented: their gravity
      return <Coin key={h} x={X(h) - away} y={ROAD - R - 12 * (1 - decay(t, 0.3)) + dropOf(f - i * 0.6)} r={R} sym="€" skin={plain(p)} rot={turn(h) - 0.02 * go} cuts={cutsAt(h).slice(0, i + 1)} piece/>;})}
    {/* the same thing happens to everybody: seen only when the camera is far */}
    {f > HIT3 + 9 && [-900, 900].map((dy, j) => {const on = key(f, [[HIT3 + 10, 0], [WHOLE - 4, 1]]), g = f + (j ? -22 : 20), cc = cutsAt(g), o = outline(cc), go = Math.max(0, f - DROP + 7); return <div key={dy} style={{opacity: on}}>
      {WORDS.map((t, i) => <div key={t} data-decor style={at(xs[i] + GAP, ROAD + dy - SIZE * 0.2, {...heavy(SIZE), color: p.ink, opacity: 0.2 * key(f, [[DROP - 6, 1], [DROP + 6, 0]])})}>{t}</div>)}
      <Coin x={X(g)} y={ROAD + dy - R * reach(o, turn(g)) - R * 0.07} r={R} sym={j ? '¥' : '$'} skin={plain(p)} rot={turn(g)} cuts={cc}/>
      {HITS.map((h, i) => g < h ? null : <Coin key={h} x={X(h) - 26 * (1 - decay(g - h, 0.3))} y={ROAD + dy - R - 12 * (1 - decay(g - h, 0.3)) + dropOf(f - 2 + j * 3) * (j ? 1 : 1.3)} r={R} sym={j ? '¥' : '$'} skin={plain(p)} rot={turn(h) - 0.03 * go} cuts={cutsAt(h).slice(0, i + 1)} piece/>)}</div>;})}</>;};

// 2 and 3. two friends: each has a coin on one side and an empty place on the other
const CX = 310, CR = 146;
const Small = ({x, y, side, c, f, a, z, id, size = 42, children}: {size?: number; x: number; y: number; side: -1 | 1; c: string; f: number; a: number; z?: number; id?: string; children: string}) => <div data-line={children} data-bleed style={at(x, y + enter(f, a, 30), {...inter(size, 560, -0.02), color: c, textAlign: side < 0 ? 'right' : 'left', transform: `translateX(${side < 0 ? -100 : 0}%)`, opacity: seen(f, a, z), lineHeight: 1.22, whiteSpace: 'pre'})} data-id={id}>{children}</div>;
const Head = ({f, a, z, l, r, c, y = -478, size = 132, x = 0}: {f: number; a: number; z: number; l: string; r: string; c: string; y?: number; size?: number; x?: number}) => f < a || f > z + 10 ? null : <>{[l, r].map((t, i) => <Caps key={t} x={x + (i ? 34 : -34)} y={y - enter(f, a + i * 5, 110) - 130 * key(f, [[z, 0], [z + 9, 1]], IN)} size={size} side={i ? 1 : -1} colour={c} line={`${l} ${r}`} style={{opacity: seen(f, a + i * 5, z + 1)}}>{t}</Caps>)}</>;
const swapU = (f: number) => key(f, [[SWAP, 0], [LAND, 1]], bez(0.5, 0, 0.35, 1));
const Friends = ({f, p}: {f: number; p: Pal}) => {
  if (f < DROP || f > PULL + 30) return null; const u = swapU(f), arc = Math.sin(Math.PI * u), pr = key(f, [[PUSH - 14, 0], [PUSH, 1], [PUSH + 14, 1.22], [PUSH + 27, 0]], IO) * (CX - CR + 62), near = Math.min(pr, CX - 90) + (f > PUSH - 2 && f < PUSH + 15 ? (6 + 0.4 * (f - PUSH)) * Math.sin(f * 2.6) : 0) /* invented: the strain */, pop = (a: number) => 1 - decay(f - a, 0.16), gone = key(f, [[PULL - 4, 1], [PULL + 8, 0]]), glow = key(f, [[LAND, 0], [LAND + 3, 1], [LAND + 26, 0]], OUT);
  const line = (y: number, a: number) => {const g = pop(a); return <div style={at(-(CX + 180) * g, y - 172, {width: 2 * (CX + 180) * g, height: 344, borderRadius: 172, border: `4px solid ${p.ink}`, boxSizing: 'border-box', opacity: 0.55 * gone * clamp(g * 4)})}/>;};
  return <>{line(-ROW / 2, PAIR)}{line(ROW / 2, PAIR + 15)}
    <Head f={f} a={DROP + 3} z={ASK - 8} l="LONDRES" r="ESTÔNIA" c={p.ink}/><Head f={f} a={ASK} z={SWAP - 5} l="E SE NINGUÉM" r="ATRAVESSASSE?" c={p.ink} size={118}/><Head f={f} a={LAND + 6} z={PULL - 4} l="NÃO ATRAVESSOU." r="CHEGOU." c={p.ink} size={108}/>
    <div style={{opacity: gone}}>
      {([['TAAVET', -ROW / 2, PAIR], ['KRISTO', ROW / 2, PAIR + 15]] as const).map(([n, y, a]) => <Caps key={n} bleed x={-516} y={y - 76 + enter(f, a, 40)} side={-1} size={96} colour={p.ink} style={{opacity: seen(f, a)}}>{n}</Caps>)}
      <Small x={-516} y={-ROW / 2 + 10} side={-1} c={p.ink} f={f} a={PAIR + 8} z={LAND - 8}>{'mora em Londres,\nprecisa de libras'}</Small><Small x={516} y={-ROW / 2 - 24} side={1} c={p.ink} f={f} a={PAIR + 14} z={LAND - 8}>recebe em euros</Small>
      <Small x={-516} y={ROW / 2 + 10} side={-1} c={p.ink} f={f} a={PAIR + 23} z={LAND - 8}>recebe em libras</Small><Small x={516} y={ROW / 2 - 52} side={1} c={p.ink} f={f} a={PAIR + 29} z={LAND - 8}>{'paga a casa na\nEstônia, em euros'}</Small>
      <Small x={-516} y={-ROW / 2 + 10} side={-1} c={p.ink} f={f} a={LAND + 4}>já tem as libras</Small><Small x={516} y={ROW / 2 - 24} side={1} c={p.ink} f={f} a={LAND + 9}>já tem os euros</Small>
      <Small x={-34} y={430} side={-1} c={p.ink} f={f} a={LAND + 16} size={52}>Taavet e Kristo criaram a Wise</Small><Small x={34} y={430} side={1} c={p.ink} f={f} a={LAND + 20} size={52}>a partir desta troca</Small></div>
    {f < PULL && <>
      <Well x={-CX} y={-ROW / 2} r={CR * pop(PAIR + 4)} sym="£" p={p}/><Well x={CX} y={ROW / 2} r={CR * pop(PAIR + 27)} sym="€" p={p}/>
      {u > 0 && <><Well x={CX} y={-ROW / 2} r={CR} sym="€" p={p} o={clamp(u * 3)}/><Well x={-CX} y={ROW / 2} r={CR} sym="£" p={p} o={clamp(u * 3)}/></>}
      {glow > 0 && [[-CX, -ROW / 2], [CX, ROW / 2]].map(([x, y]) => <div key={x} style={at(x, y, {width: 2 * CR + 260 * (1 - glow), height: 2 * CR + 260 * (1 - glow), borderRadius: '50%', border: `${14 * glow}px solid ${p.ink}`, transform: 'translate(-50%,-50%)', opacity: glow, boxSizing: 'border-box'})}/>)}
      <Coin x={CX - near + 58 * arc} y={lerp(-ROW / 2, ROW / 2, u)} r={CR * pop(PAIR + 8) * (1 + 0.1 * arc)} up={arc} sym="€" skin={u >= 0.985 ? colour(p, 1) : plain(p)} rot={-near / CR + u * 2 * Math.PI}/><Coin x={-CX + near - 58 * arc} y={lerp(ROW / 2, -ROW / 2, u)} r={CR * pop(PAIR + 23) * (1 + 0.1 * arc)} up={arc} sym="£" skin={u >= 0.985 ? colour(p, 0) : plain(p)} rot={near / CR - u * 2 * Math.PI}/></>}</>;};

const cell = (k: number, j: number, f: number) => {const mid = j * 2 * ROW, first = (k === 0 || k === 1) && j === 0, d = Math.hypot((k - 0.5) * PITCH, mid) / 900, t = (f - PULL - 22 - d * 5) / 30, n = Math.floor(t), step = t < 0 ? 0 : n + key(t - n, [[0, 0], [0.62, 1]], IO), m = step % 2, tri = m < 1 ? m : 2 - m, start = (k & 1 ? -1 : 1) * (first ? -1 : 1);
  return {mid, first, d, step, y: mid + start * (ROW / 2) * (1 - 2 * tri), arc: Math.sin(Math.PI * (step - Math.floor(step)))};};
const hue = (p: Pal, k: number, j: number) => colour(p, k === 1 && j === 0 ? 1 : k * 3 + j);

// 4. every border: the same swap, over and over, spreading from the first one. Coins take their colour when they land.
const Grid = ({f, p}: {f: number; p: Pal}) => {
  if (f < PULL || f > DIVE + 30) return null; const out: ReactNode[] = [];
  for (let k = -6; k <= 13; k++) {const x = (edgeAt(k - 1, f) + edgeAt(k, f)) / 2, cx = k === 0 || k === 1 ? lerp((k ? 1 : -1) * CX, x, key(f, [[PULL, 0], [PULL + 26, 1]], IO)) : x;
    for (let j = -3; j <= 3; j++) {const {mid, first, d, step, y, arc} = cell(k, j, f), hero = j === 0 && (k === K || k === K + 1); if (hero && f >= DIVE) continue;
      const show = first ? 1 : 1 - decay(f - PULL - 3 - d * 3, 0.2), leave = key(f, [[DIVE + 6, 1], [DIVE + 28, 0]]);
      if (show <= 0.01 || leave <= 0.01) continue; const c = first || step >= 0.97 ? hue(p, k, j) : plain(p);
      out.push(<div key={`${k},${j}`} ><Well x={cx} y={mid - ROW / 2} r={CR * show * leave} sym="" p={p} fine={false}/><Well x={cx} y={mid + ROW / 2} r={CR * show * leave} sym="" p={p} fine={false}/><Coin x={cx} y={y} r={CR * show * leave * (1 + 0.1 * arc)} sym={sym(k)} skin={c} up={arc} rot={step * 2 * Math.PI * (k & 1 ? 1 : -1)} fine={false}/></div>);}}
  return <>{out}</>;};

// 5. one border today: the site's own quote, with the piece named and priced before anything is sent
const FEE_D = 0.803; // the chord that takes 121.44 of 3,000.00 off the coin's face (4.05% of its area)
const money = (v: number) => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/, '.');
const TX = 775, TR = 138, TY0 = 90, TDY = 180, FEE_A = -0.62; // the same two columns as the friends', with the quote between them
const Today = ({f, p}: {f: number; p: Pal}) => {
  if (f < DIVE || f > TILT + 20) return null; const out = key(f, [[TILT - 6, 0], [TILT + 10, 1]], IN) * 1300, big = key(f, [[DIVE, 0], [DIVE + 32, 1]], IO), well = 1 - decay(f - CARD, 0.16), u = key(f, [[PRESS + 2, 0], [ARRIVE, 1]], bez(0.5, 0, 0.35, 1)), arc = Math.sin(Math.PI * u), done = f >= ARRIVE, ring = decay(f - ARRIVE, 0.13);
  const a = cell(K, 0, DIVE), b = cell(K + 1, 0, DIVE), cut: Cut[] = f >= FEE ? [{a: FEE_A, d: FEE_D}] : [];
  return <div style={at(KX, out)}>
    <Head f={f} a={CARD + 4} z={PRESS + 2} l="VOCÊ VÊ A TARIFA" r="ANTES DE ENVIAR" c={p.ink} size={112} y={-458}/><Head f={f} a={ARRIVE - 9} z={TILT - 8} l="SAI EM REAIS." r="CHEGA EM EUROS." c={p.ink} size={112} y={-458}/>
    {[-1, 1].map((q) => [-1, 1].map((w) => <Well key={`${q}${w}`} x={q * TX} y={TY0 + w * TDY} r={TR * well} sym={q < 0 ? 'R$' : '€'} p={p}/>))}
    <Coin x={lerp(-PITCH / 2, -TX, big) - 20 * arc} y={lerp(a.y, TY0 + TDY, big) - 2 * TDY * u} r={lerp(CR, TR, big) * (1 + 0.1 * arc)} up={arc} sym="R$" skin={hue(p, K, 0)} cuts={cut} rot={f < FEE ? a.step * 2 * Math.PI * -1 : -u * 2 * Math.PI}/>
    <Coin x={lerp(PITCH / 2, TX, big) + 20 * arc} y={lerp(b.y, TY0 - TDY, big) + 2 * TDY * u} r={lerp(CR, TR, big) * (1 + 0.1 * arc)} up={arc} sym="€" skin={done ? colour(p, 1) : hue(p, K + 1, 0)} rot={u * 2 * Math.PI}/>
    {done && ring > 0.03 && <div style={at(TX, TY0 + TDY, {width: 2 * TR + 260 * (1 - ring), height: 2 * TR + 260 * (1 - ring), borderRadius: '50%', border: `${14 * ring}px solid ${C.yellow}`, transform: 'translate(-50%,-50%)', opacity: ring, boxSizing: 'border-box'})}/>}</div>;};
const Card = ({f}: {f: number}) => {
  if (f < CARD || f > TILT + 20) return null; const y = 900 * decay(f - CARD, 0.16) + key(f, [[TILT - 6, 0], [TILT + 10, 1]], IN) * 1300, got = 474.55 * key(f, [[CARD + 8, 0], [CARD + 30, 1]], OUT), hit = key(f, [[PRESS - 5, 0], [PRESS + 1, 1], [PRESS + 12, 0]], IO), fee = key(f, [[FEE + 8, 0], [FEE + 16, 1]], OUT), fly = key(f, [[FEE, 0], [FEE + 14, 1]], OUT), home = key(f, [[PRESS - 13, 0], [PRESS - 1, 1]], IO), arr = key(f, [[ARRIVE, 0], [ARRIVE + 6, 1]], OUT);
  const label = (t: string, x: number, w = 500) => <div style={at(x, 0, {...inter(27, w, -0.005), color: C.grey})}>{t}</div>;
  const pill = (flag: string, t: string, x: number) => <div style={at(x, 50, {height: 76, borderRadius: 38, background: '#ecefe8', display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px 0 12px'})}><Img src={staticFile(`wise/${flag}.svg`)} style={{width: 54, height: 54, borderRadius: '50%', objectFit: 'cover'}}/><span style={{...inter(32, 640), color: C.ink}}>{t}</span></div>;
  const row = (yy: number, l: string, r: ReactNode, on: number, c: string) => <div style={at(36, yy, {width: 968, height: 74, borderRadius: 37, background: `color-mix(in srgb, ${c} ${on * 100}%, #fff)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 0 84px', boxSizing: 'border-box'})}><span style={{...inter(30, 500, -0.01), color: C.ink}}>{l}</span><span style={{...inter(31, 680, -0.01), color: C.forest}}>{r}</span></div>;
  return <div style={at(KX - 582.4, -248 + y, {transform: 'scale(1.12)', transformOrigin: '0 0', width: 1040, height: 640, borderRadius: 46, background: '#fff', boxShadow: '0 40px 90px rgba(7,21,0,.28), 0 6px 18px rgba(7,21,0,.16)'})}>
    <div style={at(48, 44)}>{label('Você envia exatamente', 0)}{pill('br', 'BRL', 0)}<div style={at(440, 148, {...heavy(108), color: C.forest, transform: 'translateX(-100%)'})}>3.000,00</div></div>
    <div style={at(552, 44)}>{label('O beneficiário recebe', 0)}{pill('eur', 'EUR', 0)}<div data-id="got" style={at(440, 148, {...heavy(108), color: C.forest, transform: 'translateX(-100%)', fontFeatureSettings: '"tnum"'})}>{money(got)}</div></div>
    <div style={at(519, 48, {width: 2, height: 258, background: '#dfe3da'})}/>
    {row(330, 'Impostos e tarifas totais', '121,44 BRL', fee, C.orange)}{row(414, 'Estimativa de entrega', 'Hoje — em segundos', arr, C.yellow)}
    <svg style={at(76, 451, {width: 1, height: 1, overflow: 'visible'})}><path d="M3 -17L-11 4H-1L-4 18L11 -4H1Z" fill="none" stroke={C.forest} strokeWidth={3} strokeLinejoin="round"/></svg>
    <div style={at(36, 512, {width: 968, height: 96, borderRadius: 48, background: `color-mix(in srgb, ${C.forest} ${hit * 100}%, ${C.bright})`, color: `color-mix(in srgb, ${C.bright} ${hit * 100}%, ${C.forest})`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.03 * hit})`, ...inter(36, 660, -0.01)})}>Enviar dinheiro</div>
    <svg style={at(76, 367, {width: 1, height: 1, overflow: 'visible'})}><path d="M-11 -16H11V16L5.5 11L0 16L-5.5 11L-11 16ZM-5 -7H5M-5 1H5" fill="none" stroke={C.forest} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={1}/></svg>
    {/* the piece again, at its true size: 4.05% of the coin's face. Then it goes into the row that says its price */}
    {f >= FEE && home < 1 && <Coin x={lerp((582.4 - TX) / 1.12 + 34 * fly * Math.cos(FEE_A), 40, home)} y={lerp((248 + TY0 + TDY) / 1.12 + 34 * fly * Math.sin(FEE_A), 392, home)} r={TR / 1.12 * (1 - 0.68 * home)} sym="R$" skin={{fill: C.orange, mark: C.maroon, side: C.maroon}} cuts={[{a: FEE_A, d: FEE_D}]} piece rot={0.12 * fly} o={key(home, [[0.8, 1], [1, 0]])}/>}
  </div>;};

// 6. the border tilts and is the flag
const GS = 44, GX = W / 2 - 10.2 * GS, GY = H / 2 - 10 * GS, LS = 12, LX = W / 2 - 44 * LS, LY = 214; // the giant flag; the logo
const HALF: [number, number][] = [[-300, -200], [-300, 250], [-300, 620], [-300, 900], [-300, 1300], [-250, 1300], [-200, 1300], [-190, 1300], [0, 1300], [W / 2 - 420, 1300], [W / 2 - 400, 1300], [W / 2, 1300], [W / 2, -200]];
const place = (s: number, x: number, y: number) => FLAG_P.map(([a, b]) => [x + a * s, y + b * s] as [number, number]);
const flagNow = (f: number) => {const u = key(f, [[TILT, 0], [FLAG - 10, 1]], IO), u2 = key(f, [[TILT + 9, 0], [FLAG, 1]], IO), z = key(f, [[FLAG + 8, 0], [LOGO_AT, 1]], IO), big = place(GS, GX, GY), first = big.map(([x, y], i) => {const t = i > 9 ? u : u2, to = (j: number, k: number) => lerp(HALF[j][k], big[j][k], u2), notch = key(f, [[TILT + 15, 0], [FLAG, 1]], IO); return (i > 4 && i < 9 ? [lerp(to(4, 0), x, notch), lerp(to(4, 1), y, notch)] : [lerp(HALF[i][0], x, t), lerp(HALF[i][1], y, t)]) as [number, number];}) /* the edge tilts, the corners follow, the notch opens last */; return z > 0 ? place(Math.exp(lerp(Math.log(GS), Math.log(LS), z)), 0, 0).map(([a, b]) => {const s = Math.exp(lerp(Math.log(GS), Math.log(LS), z)), q = (1 / GS - 1 / s) / (1 / GS - 1 / LS) * 0 + z; return [a + lerp(GX, LX, q), b + lerp(GY, LY, q)] as [number, number];}) : first;};
const TAG = 'DINHEIRO SEM FRONTEIRAS', TS = 138, TY = 620;
const End = ({f}: {f: number}) => {
  if (f < LOGO_AT - 12) return null; const full = measure(TAG, heavy(TS)), r = (TS * CAP) / 2, x0 = W / 2 - (full + 20 + 2 * r) / 2 - r - 8, x1 = x0 + 2 * r + 28 + full, u = key(f, [[ROLL, 0], [STOP - 8, 1]], bez(0.3, 0.2, 0.6, 1)), cx = lerp(-r - 40, x0 + r + 8 + full, u), fall = key(f, [[STOP - 8, 0], [STOP, 1]], IN), x = f < STOP - 8 ? cx : lerp(x0 + r + 8 + full, x1, key(f, [[STOP - 8, 0], [STOP + 2, 1]], OUT)), y = TY - r - 3 + (TS * CAP) * fall;
  let run = x0 + r + 8;
  return <>
    <svg style={at(LX, LY, {width: 88 * LS, height: 20 * LS, overflow: 'visible'})} viewBox="0 0 88 20">{LETTERS.map((d, i) => <path key={i} d={d} fill={C.bright} opacity={seen(f, LOGO_AT - 10 + i * 4)} transform={`translate(0 ${enter(f, LOGO_AT - 10 + i * 4, 9)})`}/>)}</svg>
    {TAG.split(' ').map((w) => {const x = run; run += measure(`${w} `.replace(/ $/, '\u00a0'), heavy(TS)); const wd = measure(w, heavy(TS)), lit = clamp((cx - x) / wd); return <div key={w} style={at(x, TY - TS * 0.2)}><div data-decor style={{...heavy(TS), color: '#3a6418', opacity: key(f, [[LOGO_AT - 6, 0], [LOGO_AT + 2, 1]])}}>{w}</div><div data-line={TAG} style={at(0, 0, {...heavy(TS), color: '#fff', clipPath: `inset(-20% ${(1 - lit) * 100}% -20% -2%)`, opacity: lit > 0 ? 1 : 0})}>{w}</div></div>;})}
    <Coin x={x} y={y} r={r} sym="€" skin={{fill: C.bright, mark: C.forest, side: '#5fa837'}} rot={(x - x1) / r}/>
    <div style={at(W / 2, 806 + enter(f, STOP, 30), {...inter(44, 560, -0.015), color: C.bright, transform: 'translateX(-50%)', opacity: seen(f, STOP)})}>wise.com</div></>;};

const Film = () => {
  const f = useCurrentFrame(); if (!useFonts([FACE, INTER_FACE])) return null;
  const w = words(), all = w[0] + w[1] + w[2] + w[3], mid = w[3] - all / 2, zoom = (W / all) * 0.985;
  const eye = (n: number, dx = 0) => X(n) + dx;
  const v = f < WHOLE - 21
    ? (() => {const s = key(f, [[0, 1.95], [HIT1 - 4, 1.35], [HIT1 + 12, 0.98], [HIT2, 1.12], [HIT2 + 14, 0.94], [WHOLE - 21, 1.0]], IO), x = eye(f, key(f, [[0, 60], [HIT1, 150], [HIT2, 170], [WHOLE - 21, 60]], IO)), y = ROAD + key(f, [[0, -190], [HIT1 + 6, -70], [WHOLE - 21, -60]], IO); return cam(f, [[0, s, x, y]], W, H);})()
    : cam(f, [[WHOLE - 21, 1.0, eye(WHOLE - 21, 60), ROAD - 60], [WHOLE, zoom, mid, ROAD + 40], [DROP - 7, zoom * 0.985, mid, ROAD + 60], [DROP + 22, 1, 0, -20], [PUSH - 22, 1.03, 0, -14], [PUSH - 4, 1.72, 0, 0], [PUSH + 18, 1.78, 0, 0], [ASK + 2, 1, 0, -20], [SWAP - 8, 1.0, 0, -20], [SWAP + 8, 1.52, 0, 0], [LAND + 4, 1.58, 0, 0], [LAND + 20, 1.0, 0, -20], [PULL - 6, 1.0, 0, -20], [PULL + 34, 0.27, 0, 0], [DIVE, 0.25, 260, 40], [DIVE + 32, 1, KX, 0], [TILT - 6, 1.0, KX, 0], [DURATION, 1, KX, 0]], W, H);
  const flag = f >= TILT, path = flag ? pathOf(flagNow(f)) : brightPath(f, v), engrave = key(v.s, [[0.25, 0.35], [0.8, 1]]);
  const world = (p: Pal) => <div style={{position: 'absolute', ...v.css}}><Road f={f} p={p}/><Friends f={f} p={p}/><Grid f={f} p={p}/><Today f={f} p={p}/></div>;
  const ex = -v.x * 0.3 * Math.min(1, v.s) + 0.5 * f, ey = -v.y * 0.3 * Math.min(1, v.s);
  const pu = key(f, [[ALL, 0], [ALL + 16, 1]], OUT) * key(f, [[DIVE - 5, 1], [DIVE + 6, 0]], IN), line = (t: string, a: number, z: number) => f < a || f > z + 8 ? null : <div data-line={t} style={at(W / 2, H / 2 - 75 + 150 * 0.05 + enter(f, a, 120) - 150 * key(f, [[z, 0], [z + 8, 1]], IN), {...heavy(150), color: C.forest, transform: 'translateX(-50%)'})}>{t}</div>;
  return <AbsoluteFill style={{background: C.forest, overflow: 'hidden'}}>
    <Engraving p={ON_DARK} x={ex} y={ey} o={engrave}/>
    {f >= FLAG && <svg style={at(0, 0, {width: W, height: H})}><path d={pathOf(place(GS, GX, GY))} fill="#1e4403" opacity={0.85} transform={`translate(${W / 2} ${H / 2}) scale(${1 + 0.0007 * (f - FLAG)}) translate(${-W / 2} ${-H / 2})`}/></svg>}
    {world(ON_DARK)}
    <div style={{position: 'absolute', inset: 0, clipPath: `path("${path}")`, background: C.bright}}><Engraving p={ON_BRIGHT} x={ex} y={ey} o={engrave * (f > FLAG ? key(f, [[FLAG, 1], [LOGO_AT, 0]]) : 1)}/>{world(ON_BRIGHT)}</div>
    <div style={{position: 'absolute', ...v.css}}><Card f={f}/></div>
    {f > DIVE + 34 && f < TILT && <div style={at(48, 196, {...inter(30, 560), lineHeight: 1.3, whiteSpace: 'pre', color: C.forest, opacity: seen(f, CARD + 14, TILT - 10)})}>{'Cotação de wise.com/br\nem 29/12/2026'}</div>}
    {pu > 0 && <div style={at(W / 2, H / 2, {width: 250 + 1330 * pu, height: 250 * Math.min(1, pu * 3), borderRadius: 125, background: '#fff', transform: 'translate(-50%,-50%)', boxShadow: '0 30px 80px rgba(7,21,0,.35)'})}/>}
    {pu > 0 && <div style={{position: 'absolute', inset: 0, clipPath: `inset(${H / 2 - 125 * Math.min(1, pu * 3)}px ${W / 2 - 125 - 665 * pu}px round 125px)`}}>{line('MAIS DE 40 MOEDAS', ALL + 5, ALL2 - 6)}{line('MAIS DE 140 PAÍSES', ALL2, DIVE - 10)}</div>}
    <End f={f}/>
  </AbsoluteFill>;
};
export const WISE = {id: 'wise', component: Film, durationInFrames: DURATION, fps: FPS, width: W, height: H};
export const WISE_A = {...WISE, id: 'wise-a'};
