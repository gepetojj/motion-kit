// Reads src/<id>/look.md, the sheet a film fills in before it is animated, and lists what is missing. farm.mjs and render.mjs (master) ask it before a finished render.
// It judges whether the questions were answered, never whether the picture is good: that is for eyes, on the gate image.
import fs from 'node:fs';
import path from 'node:path';

const section = (md, name) => (md.split(/^## /m).find((s) => s.toLowerCase().startsWith(name.toLowerCase())) ?? '');
const rows = (s) => s.split('\n').filter((l) => /^\|/.test(l)).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).filter((r) => r[0]);
export const DISTANCES = ['macro', 'close', 'medium', 'wide', 'whole'];
// a film of interface under a lens (references/interface.md) has other questions than a film of objects: its things may all carry words
export const INTERFACE = ['carrier', 'light', 'lens', 'crop', 'real content', 'crops 1:1', 'beside the bar', 'the end'];
// a drawn film (references/drawn.md): type, interface and light, no 3D
export const DRAWN = ['whose film', 'carrier', 'light', 'layers', 'crop', 'real content', 'type and picture', 'crops 1:1', 'beside the bar', 'the end'];
export const kindOf = (md) => /^Film:\s*(drawn|interface)/im.exec(md)?.[1].toLowerCase() ?? 'stage';
// the looks a drawn film falls into when it starts from a reference and not from the brand
const FAMOUS = /\b(?:like|as|recalls|resembles|como|parece|lembra|tipo)\s+(?:an?\s+|the\s+|o\s+|a\s+)?(notion|linear|clerk|stripe|apple|google|vercel|ai studio)\b/i;
const flat = (kind) => /^(drawn|type)/i.test(kind ?? '');
/** `drawn(route)`: how many stills of that route were rendered by `npm run routes`. Without it only the sheet is judged. */
const judgeRoutes = (md, drawn) => {
  const s = section(md, 'Routes'), r = rows(s), out = [], given = /^Concept given: .{12,}/im.test(s), reason = /^Why 3D:\s*(.*)$/im.exec(s)?.[1] ?? '';
  if (!given) {
    if (r.length < 3) out.push(`Routes: ${r.length} written; compare three concepts that differ in the thing itself, one line each, also when nobody can choose for you`);
    else if (!r.some((x) => /^(chosen|escolhid)/i.test(x[3] ?? ''))) out.push('Routes: none is marked as chosen, with the reason');
    if (r.length && !r.some((x) => flat(x[2]))) out.push('Routes: none without 3D; one of the three is "drawn" (references/drawn.md), and it is a film you would be willing to make');
    if (drawn && r.length) {
      const seen = r.filter((x) => drawn(x[0]) >= 2);
      if (seen.length < 2) out.push('Routes: 2 of the routes are compared as pictures, two stills each: npm run routes <id> -- --stills a:12,60 --stills c:20,70');
      if (r.some((x) => flat(x[2])) && !seen.some((x) => flat(x[2]))) out.push('Routes: the route without 3D has no stills; a sentence always loses to a picture');
    }
  }
  if (kindOf(md) !== 'drawn') {
    if (!reason) out.push('Routes: no "Why 3D:" line. Say what the picture must show that the drawn still could not, not that it looks better');
    else if (reason.length < 40 || !(given || /\b(route|rota) [a-z]\b/i.test(reason))) out.push('Routes: "Why 3D:" does not name the drawn route and what its still could not show. If there is nothing to name, make the drawn film');
  }
  return out;
};
/** The bar images to stand beside, by the sheet's `Ground:`: light, colour (a saturated brand colour), or dark. */
export const barFor = (files, md) => {const g = /^Ground:\s*(light|colou?r)/im.exec(md)?.[1].toLowerCase().replace('color', 'colour') ?? '', named = /^(light|colour)-/, own = files.filter((f) => (g ? f.startsWith(`${g}-`) : !named.test(f))); return own.length ? own : files.filter((f) => !named.test(f));};
export const HERO = ['light', 'layers', 'crop', 'second layer', 'wordless', 'crops 1:1', 'beside the bar', 'the end'];

export const judgeLook = (md, {drawn} = {}) => {
  const out = judgeRoutes(md, drawn), review = section(md, 'Review'), world = rows(section(md, 'World')), shots = rows(section(md, 'Shots')), hero = section(md, 'Hero');
  if (world.length < 4) out.push(`World: ${world.length} thing${world.length === 1 ? '' : 's'}; name at least 4 different things, each with its own matter and its own action`);
  const mute = world.filter((r) => /^no\b/i.test(r[3] ?? ''));
  if (kindOf(md) === 'stage' && mute.length < 3) out.push(`World: ${mute.length} things act without words; at least 3 must`);
  if (world.some((r) => !r[1] || !r[2])) out.push('World: every thing needs what it is made of and what it does');
  const dist = shots.map((r) => (r[1] ?? '').toLowerCase());
  const bad = dist.filter((d) => !DISTANCES.includes(d));
  if (bad.length) out.push(`Shots: distance must be one of ${DISTANCES.join(', ')} (found "${bad[0]}")`);
  const loop = loops(md); if (loop && !/^(Place|Lugar): .{12,}/im.test(md)) out.push('Loop: no "Place:" line: what does it run beside or under, at which sizes, and which part of the picture stays quiet for it?');
  if (new Set(dist).size < (loop ? 1 : 3)) out.push(`Shots: ${new Set(dist).size} distances; use at least 3`);
  if (!loop && !dist.includes('macro')) out.push('Shots: no macro; one shot shows the matter from so close that words are not the subject');
  shots.forEach((r, i) => {const p = shots[i - 1]; if (p && p[1]?.toLowerCase() === r[1]?.toLowerCase() && p[2]?.toLowerCase() === r[2]?.toLowerCase()) out.push(`Shots ${p[0]} and ${r[0]} are seen from the same distance and side`);});
  for (const k of {interface: INTERFACE, drawn: DRAWN, stage: HERO}[kindOf(md)].map((x) => (loop && x === 'the end' ? 'the seam' : x))) {
    const l = hero.split('\n').find((x) => x.toLowerCase().startsWith(`- ${k}:`)), a = l?.slice(k.length + 3).trim() ?? '';
    if (!/^yes\b/i.test(a)) out.push(`Hero: "${k}" is not a yes${a ? ` (${a.slice(0, 60)})` : ''}`);
    else if (a.replace(/^yes[,.:; ]*/i, '').length < 12) out.push(`Hero: "${k}" says yes without saying what is seen`);
    else if (k === 'whose film' && FAMOUS.test(a)) out.push(`Hero: "whose film" is answered with another brand (${FAMOUS.exec(a)[1]}): name what only this brand has, and make it bigger`);
  }
  if (rows(review).length < 3 && !/^No reviewer: .{12,}/im.test(review)) out.push('Review: show a draft to a fresh eye (references/review.md § 6) and list at least 3 findings with what changed, or write "No reviewer: <why>" and tell the user');
  return out;
};

/** The same list as said at the gate: what is still to answer about the stills in one line; the review comes later, on a draft. */
export const atGate = (list) => {const hero = list.filter((x) => x.startsWith('Hero')).map((x) => /"(.+?)"/.exec(x)?.[1]), out = list.filter((x) => !/^(Hero|Review)/.test(x)); if (hero.length) out.push(`Hero, to answer now while looking at this image: ${hero.join(', ')}`); if (list.some((x) => x.startsWith('Review'))) out.push('Later, on a draft: the Review table'); return out;};

// a loop (references/loop.md) runs beside something else and has no first and no last picture
export const loops = (md) => /^Loop:\s*(yes|sim)/im.test(md);
const answers = (md) => new Map(section(md, 'Hero').split('\n').map((l) => /^- (crops 1:1|[^:]+):\s*(.*)$/.exec(l)).filter((m) => m?.[2].trim()).map((m) => [m[1], m[2].trim()]));
/** The Hero answers that already stood in the sheet when the first gate image was made (`before`, the sheet of that moment) and are still the same words: they describe a plan, not the picture. */
export const unread = (md, before) => {const old = answers(before ?? ''), same = [...answers(md)].filter(([k, a]) => old.get(k) === a).map(([k]) => k); return same.length ? [`Hero: written before the gate image existed, and not touched since: ${same.join(', ')}. Open out/<id>/gate.jpg and answer each again with what is in the picture`] : [];};

/** The folder that holds a film: src/<id>, or, for a second version of it (another frame rate, another length) that has only a timing.ts, the film whose timing it reads. */
export const homeOf = (root, id) => {
  const dir = path.join(root, 'src', id), t = path.join(dir, 'timing.ts');
  if (fs.existsSync(path.join(dir, 'film.tsx')) || !fs.existsSync(t)) return dir;
  const m = /from\s+['"]\.\.\/([^/'"]+)\/timing(?:\.ts)?['"]/.exec(fs.readFileSync(t, 'utf8')); return m ? path.join(root, 'src', m[1]) : dir;
};

/** Is the film 3D? Only what `film.tsx` really imports counts: a 3D route tried and left in the folder does not make a drawn film a stage. */
export const uses3d = (dir) => {
  const seen = new Set(), files = (f) => ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((e) => f + e).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  const walk = (f) => {const p = files(f); if (!p || seen.has(p) || !/\.tsx?$/.test(p)) return false; seen.add(p); const code = fs.readFileSync(p, 'utf8'); return /kit\/lens/.test(code) || [...code.matchAll(/(?:from|import)\s*\(?\s*['"](\.\/[^'"]+|\.\.\/(?!kit\/)[^'"]+)['"]/g)].some((m) => walk(path.resolve(path.dirname(p), m[1])));};
  return !fs.existsSync(path.join(dir, 'film.tsx')) || walk(path.join(dir, 'film.tsx'));
};

/** Counts the stills `npm run routes` left for a route. */
export const stillsOf = (root, id) => (r) => {const dir = path.join(root, 'out', id, 'routes'), k = String(r).trim().toLowerCase(); return k && fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith(`${k}-`) && f.endsWith('.png')).length : 0;};
export const readLook = (root, id) => {
  const home = homeOf(root, id); id = path.basename(home); // a 60 fps version answers with the sheet of its film
  const file = path.join(home, 'look.md'), sheet = path.join(root, 'out', id, 'gate.jpg'), out = [];
  if (!fs.existsSync(file)) return [`no src/${id}/look.md: copy the sheet of its kind (src/starter2d/look.md drawn, src/starterui/look.md interface under a lens, src/starter3d/look.md objects) and fill it in`];
  if (!fs.existsSync(sheet)) out.push(`no out/${id}/gate.jpg: npm run gate ${id} -- --frames <three frames>`);
  const md = fs.readFileSync(file, 'utf8'), first = path.join(root, 'out', id, 'look-at-first-gate.md');
  return [...out, ...judgeLook(md, {drawn: stillsOf(root, id)}), ...unread(md, fs.existsSync(first) ? fs.readFileSync(first, 'utf8') : null)];
};
