// "Da pergunta ao ponto de exclamação" (Kahoot!, internal test). One class, one question: the "?" that nobody wants to answer becomes the "!" of the logo,
// which is made of two of the game's own answer shapes, a triangle and a diamond. references/drawn.md
// The jumps and squashes are invented: the library's films never bounce, and this brand is a game. Marked where they are.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CSSProperties, ReactNode} from 'react';
import {camCss, clamp, decay, IO, key, keys, lerp, OUT, rand, bez} from '../kit/core';
import {useFonts} from '../kit/fonts';
import {cam, Grain, lift} from '../kit/drawn';
import {align, mixP, resample} from '../kit/drawing';
import {blend, C, FORM, Glyph, Layer, ORDER, Player, poly, TINT} from './draw';
import type {Extra, Kind} from './draw';
import {LOGO} from './logo';
import {ALL, BIA, DURATION, FLIP, FPS, GO, HIT, LOGO_AT, OPEN, POD, RIGHT, RUN, SLAB, STACK, SUN} from './timing';

const FACES = [{family: 'Montserrat K', file: 'kahoot/bold.woff2', weight: '700'}, {family: 'Montserrat K', file: 'kahoot/black.woff2', weight: '900'}];
const type = (size: number, w: 700 | 900 = 700, track = -0.01): CSSProperties => ({fontFamily: '"Montserrat K"', fontSize: size, fontWeight: w, letterSpacing: `${track}em`, lineHeight: 1, whiteSpace: 'nowrap', WebkitFontSmoothing: 'antialiased'});
const at = (x: number, y: number, more: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, ...more});
const mid = (x: number, y: number, more: CSSProperties = {}): CSSProperties => at(x, y, {transform: 'translate(-50%,-50%)', ...more});
const IN = bez(0.5, 0, 0.9, 0.5);
/** invented: a drop that overshoots once and settles, 0 -> 1 in about 14 frames. The brand is a game; the library has no bounce. */
const pop = (f: number, a: number) => (f <= a ? 0 : 1 - Math.exp(-0.26 * (f - a)) * Math.cos(0.38 * (f - a)));
/** invented: a jump of `h` px that lasts `d` frames, with the squash before and after it. -> [height, stretch] */
const jump = (f: number, a: number, h: number, d = 13): [number, number] => {const u = (f - a) / d; if (u < -0.3 || u > 1.6) return [0, 0]; if (u < 0) return [0, -0.2 * Math.sin((Math.PI * (u + 0.3)) / 0.3)]; if (u <= 1) return [h * 4 * u * (1 - u), 0.16 * Math.abs(1 - 2 * u)]; return [0, -0.18 * Math.exp(-6 * (u - 1)) * Math.cos(9 * (u - 1))];};

// ---- the class: 28 people, in three rows. Nicknames are invented, as players write them
const Y0 = 1080; // the class sits one screen below the board
type P = {x: number; y: number; r: number; kind: Kind; name: string; extra: Extra; t: number; body: string; row: number};
const NAMES = ['Tetê', 'dudu 10', 'Sol', 'Zeca', 'Lari', 'Davizão', 'Nico', 'Mari B', 'gui', 'Ayla', 'Tonho', 'Malu', 'Rafa', 'Jô', 'Caio', 'Bia', 'Ravi', 'Cacá', 'Enzo 7B', 'Nina', 'pedrão', 'Isa', 'Léo', 'Dora', 'Vivi', 'Biel', 'Téo', 'Manu'];
const KINDS = ['squ', 'tri', 'tri', 'cir', 'dia', 'squ', 'tri', 'squ', 'tri', 'dia', 'tri', 'cir', 'tri', 'squ', 'dia', 'tri', 'squ', 'tri', 'cir', 'squ', 'tri', 'dia', 'tri', 'squ', 'cir', 'tri', 'squ', 'dia'] as Kind[];
const EXTRA: Extra[] = ['tuft', 'cap', 'none', 'glasses', 'bun', 'phones', 'none', 'bow', 'tuft', 'none', 'glasses', 'bun', 'cap', 'none', 'phones', 'bow', 'glasses', 'tuft', 'none', 'cap', 'glasses', 'none', 'phones', 'bun', 'bow', 'tuft', 'none', 'cap'];
const BODY = ['#8f5bd6', '#7a45c4', '#a06fe0', '#6d3bb5'];
const ME = 15, SECOND = 12, THIRD = 20, DOT = 14;
const CLASS: P[] = NAMES.map((name, i) => {
  const row = i < 11 ? 0 : i < 20 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 11 : i - 20, n = [11, 9, 8][row];
  const x = 960 + (k - (n - 1) / 2) * [178, 216, 250][row], order = rand(i * 7 + 3);
  return {x, y: Y0 + [610, 800, 1022][row], r: [62, 80, 100][row], kind: KINDS[i], name, extra: EXTRA[i], row, body: BODY[(i * 3 + row) % 4], t: i === ME ? BIA : i === SECOND ? BIA + 15 : i === THIRD ? BIA + 30 : BIA + 34 + Math.round((order * (ALL - BIA - 46)) / 7.5) * 7.5};
});
const me = CLASS[ME];
// the columns of the chart: two by two, so that the class stays large
const COL: Record<Kind, number> = {tri: 387, dia: 769, cir: 1151, squ: 1533}, SEAT = 57;
const seat = (() => {const n: Record<Kind, number> = {tri: 0, dia: 0, cir: 0, squ: 0}; return [ME, ...CLASS.map((_, i) => i).filter((i) => i !== ME)].reduce<Record<number, [number, number]>>((o, i) => {const k = CLASS[i].kind, j = n[k]++; o[i] = [COL[k] + (j % 2 ? 1 : -1) * SEAT * 1.08, Y0 + 858 - Math.floor(j / 2) * SEAT * 2.02]; return o;}, {});})();
const COUNT = ORDER.map((k) => CLASS.filter((p) => p.kind === k).length);
const SUNNY = seat[CLASS.findIndex((p, i) => p.kind === 'cir' && seat[i][1] < Y0 + 850)]; // a player of the yellow column, the way into the sun

/** The ground of the game: kahoot.it's purple with its two great shapes. */
const Ground = ({px = 0, py = 0, on = 1}: {px?: number; py?: number; on?: number}) => <AbsoluteFill style={{background: `linear-gradient(200deg, ${blend(C.night, '#7a1fe0', on)}, ${blend('#12033c', '#46178f', on)} 62%, ${blend('#0d022e', '#2a0a6b', on)})`}}>
  <Layer><defs><linearGradient id="ga" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#a63bff"/><stop offset="1" stopColor="#5a16b8"/></linearGradient><linearGradient id="gb" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b0a78"/><stop offset="1" stopColor="#6a1cd0"/></linearGradient></defs>
    <circle cx={1610 + px} cy={190 + py} r={620} fill="url(#ga)" opacity={0.09 + 0.62 * on}/><rect x={-420} y={-300} width={1000} height={1700} fill="url(#gb)" transform={`translate(${px * 1.6} ${py * 1.6}) rotate(-28 200 500)`} opacity={0.1 + 0.6 * on}/></Layer></AbsoluteFill>;

/** A dark name plate, as in the lobby. */
const Plate = ({x, y, children, s = 26, o = 1}: {x: number; y: number; children: ReactNode; s?: number; o?: number}) => <div style={mid(x, y, {background: '#25076be8', borderRadius: s * 0.22, padding: `${s * 0.32}px ${s * 0.55}px`, color: '#fff', opacity: o, ...type(s, 700)})}>{children}</div>;

// ---- 1: the class in silence, under the "?"
const HOOK = 'M-86 -78C-104 -196 104 -214 98 -74C94 12 2 14 0 104';
const lampAt = (f: number) => keys(f, [[0, 900, 10], [9, me.x - 30, 4], [26, 1420, -5], [56, 420, 24], [86, 1640, -14], [110, me.x, 10], [DURATION, me.x, 10]], IO);
const LAMP_Y = Y0 + 236;

/** Everything a player does before the podium. */
const act = (p: P, i: number, f: number) => {
  const [lx] = lampAt(f), under = clamp(1 - Math.abs(lx - p.x) / 230), lit = f < HIT ? under : 1, hero = i === ME, beat = 7.5 * Math.round(rand(i + 40) * 2);
  const run = f >= STACK - 8 ? key(f, [[STACK + rand(i + 9) * 9, 0], [STACK + 18 + rand(i + 9) * 9, 1]], IO) : 0, [sx, sy] = seat[i];
  // silence: whoever is lit looks away; the others follow the light from the corner of the eye
  const away = p.x < 960 ? -1 : 1, side = Math.sign(p.x - lx) || away;
  let look: [number, number] = f < HIT ? [lerp(clamp((lx - p.x) / 500, -1, 1), side, clamp(under * 2.4)), lerp(-0.25, 0.75, clamp(under * 2))] : [0, 0];
  let duck = f < HIT ? 0.62 * clamp(under * 1.5) : 0, mouth = f < HIT ? -0.9 : 0, wide = f < HIT ? 0.5 * under : 0, lid = f < HIT ? 0.12 + 0.2 * (1 - under) : 0;
  if (hero && f < HIT) {duck = key(f, [[98, duck], [116, 0.95]], IO); look = [key(f, [[8, 0.3], [16, 0.95], [100, 0.95], [118, 0]]), key(f, [[8, -0.6], [16, 0.55], [104, 0.5], [120, -1]])]; wide = key(f, [[112, 0.4], [124, 1]]); lid = 0;}
  const blink = (n: number) => clamp(1 - Math.abs(f - n) / 3), bl = blink(24 + Math.round(rand(i + 5) * 70)) + blink(258 + Math.round(rand(i + 77) * 24)) + blink(400 + Math.round(rand(i + 71) * 60));
  const u = f < p.t ? 0 : pop(f, p.t), [h, st] = jump(f, p.t - 1, p.r * 0.95, 13), think = f >= HIT && f < p.t;
  if (think) {look = f < GO + 30 ? [clamp((960 - p.x) / 1400), -1] : [0.6 * Math.sin(f / 5 + i), 0.75]; mouth = 0; wide = 0.7;}
  const tapped = f >= p.t, joy = f >= RIGHT ? (p.kind === 'tri' ? 1 : -0.7) : 0.75;
  if (tapped) {look = f < STACK ? [0, -0.5] : f < RIGHT ? [clamp((960 - sx) / 700, -1, 1) * 0.6, 0.3] : p.kind === 'tri' ? [0, -0.3] : [clamp((COL.tri - sx) / 400, -1, 1), -0.1]; mouth = joy * clamp((f - p.t) / 5); wide = 0.4;}
  // on the beat, once it has answered
  const bounce = tapped && f > p.t + 16 && (f < RIGHT || p.kind === 'tri') ? Math.abs(Math.sin((Math.PI * (f - (f < RIGHT ? beat : 0))) / 15)) : 0, big = f >= RIGHT && p.kind === 'tri' ? 0.28 : 0.13;
  const y0 = lerp(p.y, sy, run), r = lerp(p.r, SEAT * 0.93, run), arc = 330 * Math.sin(Math.PI * run);
  const dim = f < HIT + 6 ? 0.78 * (1 - under) * key(f, [[HIT, 1], [HIT + 5, 0]]) : f >= RIGHT && p.kind !== 'tri' ? 0.5 * key(f, [[RIGHT, 0], [RIGHT + 8, 1]]) : 0;
  const phone = i > -1 ? key(f, [[GO + 6, 0], [GO + 22, 1], [p.t - 1, 1], [p.t + 5, 0]], IO) : 0;
  return {x: lerp(p.x, sx, run), y: y0 - arc - h - bounce * r * big * (1 - Math.sin(Math.PI * run)), r, u, look, duck: Math.max(0, duck), mouth, wide, lid: clamp(lid + bl), stretch: st + (run > 0 && run < 1 ? 0.14 * Math.abs(Math.cos(Math.PI * run)) : 0) - 0.06 * (1 - bounce) * (tapped ? 1 : 0), dim, phone, tap: clamp(1 - Math.abs(f - p.t + 4) / 4), rot: run > 0 && run < 1 ? (sx > p.x ? 1 : -1) * 14 * Math.sin(Math.PI * run) : 0};
};

const Room = ({f, zoom}: {f: number; zoom: number}) => {
  const [lx, tilt] = lampAt(f), drop = key(f, [[HIT - 16, 0], [HIT, 1]], IN), on = f >= HIT, base = LAMP_Y + 212, floor = Y0 + 760, w = 250, gone = key(f, [[HIT - 14, 1], [HIT - 5, 0]]);
  const order = CLASS.map((_, i) => i).sort((a, b) => f >= STACK + 14 ? seat[a][1] - seat[b][1] : CLASS[a].row - CLASS[b].row);
  const rad = (tilt * Math.PI) / 180, LX0 = 1490, dx = LX0 - 198 * Math.sin(rad), dy = LAMP_Y - 20 + 198 * Math.cos(rad), hudIn = key(f, [[300, 0], [312, 1], [STACK + 4, 1], [STACK + 14, 0]], IO), answered = CLASS.filter((p) => f >= p.t).length, clock = Math.max(15, 20 - Math.floor((f - GO) / 30));
  const near = clamp((zoom - 1.5) / 0.6), labels = key(f, [[STACK + 16, 0], [STACK + 28, 1]], OUT), nudge = Math.sin(f / 9) * 3;
  return <>
    {!on && <>
      <Layer><defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.62}/><stop offset="0.5" stopColor="#c79bff" stopOpacity={0.3}/><stop offset="1" stopColor="#a35cff" stopOpacity={0.1}/></linearGradient><radialGradient id="pool"><stop offset="0" stopColor="#b56bff" stopOpacity={0.85}/><stop offset="1" stopColor="#7a1fe0" stopOpacity={0}/></radialGradient></defs>
        <ellipse cx={lx} cy={floor} rx={470} ry={250} fill="url(#pool)" opacity={gone}/>
        <path d={`M${dx - 30} ${dy}L${lx - w} ${floor + 60}A${w} 70 0 0 0 ${lx + w} ${floor + 60}L${dx + 30} ${dy}Z`} fill="url(#cone)" opacity={gone}/></Layer>
    </>}
    <Layer>{order.map((i) => {const p = CLASS[i], a = act(p, i, f); return <Player key={i} kind={p.kind} body={p.body} extra={p.extra} {...a}/>;})}</Layer>
    {f < HIT + 10 && <>
      <div style={at(116, Y0 + 116, {color: '#fff', display: 'flex', ...type(178, 900, -0.045)})} data-line="sabe">{['Alguém', 'sabe'].map((t, i) => <span key={t} data-bleed style={{marginRight: 44, transform: `translateY(${nudge * (i ? -1 : 1) - 700 * key(f, [[HIT - 8 + 3 * i, 0], [HIT + 6 + 3 * i, 1]], IN)}px)`, display: 'inline-block'}}>{t}</span>)}</div>
      <Layer><g transform={`translate(${LX0} ${LAMP_Y - 20}) rotate(${tilt}) scale(.86)`}>
        <path d={HOOK} transform="translate(5 9)" fill="none" stroke="#0d022e" strokeWidth={78} opacity={0.4}/><path d={HOOK} fill="none" stroke="#fff" strokeWidth={76} strokeLinejoin="round" transform={`translate(0 ${-900 * key(f, [[HIT - 8, 0], [HIT + 8, 1]], IN)})`}/></g>
        {!on && <path d="M0-50L46-8 10 46-44 8Z" transform={`translate(${lerp(dx, me.x, drop)} ${lerp(dy + 4, me.y - me.r * 1.5, drop) - 90 * Math.sin(Math.PI * drop)}) rotate(${tilt + 180 * drop}) scale(1 ${1 + 0.25 * drop})`} fill={blend('#ffffff', '#ffdd33', 0.25)}/>}</Layer>
    </>}
    {f > GO && f < STACK + 4 && CLASS.map((p, i) => p.row < 2 && <div key={i} data-decor={i === ME ? undefined : true}><Plate x={p.x} y={p.y + 26} s={p.row ? 25 : 20} o={key(f, [[GO + 14, 0], [GO + 24, 1], [STACK - 10, 1], [STACK - 2, 0]]) * clamp((zoom - 1.3) / 0.6) * (i === 5 ? key(f, [[BIA - 8, 1], [BIA - 2, 0]]) : 1)}>{p.name}</Plate></div>)}
    {hudIn > 0 && <div style={{opacity: hudIn}}>
      <Clock x={330} y={Y0 + 235 - 60 * (1 - hudIn)} r={112} f={f} n={clock}/>
      <div style={mid(960, Y0 + 235 - 60 * (1 - hudIn), {display: 'flex', alignItems: 'center', gap: 30, color: '#fff'})}><span data-id="n" style={type(230, 900, -0.05)}>{answered}</span><span data-id="r" style={type(68, 700)}>{answered === 1 ? 'resposta' : 'respostas'}</span></div>
      <Layer><g transform={`translate(1590 ${Y0 + 235 - 60 * (1 - hudIn)})`}>{ORDER.map((k, i) => {const b = pop(f, 315 + i * 15) ; return <g key={k} transform={`translate(${-56 + 112 * (i % 2)} ${-56 + 112 * Math.floor(i / 2)}) scale(${b})`}><rect x={-51} y={-51} width={102} height={102} rx={9} fill={TINT[k]}/><rect x={-51} y={42} width={102} height={9} rx={4} fill="#000" opacity={0.2}/><Glyph kind={k} s={44}/></g>;})}</g></Layer></div>}
    {f > STACK && ORDER.map((k, i) => {const right = k === 'tri', d = f >= RIGHT && !right ? 0.5 * key(f, [[RIGHT, 0], [RIGHT + 8, 1]]) : 0, up = right ? 1 + 0.12 * (f >= RIGHT ? pop(f, RIGHT) : 0) : 1;
      return <div key={k} style={mid(COL[k], Y0 + 948 + 160 * (1 - labels), {width: 330, height: 122, background: blend(TINT[k], C.night, d), borderRadius: 10, boxShadow: 'inset 0 -10px 0 rgba(0,0,0,.2)', color: '#fff', transform: `translate(-50%,-50%) scale(${up})`})}>
        <svg style={at(26, 28, {overflow: 'visible'})} width={64} height={64}><g transform="translate(32 30)"><Glyph kind={k} s={36}/></g></svg>
        <span style={{...type(74, 900), position: 'absolute', left: 116, top: 19}}>{COUNT[i]}</span>
        {right && f >= RIGHT && <svg style={at(228, 24, {overflow: 'visible'})} width={74} height={74}><circle cx={37} cy={36} r={36 * pop(f, RIGHT)} fill="#fff"/><path d="M20 37L32 49 55 25" fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - key(f, [[RIGHT + 3, 0], [RIGHT + 11, 1]], OUT)}/></svg>}
      </div>;})}
    {f > RIGHT - 2 && <div style={at(640, Y0 + 116 , {color: '#fff', opacity: key(f, [[RIGHT, 0], [RIGHT + 5, 1]]), transform: `translateY(${50 * decay(f - RIGHT, 0.2)}px)`})}><div style={type(196, 900, -0.045)}>8 minutos</div></div>}
  </>;
};

const Clock = ({x, y, r, f, n}: {x: number; y: number; r: number; f: number; n: number}) => {const tick = f > GO ? 0.09 * Math.exp(-0.3 * ((f - GO) % 30)) : 0;
  return <><Layer><g transform={`translate(${x} ${y}) scale(${1 + tick})`}><circle r={r} fill={C.violet}/><circle r={r - 11} fill="none" stroke="#ffffff33" strokeWidth={12}/><circle r={r - 11} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={f > GO ? (f - GO) / 600 : 0} transform="rotate(-90)"/></g></Layer>
    <div data-id="clock" style={mid(x, y - 1, {color: '#fff', ...type(r * 0.92, 900, -0.03), transform: `translate(-50%,-50%) scale(${1 + tick})`})}>{n}</div></>;};

// ---- 2: the board, the question as the game shows it. Question and answers: the brand's own demo, on kahoot.com
const ANSWERS: [Kind, string][] = [['tri', '8 minutos'], ['dia', '36 minutos'], ['cir', '15 segundos'], ['squ', '1 minuto']];
const TILE = {w: 912, h: 190, x: 40, y: 642, g: 16};
const Board = ({f}: {f: number}) => {
  const slab = pop(f, SLAB), media = pop(f, SLAB + 9), go = key(f, [[SLAB - 5, 0], [SLAB + 12, 1]], IO), beam = clamp((f - SLAB) / 260);
  return <>
    <div style={at(130, 46, {width: 1660, height: 150, background: '#fff', borderRadius: 10, boxShadow: lift(0.4, '20,3,60'), transform: `translateY(${-330 * (1 - slab)}px)`})}><div data-line="q" style={mid(830, 74, {color: C.ink, ...type(57, 700, -0.02)})}>Quanto tempo a luz do Sol leva para chegar à Terra?</div></div>
    <div style={at(560, 226, {width: 800, height: 384, borderRadius: 14, overflow: 'hidden', background: C.night, transform: `scale(${media})`, boxShadow: lift(0.4, '20,3,60')})}><svg width={800} height={384}>
      {Array.from({length: 46}, (_, i) => <circle key={i} cx={rand(i) * 800} cy={rand(i + 60) * 384} r={0.8 + 1.9 * rand(i + 120)} fill="#fff" opacity={0.25 + 0.6 * rand(i + 9)}/>)}
      <Sun x={70} y={192} r={170} f={f}/><path d="M262 192H640" stroke="#fff" strokeWidth={4} strokeDasharray="2 16" strokeLinecap="round" opacity={0.6}/><rect x={262 + 330 * beam} y={187} width={54} height={10} rx={5} fill="#ffdd33"/><Earth x={690} y={192} r={36}/></svg></div>
    <div style={{opacity: key(f, [[SLAB + 12, 0], [SLAB + 22, 1]])}}><Clock x={290} y={418} r={104} f={f} n={20}/><div style={mid(1630, 418, {textAlign: 'center', color: '#fff'})}><div style={type(130, 900)}>0</div><div style={type(38, 700)}>respostas</div></div></div>
    {ANSWERS.map(([k, t], i) => {const cx = i % 2, cy = Math.floor(i / 2), x = TILE.x + cx * (TILE.w + TILE.g), y = TILE.y + cy * (TILE.h + TILE.g), gx = lerp(cx ? 141 - TILE.g / 2 : TILE.w - 141 + TILE.g / 2, 92, go), gy = lerp(cy ? 79 - TILE.g / 2 : TILE.h - 79 + TILE.g / 2, 92, go), o = key(f, [[180 + i * 4, 0], [186 + i * 4, 1]]), g = TILE.g * 0.5 * (1 - go);
      return <div key={k} style={at(x - (cx ? g : 0), y - (cy ? g : 0), {width: TILE.w + g, height: TILE.h + g, background: TINT[k], borderRadius: 10 * go, boxShadow: `inset 0 ${-9 * go}px 0 rgba(0,0,0,.2)`, color: '#fff'})}>
        <svg style={at(gx + (cx ? g * 0 : 0), gy, {overflow: 'visible'})} width={1} height={1}><g transform="translate(3 4)" opacity={0.25}><Glyph kind={k} s={56} fill="#000"/></g><Glyph kind={k} s={56}/></svg>
        <span style={{...type(68, 700, -0.02), position: 'absolute', left: 196, top: 58, color: k === 'cir' ? C.deep : '#fff', opacity: o, transform: `translateX(${46 * decay(f - 180 - i * 4, 0.2)}px)`}}>{t}</span></div>;})}
  </>;
};
const Sun = ({x, y, r, f}: {x: number; y: number; r: number; f: number}) => <g transform={`translate(${x} ${y})`}>{[1.42, 1.24, 1.1].map((k, i) => <circle key={k} r={r * (k + 0.018 * Math.sin(f / 11 + i))} fill={['#ff7a00', '#ff9500', '#ffb21f'][i]} opacity={[0.16, 0.26, 0.4][i]}/>)}<circle r={r} fill={C.yellow}/><circle r={r * 0.86} cx={-r * 0.05} cy={-r * 0.05} fill="#ffb92e"/><circle r={r * 0.62} cx={-r * 0.1} cy={-r * 0.1} fill="#ffcc45"/></g>;
const Earth = ({x, y, r}: {x: number; y: number; r: number}) => <g transform={`translate(${x} ${y}) scale(${r})`}><circle r={1.3} fill="#45a3e5" opacity={0.2}/><circle r={1} fill={C.blue}/><path d="M-.75-.5C-.4-.95.1-.8.05-.45C0-.15-.35-.3-.4.05C-.45.3-.8.2-.85-.1ZM.3 0C.6-.25.9-.05.85.25C.75.6.45.75.25.6C.1.4.1.15.3 0Z" fill="#66bf39"/><path d="M.7-.71A1 1 0 0 1-.71.7A1.25 1.25 0 0 0 .7-.71Z" fill="#0b2f7a" opacity={0.45}/></g>;

// ---- 3: the light and the class
const LANE = CLASS.map((_, i) => ({y: 885 + 165 * rand(i + 300), lag: (i * 11) % 28 * 50 + 40 * rand(i + 320), r: 66 + 40 * rand(i + 350), hop: rand(i + 370) * 8}));
const Space = ({f}: {f: number}) => {const go = key(f, [[SUN + 26, 0], [RUN + 40, 0.47]]), x0 = 560, x1 = 1640, y = 430, x = lerp(x0, x1, go), o = (a: number) => ({opacity: key(f, [[a, 0], [a + 6, 1]]), transform: `translateY(${46 * decay(f - a, 0.18)}px)`});
  return <><div style={{position: 'absolute', inset: 0, right: -800, background: `linear-gradient(180deg,${C.night},#2b0a78)`, maskImage: 'linear-gradient(90deg,#000 1920px,transparent)', WebkitMaskImage: 'linear-gradient(90deg,#000 1920px,transparent)'}}/>
    <Layer>{Array.from({length: 120}, (_, i) => <circle key={i} cx={rand(i + 500) * 1920} cy={rand(i + 640) * 1080} r={1 + 2.6 * rand(i + 780)} fill="#fff" opacity={0.2 + 0.55 * rand(i + 900) * (0.75 + 0.25 * Math.sin(f / 8 + i))}/>)}
      <path d={`M${x0 - 60} ${y}H${x1}`} stroke="#fff" strokeWidth={7} strokeDasharray="1 27" strokeLinecap="round" opacity={0.55}/>
      <path d={`M${x0 - 90} ${y}H${x}`} stroke="#ffdd33" strokeWidth={26} strokeLinecap="round"/><path d={`M${x} ${y}l-46-40v80Z`} fill="#fff" stroke="#fff" strokeWidth={10} strokeLinejoin="round"/>
      <Earth x={x1 + 70} y={y} r={66}/></Layer>
    <div data-bleed style={at(620, 128, {color: '#fff', ...type(118, 900, -0.04), ...o(SUN + 18)})}>A luz: 8 minutos</div>
    <div data-bleed style={at(620, 516, {color: '#ffdd33', ...type(118, 900, -0.04), ...o(SUN + 37)})}>A turma: 5 segundos</div></>;};
const Runners = ({f}: {f: number}) => <Layer>{CLASS.map((p, i) => {const l = LANE[i], t = f - RUN, x = -260 - l.lag + t * 92, hop = Math.abs(Math.sin((f + l.hop) / 2.6)); return {i, p, l, x, hop};}).filter((q) => q.x > -200 && q.x < 2150).sort((a, b) => a.l.y - b.l.y).map(({i, p, l, x, hop}) => <Player key={i} x={x} y={l.y + 40 - 80 * hop} r={l.r} kind={p.kind} u={1} body={p.body} extra={p.extra} look={[1, 0]} mouth={1} rot={13} stretch={0.1 * hop} wide={0.5}/>)}</Layer>;

// ---- 4: the podium, and the jump into the name
const FLOOR = 985, TOPS: [number, number, number, number, number][] = [[960, 490, 340, ME, 0], [600, 385, 340, SECOND, 1], [1320, 300, 340, THIRD, 2]]; // x, height, width, who, place
const SCORE = ['963', '950', '938']; // 1000 x (1 - time / 20 / 2): 1.5, 2 and 2.5 s of 20, as they answer in the film (support.kahoot.com, How points work)
const RISE = [POD + 30, POD + 15, POD], LS = 9.6, LX = 960 - 64.5 * LS, LY = -790; // the logo's px
const place = (p: readonly (readonly [number, number])[]) => p.map(([x, y]) => [LX + x * LS, LY + y * LS] as [number, number]);
const N = 240, WEDGE = resample(place(LOGO.wedge[0]), N), QUAD = resample(place(LOGO.dot[0]), N);
const body = (k: Kind, x: number, y: number, r: number, turn: number) => FORM[k].map(([a, b]) => {const c = Math.cos(turn), s = Math.sin(turn), q = b - 0.1; return [x + r * (a * c - q * s), y + r * (a * s + q * c)] as [number, number];});
const Confetti = ({f}: {f: number}) => <>{Array.from({length: 90}, (_, i) => {const a = POD + 32 + (i % 3) * 2, t = f - a; if (t < 0) return null; const s = i % 2 ? 1 : -1, vx = s * (4 + 15 * rand(i + 11)), vy = -(17 + 19 * rand(i + 21)), d = 0.965, x = 960 + s * 60 + (vx * (1 - d ** t)) / (1 - d), y = 480 + (vy * (1 - 0.95 ** t)) / 0.05 + 0.07 * t * t * (0.6 + rand(i + 31)), k = ORDER[Math.floor(rand(i + 41) * 4)];
  return <g key={i} transform={`translate(${x + 12 * Math.sin(t / 7 + i)} ${y}) rotate(${t * (4 + 9 * rand(i + 51)) * s}) scale(1 ${Math.cos(t / (4 + 4 * rand(i + 61)) + i)})`}><Glyph kind={k} s={13 + 17 * rand(i + 71)} fill={{tri: '#ff3355', dia: '#45a3e5', cir: '#ffc00a', squ: '#66bf39'}[k]}/></g>;})}</>;
const Podium = ({f}: {f: number}) => {
  const fly = key(f, [[FLIP, 0], [LOGO_AT, 1]], bez(0.2, 0.5, 0.5, 1)), morph = key(f, [[FLIP + 21, 0], [LOGO_AT, 1]], IO), white = key(f, [[FLIP + 21, 0], [LOGO_AT, 1]]);
  const tx = LX + 122.9 * LS, ty = LY + 15 * LS, hero = {x: lerp(960, tx, fly), y: lerp(FLOOR - TOPS[0][1] - 80, ty, fly)}, r = 100;
  const tri = body('tri', hero.x, hero.y, r, Math.PI * fly), wedge = align(body('tri', hero.x, hero.y, r, Math.PI), WEDGE);
  const df = key(f, [[FLIP + 9, 0], [LOGO_AT + 7.5, 1]], bez(0.2, 0.5, 0.5, 1)), dm = key(f, [[FLIP + 24, 0], [LOGO_AT + 7, 1]], IO), dx = lerp(1610, LX + 123.6 * LS, df), dy = lerp(1000, LY + 41.6 * LS, df), quad = align(body('dia', dx, dy, 82, 0), QUAD);
  const land = f > LOGO_AT ? 1 + 0.07 * Math.exp(-0.2 * (f - LOGO_AT)) * Math.cos(0.5 * (f - LOGO_AT)) : 1, me2 = CLASS[ME], sit = f < FLIP;
  const beat = Math.abs(Math.sin((Math.PI * f) / 15));
  return <>
    <Layer>{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M960 ${FLOOR - 560}L${960 + Math.cos(-0.35 - i * 0.4) * 2200} ${FLOOR - 560 + Math.sin(-0.35 - i * 0.4) * 2200}L${960 + Math.cos(-0.52 - i * 0.4) * 2200} ${FLOOR - 560 + Math.sin(-0.52 - i * 0.4) * 2200}Z`} fill="#fff" opacity={0.07 * key(f, [[RISE[0], 0], [RISE[0] + 8, 1]])}/>)}</Layer>
    {TOPS.map(([x, h, w, who, n]) => {const up = pop(f, RISE[n]), top = FLOOR - h * up, p = CLASS[who]; return <div key={n}>
      <div style={at(x - w / 2, top, {width: w, height: h + 400, background: n ? '#7a2fd6' : '#8f3df0', boxShadow: 'inset 0 -300px 200px -100px #3a0f8a'})}/><div style={at(x - w / 2 - 14, top - 2, {width: w + 28, height: 34, borderRadius: 8, background: n ? '#a56bf0' : '#c08bff'})}/>
      {up > 0.1 && <><div style={mid(x, top + 122, {color: '#fff', ...type(n ? 120 : 150, 900, -0.04)})}>{n + 1}</div>
        <div style={mid(x, top + 222 + (n ? -8 : 20), {color: '#fff', textAlign: 'center', opacity: key(f, [[RISE[n] + 8, 0], [RISE[n] + 14, 1]])})}><span style={type(62, 700)}>{SCORE[n]}</span></div>
        <Layer>{(n || sit) && <Player kind={p.kind} body={p.body} extra={p.extra} u={1} x={x} y={top + 4 - (f > RISE[n] + 14 && (n || f < FLIP - 8) ? 46 * Math.abs(Math.sin((Math.PI * f) / 15)) : 0)} r={n ? 84 : 100} look={n ? [n === 1 ? 0.8 : -0.8, -0.5] : [0, f > FLIP - 14 ? -1 : 0]} mouth={n ? 0.6 : 1} wide={0.4} stretch={0.06 * beat - (n ? 0 : 0.42 * key(f, [[FLIP - 9, 0], [FLIP - 2, 1]], IO))}/>}</Layer>
        <Plate x={x} y={top - (n ? 236 : 272)} s={n ? 42 : 52} o={key(f, [[RISE[n] + 8, 0], [RISE[n] + 14, 1], [FLIP - 12, 1], [FLIP - 3, 0]])}>{p.name}</Plate></>}</div>;})}
    <Layer><Confetti f={f}/>
      {CLASS.map((p, i) => ({p, i})).filter(({i}) => ![ME, SECOND, THIRD].includes(i)).slice(0, 14).map(({p, i}, j) => (i === DOT && !(f < FLIP + 9)) ? null : <Player key={i} kind={p.kind} body={p.body} extra={p.extra} u={1} x={-10 + j * 150} y={1196 + (j % 2) * 30 - 62 * Math.abs(Math.sin((Math.PI * (f + (j % 3) * 5)) / 15))} r={92} look={[clamp((960 - j * 150) / 700, -1, 1), -0.9]} mouth={0.9} wide={0.3}/>)}
    </Layer>
    {f > LOGO_AT && <Layer>{Array.from({length: 34}, (_, i) => {const t = f - LOGO_AT - rand(i + 5) * 16; if (t < 0) return null; const k = ORDER[i % 4], x = 40 + rand(i + 15) * 1840; return <g key={i} transform={`translate(${x + 26 * Math.sin(t / 14 + i)} ${-1100 + t * (6 + 6 * rand(i + 25))}) rotate(${t * (3 + 4 * rand(i + 35))}) scale(1 ${Math.cos(t / 9 + i)})`}><Glyph kind={k} s={16 + 20 * rand(i + 45)} fill={{tri: '#ff3355', dia: '#45a3e5', cir: '#ffc00a', squ: '#66bf39'}[k]}/></g>;})}</Layer>}
    {!sit && <Layer>
      {f < LOGO_AT + 8 && <path d={poly(tri.map((q, i) => { const m = mixP([q], [wedge[i]], morph); return m[0]; }))} fill={blend(C.red, '#ffffff', white)}/>}
      {f >= FLIP + 9 && <path d={poly(mixP(body('dia', dx, dy, 82, 0), quad, dm))} fill={blend(C.blue, '#ffffff', key(f, [[FLIP + 28, 0], [LOGO_AT + 6, 1]]))}/>}
      {morph < 0.5 && <g transform={`translate(${hero.x} ${hero.y}) rotate(${180 * fly}) scale(${r})`} opacity={1 - morph * 2}><g transform="translate(0 .22)">{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 0.285} 0)`}><ellipse rx={0.25} ry={0.29} fill="#fff"/><circle cy={-0.08} r={0.115} fill="#1b0b3a"/></g>)}<path d="M-.26 .42H.26C.24.78-.24.78-.26.42Z" fill="#1b0b3a"/><g transform="translate(.42 -.6) rotate(24)" fill="#ffdd33" stroke="#ffdd33" strokeWidth={0.06} strokeLinejoin="round"><path d="M0 0L-.3-.17V.17ZM0 0L.3-.17V.17Z"/></g></g></g>}
      {f >= LOGO_AT + 8 && <path d={poly(place(LOGO.wedge[0]))} fill="#fff"/>}
      {(['K', 'a', 'h', 'o1', 'o2', 't'] as const).map((l, i) => {const a = LOGO_AT - 6 + (5 - i) * 3, u = pop(f, a); if (f <= a) return null; const pts = LOGO[l].map((c) => place(c)), xs = pts[0].map((q) => q[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, by = LY + 40 * LS; return <path key={l} d={pts.map((q) => poly(q)).join('')} fillRule="evenodd" fill="#fff" transform={`translate(${cx} ${by + 0 * land}) scale(${lerp(0.5, 1, u)} ${u}) translate(${-cx} ${-by})`}/>;})}
    </Layer>}
    {f > LOGO_AT + 20 && <><div style={mid(960, LY + 572, {color: '#fff', ...type(74, 700, -0.02), opacity: key(f, [[LOGO_AT + 27, 0], [LOGO_AT + 34, 1]]), marginTop: 40 * decay(f - LOGO_AT - 27, 0.2)})}>Comece grátis em kahoot.com</div>
      <Layer>{[3, 10, 7, 17, 4, 23, 24, 11, 21, 6, 13, 18, 1].map((i, j) => {const p = CLASS[i], a = LOGO_AT + 30 + Math.abs(j - 6) * 2.5, u = pop(f, a); return f <= a ? null : <Player key={i} kind={p.kind} body={p.body} extra={p.extra} u={1} x={960 + (j - 6) * 158} y={92 + (j % 2) * 26 + 300 * (1 - u) - (f > a + 14 ? 40 * key(f, [[DURATION - 44, 1], [DURATION - 28, 0]]) * Math.abs(Math.sin((Math.PI * (f + (j % 2) * 7.5)) / 15)) : 0)} r={88} look={[0, f > DURATION - 40 ? 0 : -0.7]} lid={clamp(1 - Math.abs(f - (DURATION - 30 + ((j * 5) % 13))) / 3)} mouth={0.9} wide={0.3}/>;})}</Layer></>}
  </>;
};

const Film = () => {
  const ready = useFonts(FACES), f = useCurrentFrame();
  if (!ready) return null;
  const hx = me.x, hy = me.y - me.r * 1.5; // where the dot lands
  const v = f < HIT + 10
    ? cam(f, [[0, 5.2, me.x - 60, me.y - 88], [OPEN - 3, 4.7, me.x - 36, me.y - 88], [52, 1, 960, Y0 + 540], [96, 1.02, 960, Y0 + 542], [HIT - 3, 1.15, 954, Y0 + 500], [HIT + 10, 1.17, 958, Y0 + 500]], 1920, 1080)
    : cam(f, [[HIT + 10, 3.4, 960, 840], [152, 3.25, 960, 840], [SLAB + 7, 1, 960, 540], [GO + 9, 1, 960, 540], [GO + 37, 2.35, me.x - 10, me.y - 74], [BIA + 9, 2.42, me.x - 6, me.y - 80], [BIA + 40, 1, 960, Y0 + 540], [STACK, 1.015, 960, Y0 + 540], [STACK + 30, 1, 960, Y0 + 540], [RIGHT - 3, 1, 960, Y0 + 540], [RIGHT + 14, 1.09, 860, Y0 + 520], [SUN - 6, 1.1, 860, Y0 + 520], [SUN + 12, 3.2, SUNNY[0], SUNNY[1] - 55]], 1920, 1080);
  const sxy = (x: number, y: number): [number, number] => [960 + (x - v.x) * v.s, 540 + (y - v.y) * v.s];
  const [ix, iy] = sxy(hx, hy), burst = key(f, [[HIT, 0], [HIT + 9, 1]], IO), turn = key(f, [[HIT, 0], [HIT + 7, 1]], OUT), half = 46 * v.s * Math.exp(3.7 * burst), jx = lerp(ix, 960, burst), jy = lerp(iy, 540, burst);
  const [cx, cy] = sxy(SUNNY[0], SUNNY[1] - 55), grow = key(f, [[SUN, SEAT * 0.95 * v.s], [SUN + 10, 1180], [SUN + 13, 1180], [SUN + 30, 380]], IO), settle = key(f, [[SUN + 11, 0], [SUN + 30, 1]], IO), sunx = lerp(lerp(cx, 960, clamp((f - SUN) / 10)), 30, settle), suny = lerp(lerp(cy, 540, clamp((f - SUN) / 10)), 560, settle);
  // the camera runs with the class, from space to the podium
  const pan = key(f, [[RUN + 15, 0], [POD + 10, 1]], IO), up = key(f, [[FLIP - 1, 0], [LOGO_AT + 2, 1]], bez(0.3, 0.45, 0.45, 1)), pz = key(f, [[POD, 1.06], [FLIP - 20, 1.14], [FLIP, 1.14], [LOGO_AT, 1], [DURATION, 1.02]], IO), space = f >= SUN + 10;
  const lights = f < HIT ? key(f, [[0, 0], [110, 0.06]]) : key(f, [[HIT, 0.06], [HIT + 7, 1]], OUT);
  return <AbsoluteFill style={{background: C.purple, overflow: 'hidden'}}>
    {f < SUN + 12 && <><Ground on={lights} px={-(v.x - 960) * 0.12} py={-((v.y - 540) % 1080) * 0.05}/>
      <div style={{position: 'absolute', width: 1920, height: 2160, ...v.css}}>{f >= HIT + 10 && f < GO + 38 && <Board f={f}/>}{(f < HIT + 10 || f > GO + 6) && <Room f={f} zoom={v.s}/>}</div></>}
    {f >= HIT && f < HIT + 10 && <Layer><g transform={`translate(${jx} ${jy}) rotate(${45 * (1 - turn)})`}>{ORDER.map((k, i) => {const l = i % 2 ? 0 : -1, t = i < 2 ? -1 : 0, m = [Math.min(half / 2, 480), Math.min(half / 2, 270)]; return <g key={k}><rect x={l * half} y={t * half} width={half} height={half} fill={TINT[k]}/><g transform={`translate(${(l ? -1 : 1) * m[0]} ${(t ? -1 : 1) * m[1]})`}><Glyph kind={k} s={Math.min(half * 0.24, 190)}/></g></g>;})}</g></Layer>}
    {f > RUN + 12 && <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateX(${1920 * (1 - pan)}px)`}}><Ground px={-20 * pan} py={260 * up}/><div style={{position: 'absolute', width: 1920, height: 1080, ...camCss([pz, 960 - 960 * pz, 540 - pz * lerp(540, -470, up)])}}><Podium f={f}/></div></div>}
    {space && f < POD + 12 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-2760 * pan}px)`}}><Space f={f}/></div>}
    {f >= SUN - 8 && f < POD + 12 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-2760 * pan}px)`}}><Layer><g opacity={key(f, [[SUN - 8, 0], [SUN - 1, 1]])}><Sun x={sunx} y={suny} r={grow} f={f}/></g></Layer></div>}
    {f >= RUN && f < POD + 20 && <Runners f={f}/>}
    <Grain f={f} amount={0.12}/>
  </AbsoluteFill>;
};
export const KAHOOT = {id: 'kahoot', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
export const KAHOOT_A = {...KAHOOT, id: 'kahoot-a'};
