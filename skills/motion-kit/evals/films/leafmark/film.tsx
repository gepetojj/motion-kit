// "One line" (Leafmark, a fictional app). A reader's coral line is the film: it goes under a sentence, is photographed, waits on a shelf, answers a half-remembered word,
// is back in its place on the page, and runs out of the page to be the shelf the name stands on. One large drawing, one camera. references/drawn.md
// Motion: arrivals `decay` 0.113 (lib ai-studio-voice: word rise); camera moves IO over 24-48 frames (lib ai-studio-voice: camera pushes). The rest is marked `invented`.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CSSProperties} from 'react';
import {bez, clamp, decay, IO, key, lerp, OUT} from '../kit/core';
import {cam, focusBlur} from '../kit/drawn';
import {measure, useFonts} from '../kit/fonts';
import {big, Book, BOOK, box, C, Cover, Cup, HERO_TITLE, HeroSpine, Leaf, Line, Pencil, Plant, row, ruled, SERIF, text, wave} from './art';
import {ASK, CLOSE, DIVE, DONE, DRAW, DURATION, FPS, HITS, LATER, LIST, NAME, PAGE, PHONE, PULL, RUN, SEEK, SHELF, SNAP, TAG, TAP, TYPE} from './timing';

const W = 1920, H = 1080, IN = bez(0.5, 0, 0.9, 0.5), svg: CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible'};
const HERO = 'The sea keeps every letter we never sent.', TWO = 'A name is a place you can go back to.', THREE = 'Every boat turned, as if a door opened.', SOURCE = `${HERO_TITLE} · page 213`;
// the page: 900 x 1240, a column 700 wide, lines every 56. [text, kind]: j justified, e the end of a paragraph, i its beginning
const RIGHT: [string, string][] = [['the harbour light turned and nobody came', 'j'], ['out to meet her. She had walked from the', 'j'], ['last bus with the tin under her arm, and it', 'j'], ['had grown heavier with every gate.', 'e'], ['Her uncle was mending a net by the door.', 'i'], ['He did not ask what she carried. He looked', 'j'], ['at it the way you look at weather, and then', 'j'], ['he moved along to make a place for her.', 'e'],
  [HERO, 'm'], ['She opened the tin. The paper was soft', 'i'], ['at the folds, and the ink had run a little,', 'j'], ['as if it had already been under.', 'e'], [TWO, 'm'], ['The tide turned while they sat. Neither', 'i'], ['said so. Down on the moorings something', 'j'], ['pulled, gently, at all of the ropes at once.', 'e'], [THREE, 'm'], ['In the morning the tin was on the step,', 'i'], ['dry, with a little sand in the lid.', 'e']];
const LEFT = ['It was the smaller of the two tins. The larger one had held biscuits, then buttons, then nothing, and it had stayed behind on the dresser with its lid on crooked.', 'She had not told anyone she was going. She had said the word shop, and then the word later, and both of them were true if you were patient about it.', 'The road to the harbour ran downhill for so long that it began to feel like an opinion. There were gates on it. At each one she put the tin down, opened the gate, picked the tin up, closed the gate, and was a little more tired and a little more certain.', 'Somebody had painted the last house yellow since the summer. A dog looked at her from its window as if it had been asked to remember her.', 'By then the lamps were on along the wall, and'];
const TOP0 = -500, LH = 56, lineY = (i: number) => TOP0 + LH * i, UL = lineY(8) + 51, HERO_PTS: [number, number][] = [[94, UL], [240, UL + 4], [430, UL - 1], [620, UL + 3], [796, UL - 2]];

/** A printed line set to its measure by its word spaces, as a compositor does. */
const Printed = ({t, w, x, y, justify = true, read, filter, hit, glow = 1, on = 1}: {t: string; w: number; x: number; y: number; justify?: boolean; read?: boolean; filter?: CSSProperties['filter']; hit?: string; glow?: number; on?: number}) => {
  const st = text(34), free = w - measure(t, st), gap = justify ? Math.max(-3.2, free / (t.split(' ').length - 1)) : 0, k = hit ? t.indexOf(hit) : -1, before = k < 0 ? '' : t.slice(0, k);
  return <>{k >= 0 && <div style={box(x + measure(before, {...st, whiteSpace: 'pre'}) + gap * (before.split(' ').length - 1) - 7, y + 7, measure(hit!, st) + 14, 43, {background: C.sky, borderRadius: 7, opacity: glow})}/>}
    <div data-decor={read ? undefined : true} style={{...st, lineHeight: `${LH}px`, color: C.ink, position: 'absolute', left: x, top: y, wordSpacing: gap, filter, opacity: on}}>{t}</div></>;};
/** The other two marks go quiet by colour: a group opacity over them made the renderer paint one of them in the wrong place. */
const pale = (q: number) => q <= 0 ? C.line : `#${[1, 3, 5].map((i) => Math.round(lerp(parseInt(C.line.slice(i, i + 2), 16), parseInt(C.paper.slice(i, i + 2), 16), 0.72 * q)).toString(16).padStart(2, '0')).join('')}`;
/** An open book, its fold at x = 0. `near`: how close the camera is (only the line that is read is sharp). */
const Spread = ({u1, near, s, left = 1, open = 1, quiet = 0, found = 0, u2 = 1, u3 = 1}: {u1: number; near: number; s: number; left?: number; open?: number; quiet?: number; found?: number; u2?: number; u3?: number}) => <>
  <div style={box(-914, -606, 1828, 1240, {...ruled(C.ink, 11, 2.6), opacity: 0.55 * open, transform: 'translate(26px, 30px)', borderRadius: 14})}/>
  {left > 0 && <div style={box(-900, -620, 900, 1240, {background: C.paper, borderRadius: '14px 0 0 14px', transform: `scaleX(${left})`, transformOrigin: '100% 0', overflow: 'hidden'})}>
    <div style={box(812, 0, 88, 1240, {...ruled(C.ink, 9, 1.6), opacity: 0.4, maskImage: 'linear-gradient(90deg, transparent, #000)'})}/>
    <div data-decor style={{...text(24, 600, 0.02), color: C.soft, position: 'absolute', left: 100, top: 46}}>212</div>
    <div data-decor style={{...text(34), color: C.ink, position: 'absolute', left: 100, top: 120, width: 700, height: LH * 19, overflow: 'hidden', lineHeight: `${LH}px`, whiteSpace: 'normal', textAlign: 'justify', opacity: 1 - 0.62 * quiet}}>{LEFT.map((p, i) => <div key={i} style={{textIndent: i ? 46 : 0}}>{p}</div>)}</div></div>}
  <div style={box(0, -620, 900, 1240, {background: C.paper, borderRadius: '0 14px 14px 0'})}/>
  <div style={box(0, -620, 96, 1240, {...ruled(C.ink, 9, 1.8), opacity: 0.5, maskImage: 'linear-gradient(270deg, transparent, #000)'})}/>
  {[0, 1, 2].map((i) => <div key={i} style={box(900 + i * 6, -612 + i * 4, 3, 1224 - i * 8, {background: C.ink, opacity: 0.35})}/>)}
  {found > 0 && <div style={box(88, -582, 724, 46, {background: C.sky, borderRadius: 7, transformOrigin: '0 0', transform: `scaleX(${found})`})}/>}
  <div data-decor style={{...text(29, 600, 0.01), color: found > 0.5 ? C.ink : C.soft, position: 'absolute', left: 100, top: -578, width: 700, display: 'flex', justifyContent: 'space-between'}}><span>{HERO_TITLE}</span><span>213</span></div>
  <Line pts={HERO_PTS} u={u1}/>
  {near < 0.9 && <><Line pts={[[96, lineY(12) + 50], [400, lineY(12) + 47], [800, lineY(12) + 51]]} u={u2} seed={8} c={pale(quiet)}/><Line pts={wave(96, 800, lineY(16) + 51, 4.5, 74)} u={u3} w={7} seed={5} c={pale(quiet)}/></>}
  {RIGHT.map(([t, k], i) => <Printed key={i} t={t} read={i === 8} x={100 + (k === 'i' ? 46 : 0)} y={lineY(i)} w={k === 'i' ? 654 : 700} justify={k !== 'e'} on={i === 8 ? 1 : 1 - 0.62 * quiet} filter={focusBlur(Math.abs(i - 8) * LH, 60, 330, 11 * near, s)}/>)}
</>;

/** A marked line cut out of its page: 720 x 80. The words sit exactly as they were printed. */
const Strip = ({x, y, t, up = 0, rot = 0, mark = 0, on = 1, read, hit, glow}: {x: number; y: number; t: string; up?: number; rot?: number; mark?: number; on?: number; read?: boolean; hit?: string; glow?: number}) => <div style={box(x, y, 720, 80, {transform: `rotate(${rot}deg) scale(${1 + 0.05 * up})`, opacity: on})}>
  <div style={box(5 + 12 * up, 7 + 30 * up, 720, 80, {...ruled(C.ink, 8, 2.2), opacity: 0.55, borderRadius: 5})}/><div style={box(0, 0, 720, 80, {background: C.paper, borderRadius: 5})}/>
  <Line pts={mark === 2 ? wave(6, 710, 63, 4.5, 74) : mark ? [[6, 62], [310, 59], [710, 63]] : HERO_PTS.map(([a, b]) => [a - 90, b - UL + 62])} u={1} w={mark === 2 ? 7 : 10} seed={mark === 2 ? 5 : mark ? 8 : 3}/>
  <Printed t={t} read={read} x={10} y={12} w={700} hit={hit} glow={glow}/></div>;
const Source = ({x, y, on, children, read}: {x: number; y: number; on: number; children: string; read?: boolean}) => <div data-decor={read ? undefined : true} style={{...text(29, 560), color: C.soft, position: 'absolute', left: x, top: y, opacity: on}}>{children}</div>;

const FOUND: [string, string][] = [[HERO, SOURCE], ['She spoke of the sea as of a difficult aunt.', 'Ninety Harbours · page 31'], ['Nobody owns a window that faces the sea.', 'Moth Weather · page 88']];
const OTHERS: [string, string][] = [['It rained so long that the maps went soft.', 'Half a Map of Rain · page 12'], ['Hunger is a clock with only one hand on it.', 'Quiet as Bread · page 140'], ['My brother laughed the way a gate swings.', 'The Borrowed Field · page 67']];
const ROWY = (i: number) => 300 + i * 220;
/** The phone, screen 760 x 1500 at (0, 0). Before the photograph its screen is a window onto the page below. */
const Phone = ({f}: {f: number}) => {
  const taken = f >= SNAP, seek = f >= LATER, swap = key(f, [[LATER, 0], [LATER + 18, 1]], IO), flash = key(f, [[SNAP - 1, 0], [SNAP, 0.9], [SNAP + 6, 0]]), shut = key(f, [[SNAP + 3, 0], [SNAP + 15, 1]], IN), photo = key(f, [[SNAP + 6, 1], [SNAP + 20, 0]]), press = key(f, [[SNAP - 8, 0], [SNAP - 2, 1], [SNAP + 4, 0]], IO);
  const away = key(f, [[TAP + 3, 0], [TAP + 20, 1]], IN), typed = f < TYPE ? '' : 'sea'.slice(0, 1 + Math.floor((f - TYPE) / 6));
  return <>
    <div style={box(786, 40, 44, 1520, {...ruled(C.ink, 11, 2.6), opacity: 0.6, borderRadius: '0 60px 60px 0'})}/><div style={box(40, 1524, 760, 36, {...ruled(C.ink, 11, 2.6), opacity: 0.6, borderRadius: '0 0 40px 40px'})}/>
    <div style={box(-22, -22, 804, 1544, {borderRadius: 92, boxShadow: `0 0 0 0 ${C.ink}`, border: `22px solid ${C.ink}`})}/>
    <div style={box(782, 260, 10, 170, {background: C.ink, borderRadius: 6})}/>
    <div style={box(0, 0, 760, 1500, {borderRadius: 70, overflow: seek && f >= HITS - 6 ? 'visible' : 'hidden', background: taken ? C.deep : undefined})}>
      {taken && f < SNAP + 22 && <div style={box(0, 0, 760, 1500, {background: C.paper, opacity: photo})}>{RIGHT.map(([t, k], i) => k === 'm' ? null : <Printed key={i} t={t} x={30 + (k === 'i' ? 46 : 0)} y={lineY(i) + 700} w={k === 'i' ? 654 : 700} justify={k !== 'e'}/>)}</div>}
      {!taken && f > SNAP - 20 && [HERO, TWO, THREE].map((t, i) => {const y = lineY([8, 12, 16][i]) + 700; return <div key={t} style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1500, clipPath: `inset(0 ${742 - 724 * key(f, [[SNAP - 19 + i * 3, 0], [SNAP - 8 + i * 3, 1]], IO)}px 0 0)`}}>
        <div style={box(18, y - 6, 724, 72, {background: C.sky, borderRadius: 7})}/><Line pts={i === 2 ? wave(26, 730, y + 51, 4.5, 74) : i ? [[26, y + 50], [330, y + 47], [730, y + 51]] : HERO_PTS.map(([a, b]) => [a - 70, b + 700])} u={1} w={i === 2 ? 7 : 10} seed={[3, 8, 5][i]}/><Printed t={t} x={30} y={y} w={700}/></div>;})}
      {f < SNAP + 16 && <><div style={box(0, -175 * shut, 760, 170, {background: C.ink})}><div style={{...text(42, 560), color: C.paper, position: 'absolute', left: 0, width: 760, textAlign: 'center', top: 68}}>Photograph the page</div></div>
        <div style={box(0, 1290 + 220 * shut, 760, 220, {background: C.ink})}><div style={box(300, 22, 160, 160, {borderRadius: 90, border: `9px solid ${C.paper}`})}/><div style={box(322, 44, 116, 116, {borderRadius: 70, background: C.line, transform: `scale(${1 - 0.2 * press})`})}/></div>
        <svg style={{...svg, opacity: 1 - shut}} fill="none" stroke={C.paper} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"><g>{(() => {const g = 26 * decay(f - PHONE - 18, 0.12), a = 13 - g, b = 747 + g, t = 188 - g, z = 1272 + g; return <path stroke={C.line} d={`M${a} ${t + 80}V${t}H${a + 80}M${b - 80} ${t}H${b}V${t + 80}M${b} ${z - 80}V${z}H${b - 80}M${a + 80} ${z}H${a}V${z - 80}`}/>;})()}</g></svg></>}
      {taken && swap < 1 && <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-1500 * swap}px)`}}>
        <div data-line="3 lines found" style={{...big(92), color: C.ink, position: 'absolute', left: 24, top: 138, clipPath: 'inset(-10% 0 -14% 0)'}}><div style={{transform: `translateY(${130 * decay(f - LIST + 2, 0.16)}px)`, opacity: f < LIST - 2 ? 0 : 1}}>3 lines found</div></div>
        {[HERO, TWO, THREE].map((t, i) => {const a = SNAP + 5 + i * 5, u = key(f, [[a, 0], [a + 26, 1]], IO), up = key(f, [[a - 3, 0], [a + 6, 1], [a + 18, 0.9], [a + 27, 0.06]], IO), y0 = lineY([8, 12, 16][i]) - 12 + 700; // page to screen: the phone's screen starts at (70, -700)
          return <div key={i}><Strip x={20} y={lerp(y0, ROWY(i), u) - 30 * Math.sin(Math.PI * u)} t={t} up={up} rot={(i % 2 ? 1.6 : -1.8) * Math.sin(Math.PI * u)} mark={i} read={!i}/><Source x={32} y={ROWY(i) + 104} on={key(f, [[a + 22, 0], [a + 30, 1]])} read={!i}>{SOURCE}</Source></div>;})}</div>}
      {seek && <div style={{transform: `translateY(${1500 * (1 - swap) - 700 * away}px)`}}><div style={box(20, 96, 720, 140, {background: C.paper, borderRadius: 26})}/>
        <div data-decor style={{...text(27, 600), color: C.soft, position: 'absolute', left: 30, top: 252, opacity: key(f, [[HITS + 14, 0], [HITS + 22, 1]])}}>3 lines in 3 books</div>
        <svg style={svg} fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round"><circle cx="84" cy="160" r="24"/><path d="M102 178 L122 198"/></svg>
        {typed ? <div data-id="query" style={{...big(86), color: C.ink, position: 'absolute', left: 152, top: 118}}>{typed}</div> : <div data-decor style={{...text(44, 440), color: C.soft, position: 'absolute', left: 156, top: 142}}>Search your lines</div>}
        {f >= DIVE + 18 && f < TAP && (f < TYPE + 17 || f % 15 < 8) && <div style={box(152 + (typed ? [0, 43, 91, 141][typed.length] : -8), 122, 6, 88, {background: C.line})}/>}
        <Line pts={[[150, 215], [230, 218], [306, 213]]} u={key(f, [[TYPE + 14, 0], [HITS + 5, 1]], OUT)} w={11}/></div>}
      {seek && f < HITS + 16 && OTHERS.map(([t, s], i) => {const u = key(f, [[TYPE + 8 + i * 3, 0], [TYPE + 22 + i * 3, 1]], IN); return <div key={i} style={{transform: `translate(${-1500 * u}px, ${120 * u + 1500 * (1 - swap)}px) rotate(${-10 * u}deg)`}}><Strip x={20} y={ROWY(i)} t={t} mark={1 + (i % 2)} up={0.06 + 0.7 * u}/><Source x={32} y={ROWY(i) + 104} on={1}>{s}</Source></div>;})}
      {seek && f >= HITS && FOUND.map(([t, s], i) => {const a = HITS + i * 6, u = 1 - decay(f - a, 0.21), up = key(f, [[a, 1], [a + 22, 0.06]], IO), tap = i ? 0 : key(f, [[TAP - 5, 0], [TAP, 1], [TAP + 8, 0]], IO), go = i ? away : 0; // invented: each comes from its own side of the shelf
        return <div key={i} style={{transform: `translate(${(1 - u) * 1450 + (i === 1 ? 1500 : -1500) * go}px, ${(1 - u) * [260, 330, 400][i]}px) rotate(${(1 - u) * [11, 9, 12][i]}deg)`}}><Strip x={20} y={ROWY(i)} t={t} mark={i} hit="sea" glow={1 - key(f, [[PAGE - 14, 0], [PAGE - 5, 1]])} up={Math.max(up, i ? 0 : key(f, [[TAP, 0], [TAP + 10, 0.8], [PAGE - 7, 0]], IO)) - 0.05 * tap} read={!i}/>
          <Source x={32} y={ROWY(i) + 104 + (i ? 0 : 42 * key(f, [[TAP, 0], [TAP + 10, 1]], IO))} on={key(f, [[a + 12, 0], [a + 20, 1]]) - (i ? 0 : key(f, [[TAP + 16, 0], [TAP + 24, 1]]))} read={!i}>{s}</Source></div>;})}
      {seek && f > TAP - 12 && f < TAP + 12 && <div style={box(560, ROWY(0) + 10, 92, 92, {borderRadius: 60, border: `9px solid ${C.ink}`, opacity: 0.9 * key(f, [[TAP - 12, 0], [TAP - 6, 1], [TAP + 3, 1], [TAP + 11, 0]]), transform: `scale(${1.5 - 0.6 * key(f, [[TAP - 12, 0], [TAP, 1]], IO) + 0.7 * key(f, [[TAP + 2, 0], [TAP + 11, 1]], OUT)})`})}/>}
      <div style={box(0, 0, 760, 1500, {background: '#fff', opacity: flash})}/>
    </div></>;};

// the shelf, in the px of the page: it is a book of 1240 on a shelf of 1400
const BOARD = 1500, FLOOR1 = 3010, FLOOR2 = 4520, GAP: [number, number] = [-108, 108], STAND = {x: 2520, s: 0.68, y: BOARD - 1522 * 0.68}, ROW1 = row(3, -5200, 5200, GAP), ROW2 = row(8, -5200, 5200);
const Case = ({tab}: {tab: number}) => <>
  <div style={box(-5400, BOARD, 10800, 5000, {background: C.deep})}/>
  {[BOARD + 90, FLOOR1 + 90].map((y) => <div key={y} style={box(-5400, y, 10800, 330, {...ruled(C.ink, 34, 8), opacity: 0.55, maskImage: 'linear-gradient(#000, transparent)'})}/>)}
  {[ROW1, ROW2].map((r, k) => <div key={k} style={box(0, k ? FLOOR2 : FLOOR1)}>{r.map((b, i) => <Book key={i} b={b} tab={tab}/>)}</div>)}</>;
const Boards = () => <>{[BOARD, FLOOR1, FLOOR2].map((y) => <div key={y} style={box(-5400, y, 10800, 90, {background: C.paper})}><div style={box(0, 58, 10800, 32, {...ruled(C.ink, 36, 13, 90), opacity: 0.8})}/></div>)}</>;

const ASKED = ['What was that line', 'about the sea?'], X0 = -3250, ASIZE = 560;
// the page comes back where its line lies on the phone: page px to world px
const K = STAND.s, BACK = {x: STAND.x + K * (20 - 90), y: STAND.y + K * (ROWY(0) + 12 - lineY(8))}, on2 = (z: number, x: number, y: number): [number, number, number] => [z / K, BACK.x + K * x, BACK.y + K * y];
const END: [number, number, number] = [0.66, 1455, UL + 30];

const Film = () => {
  const ready = useFonts([SERIF, BOOK]), f = useCurrentFrame();
  if (!ready) return null;
  const phoneW = STAND.x + 380 * K;
  const v = cam(f, [[0, 5.2, 240, UL - 34], [DRAW + 6, 4.6, 290, UL - 30], [DONE - 8, 2.62, 452, UL - 14], [PULL, 2.5, 456, UL - 8], [PHONE + 24, 0.67, 40, 40], [SNAP + 2, 0.7, 60, 40], [LIST + 20, 1.28, 445, -212], [CLOSE - 10, 1.28, 445, -212], [SHELF + 16, 0.247, 0, 1900], [DIVE, 0.256, 30, 1870], [TYPE - 5, 1.86, phoneW + 50, STAND.y + 474 * K], [TAP - 4, 1.86, phoneW + 50, STAND.y + 474 * K],
    [PAGE - 5, ...on2(1.9, 455, UL - 20)], [PAGE + 20, ...on2(1.27, 450, -232)], [RUN - 4, ...on2(1.29, 450, -230)], [NAME + 26, ...on2(...END)], [DURATION, ...on2(0.672, 1458, UL + 28)]], W, H);
  const near = key(f, [[0, 1], [PULL, 0.75], [PULL + 20, 0]], IO), u1 = key(f, [[DRAW, 0], [DONE, 1]], bez(0.35, 0.1, 0.6, 0.95));
  const tip = {x: lerp(94, 796, u1), y: UL + 2 * Math.sin(u1 * 6)}, gone = key(f, [[DONE, 0], [DONE + 16, 1]], IN);
  // the book closes, turns its back and goes to its place. invented: the times
  const L = key(f, [[CLOSE - 8, 1], [CLOSE + 2, 0]], IN), cov = key(f, [[CLOSE + 2, 0], [CLOSE + 11, 1]], OUT), turn = key(f, [[CLOSE + 14, 0], [CLOSE + 30, 1]], IO), sink = key(f, [[CLOSE + 8, 0], [SHELF + 6, 1]], IO), bx = lerp(0, -105, sink) + 330 * Math.sin(Math.PI * sink) * (1 - turn), by = lerp(-620, FLOOR1 - 1240, sink);
  const front = key(f, [[CLOSE + 8, 0], [CLOSE + 16, 1], [SHELF + 5, 1], [SHELF + 14, 0]], IO);
  const st = key(f, [[CLOSE - 12, 0], [SHELF + 2, 1]], IO), arrive = decay(f - PHONE, 0.17), ph = {x: lerp(70, STAND.x, st) + 1500 * arrive, y: lerp(-700, STAND.y, st) + 700 * arrive - 500 * Math.sin(Math.PI * st), s: lerp(1, STAND.s, st), r: 9 * arrive + 5 * Math.sin(Math.PI * st)};
  const again = f >= PAGE - 6, unroll = key(f, [[PAGE - 4, 0], [PAGE + 20, 1]], IO), world = f < PAGE + 22, off = key(f, [[CLOSE - 10, 0], [CLOSE + 20, 1]], IN);
  const size = (1560 / measure('Leafmark', big(1000))) * 1000, seaX = X0 + measure('about the ', {...big(ASIZE), whiteSpace: 'pre'}), endX = X0 + measure('about the sea', big(ASIZE)), seaY = BOARD - 175 + 62;
  const name = 'Leafmark', NX = 1010, runU = key(f, [[RUN, 0], [NAME + 24, 1]], bez(0.35, 0, 0.35, 1)), headX = lerp(640, 2790, runU);
  return <AbsoluteFill style={{background: C.ground, overflow: 'hidden'}}>
    <div style={{position: 'absolute', width: 1, height: 1, ...v.css}}>
      {world && <>
        {/* the table: seen from above, it leaves as the camera does */}
        {f > PULL - 4 && off < 1 && <>
          <svg style={{...svg, transform: `scale(${1 + 5 * off})`, transformOrigin: '0 0'}}><Leaf x={1650} y={1000} s={5.4} rot={-28} c={C.deep} vein={C.ground} o={1}/><Leaf x={1500} y={1050} s={4.2} rot={-74} c={C.deep} vein={C.ground} o={1}/><Leaf x={-1500} y={-1000} s={5} rot={158} c={C.deep} vein={C.ground} o={1}/></svg>
          <div style={{position: 'absolute', left: -1190 - 7000 * off, top: 480}}><div style={box(-300, -300, 660, 660, {borderRadius: 400, ...ruled(C.ink, 11, 2.6), opacity: 0.5})}/><Cup/></div></>}
        {f > CLOSE - 8 && <><svg style={svg}><Leaf x={2330} y={1700} s={6.4} rot={-14} c={C.deep} vein={C.ground} o={1}/></svg><Case tab={1}/><div style={box(-5400, BOARD + 90, 10800, 5000, {background: C.deep, opacity: 0.55 * key(f, [[ASK - 6, 0], [ASK + 14, 1]], IO)})}/>
          <div style={{position: 'absolute', left: 3270 + 220 + 3200 * key(f, [[TAP + 4, 0], [PAGE + 12, 1]], IO), top: BOARD + 6, transform: 'scale(1.25)'}}><Plant g={key(f, [[SHELF - 10, 0.12], [SEEK + 14, 1]], bez(0.3, 0, 0.3, 1))} sway={Math.sin(f / 24)}/></div></>}
        {f > CLOSE - 8 && <Boards/>}
        {f < SHELF + 200 && <>
          {f < CLOSE + 11 && <Spread u1={u1} u2={key(f, [[PULL, 0], [PULL + 16, 1]], OUT)} u3={key(f, [[PULL + 9, 0], [PULL + 27, 1]], OUT)} near={near} s={v.s} left={L} open={1 - key(f, [[CLOSE - 8, 0], [CLOSE, 1]])}/>}
          {f >= CLOSE + 2 && <div style={{position: 'absolute', left: bx, top: by, transformOrigin: '106px 1240px', transform: `scale(${1 + 0.16 * front})`}}>
            {turn < 1 && <div style={{position: 'absolute', left: turn * 212, top: 0, transformOrigin: '0 0', transform: `scaleX(${(cov * (1 - turn)).toFixed(4)})`}}><Cover/></div>}
            {turn > 0 && <div style={box(0, 0, 212, 1240, {transformOrigin: '0 0', transform: `scaleX(${turn})`})}><div style={box(70, -62 * turn, 26, 80, {background: C.line})}/><div style={box(120, -76 * turn, 26, 90, {background: C.line})}/><HeroSpine w={212}/></div>}</div>}</>}
        {/* the question stands on the shelf */}
        {f >= LATER && f < TYPE && <><div style={{...big(270), color: C.cobalt, position: 'absolute', left: X0 + 20, top: BOARD - 1590, clipPath: 'inset(-5% -5% -12% -5%)'}}><div style={{transform: `translateY(${320 * decay(f - LATER, 0.15)}px)`}}>Months later</div></div>
          {f >= ASK - 2 && ASKED.map((l, j) => <div key={l} data-line={ASKED.join(' ')} style={{...big(ASIZE), color: C.ink, position: 'absolute', left: X0, top: BOARD - 175 - (1 - j) * 600 - ASIZE * 0.84, whiteSpace: 'pre', clipPath: 'inset(-10% -5% -8% -5%)'}}>{l.split(/(?<= )/).map((w, i) => <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${ASIZE * 1.25 * decay(f - ASK - (i + j * 4) * 3.5, 0.18)}px)`}}>{w}</span>)}</div>)}
          <Line pts={[[seaX - 20, seaY], [seaX + 300, seaY + 12], [seaX + 640, seaY - 6], [endX + 30, seaY + 8]]} u={key(f, [[SEEK, 0], [SEEK + 26, 1]], IO)} w={54} dry={0.3}/></>}
      </>}
      {f >= PHONE && f < PAGE + 22 && <div style={{position: 'absolute', left: ph.x, top: ph.y, transformOrigin: '0 0', transform: `scale(${ph.s}) rotate(${ph.r}deg)`}}><Phone f={f}/></div>}
      {f < DONE + 18 && <div style={{position: 'absolute', left: tip.x + 420 * gone, top: tip.y - 330 * gone + 6}}><Pencil/></div>}
      {again && <div style={{position: 'absolute', left: BACK.x, top: BACK.y, transformOrigin: '0 0', transform: `scale(${K})`}}>
        {!world && <>
          <svg style={svg}><Leaf x={3150} y={UL - 330} s={4.6} rot={-128} c={C.deep} vein={C.ground} o={1}/><Leaf x={2350} y={UL - 1050} s={4.4} rot={-152} c={C.deep} vein={C.ground} o={1}/></svg>
          <div style={{position: 'absolute', left: 0, top: UL + 1800 - 60 * (1 - decay(f - RUN, 0.05)), transform: 'scale(1.05)'}}>{ROW1.filter((b) => b.x > 850 && b.x < 3200).map((b, i) => <Book key={i} b={{...b, tabs: b.tabs.slice(0, 1)}} tab={1.4 * (1 - decay(f - TAG - 14 - ((i * 5) % 9) * 3.2, 0.24))}/>)}</div></>}
        <div style={{clipPath: unroll < 1 ? `polygon(${lerp(80, -1100, unroll)}px ${lerp(lineY(8) - 12, -700, unroll)}px, ${lerp(800, 1100, unroll)}px ${lerp(lineY(8) - 12, -700, unroll)}px, ${lerp(800, 1100, unroll)}px ${lerp(lineY(8) + 68, 700, unroll)}px, ${lerp(80, -1100, unroll)}px ${lerp(lineY(8) + 68, 700, unroll)}px)` : undefined, position: 'absolute', width: 1, height: 1}}><Spread u1={f < RUN ? 1 : 0} near={0} found={key(f, [[PAGE + 12, 0], [PAGE + 26, 1]], IO)} s={v.s * K} quiet={key(f, [[PAGE + 8, 0], [PAGE + 26, 0.8], [NAME, 0.8], [TAG, 1]], IO)}/></div>
        {f >= RUN && <>
          <Line pts={[...HERO_PTS, [1000, UL + 6], [1500, UL - 3], [2100, UL + 5], [2500, UL - 2], [2690, UL + 2]]} u={lerp(0.27, 1, runU)} w={12} dry={0.25}/>
          <svg style={svg}><Leaf x={2684} y={UL + 2} s={0.98 * (1 - decay(f - NAME - 20, 0.13))} rot={42 + 3 * Math.sin(f / 13)}/><Leaf x={2680} y={UL + 2} s={0.68 * (1 - decay(f - NAME - 26, 0.13))} rot={-18 + 3 * Math.sin(f / 13 + 1)}/></svg>
          <div data-line={name} style={{...big(size), color: C.ink, position: 'absolute', left: NX, top: UL - 6 - size * 0.872, whiteSpace: 'pre', clipPath: 'inset(-20% -5% 12.6% -5%)'}}>{name.split('').map((c, i) => {const at = NAME - 1 + i * 2.4; return <span key={i} style={{display: 'inline-block', transform: `translateY(${f < at ? size * 1.1 : size * 1.1 * decay(f - at, 0.17)}px)`}}>{c}</span>;})}</div>
          {f >= TAG && <div style={{...big(142, -0.01), color: C.ink, position: 'absolute', left: NX + 14, top: UL + 70, clipPath: 'inset(0 -5% -20% -5%)'}}><div style={{transform: `translateY(${-260 * decay(f - TAG, 0.15)}px)`}}>Find the line again.</div></div>}
        </>}
      </div>}
    </div>
  </AbsoluteFill>;
};
export const LEAFMARK = {id: 'leafmark', component: Film, durationInFrames: DURATION, fps: FPS, width: W, height: H};
export const LEAFMARK_A = {...LEAFMARK, id: 'leafmark-a'};
