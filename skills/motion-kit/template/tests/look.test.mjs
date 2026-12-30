import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {atGate, barFor, homeOf, judgeLook, kindOf, unread, uses3d} from '../scripts/look.mjs';
const good = `## World
| Thing | Made of | What it does | Carries words |
|-|-|-|-|
| panel | enamel | is raked by the light | no |
| plug | bakelite | lands | no |
| cord | braid | whips | no |
| window | milk glass | lights | yes |
## Shots
| Shot | Distance | Camera | What moves |
|-|-|-|-|
| 1 | medium | front, low | lamp |
| 2 | macro | side | plug |
| 3 | close | front | window |
| 4 | whole | above | cords |
## Hero
- light: yes, a street lamp from the left rakes the panel
- layers: yes, the plug in front, the holes behind out of focus
- crop: yes, the window is cut by the top edge
- second layer: yes, engraved numbers
- wordless: yes, a plug and a burst of sparks on enamel
- crops 1:1: yes, braid, brass edge, grain
- beside the bar: yes, as much detail as spark 142; ours is darker
- the end: yes, small as a stamp it is still a plug in a lit window
## Routes
| Route | Concept | Kind of film | Chosen, or why not |
|-|-|-|-|
| a | the figure walks through the screens | interface | chosen: it only works for this product |
| b | a calculator that empties itself | stage | shows the past, not the product |
| c | the sentence builds the sum | drawn | nothing to see |
Why 3D: in the still of route c the approval is only a colour change; here the tile turns over and lets the light through
## Review
| Frame | What the fresh eye found | What changed |
|-|-|-|
| 40 | the title competes with the figure | title dimmed |
| 120 | the cut goes blank | carrier starts earlier |
| 300 | same angle twice | camera to the right |
`;
const has = (t, re) => assert.ok(judgeLook(t).some((x) => re.test(x)), `${re} not in ${JSON.stringify(judgeLook(t))}`);
test('a finished look sheet passes', () => assert.deepEqual(judgeLook(good), []));
test('one kind of object is not a world', () => has(good.replace(/\| (plug|cord) .*\n/g, ''), /World: 2/));
test('slabs that all carry words fail', () => has(good.replace(/\| no \|/g, '| yes |'), /without words/));
test('one distance fails', () => has(good.replace(/macro|close|whole/g, 'medium'), /distances/));
test('two neighbours seen the same way fail', () => has(good.replace('| 3 | close | front |', '| 3 | macro | side |'), /shots 2 and 3/i));
test('a "no" or a bare yes in the hero list fails', () => { has(good.replace('crop: yes, the window is cut by the top edge', 'crop: no'), /crop/); has(good.replace('layers: yes, the plug in front, the holes behind out of focus', 'layers: yes'), /layers/); });
test('an empty file names every section', () => assert.equal(judgeLook('').length >= 3, true));

const ui = `Film: interface
## World
| Thing | Made of | What it does | Carries words |
|-|-|-|-|
| receipt | paper white slab | arrives, is read | yes |
| figure | light | leaves the receipt, lands in the form | yes |
| state tile | glass | turns over | yes |
| bars | violet blocks | receive the sale | no |
## Shots
| Shot | Distance | Camera | What moves |
|-|-|-|-|
| 1 | medium | left, low | receipt |
| 2 | close | right | light |
| 3 | macro | right, low | tile |
| 4 | whole | front | camera |
## Hero
- carrier: yes, the figure crosses every cut from the same side
- light: yes, amber waits under the tile, violet floods at the yes
- lens: yes, the title is soft and the figure is sharp
- crop: yes, the form leaves the frame on two sides
- real content: yes, header, five filled fields, one button, a state
- crops 1:1: yes, rounded edge with a highlight, crisp type
- beside the bar: yes, same density as the bar row
- the end: yes, small as a stamp the mark and the line still read
## Routes
| Route | Concept | Kind of film | Chosen, or why not |
|-|-|-|-|
| a | the figure walks through the screens | interface | chosen: it only works for this product |
| b | a calculator that empties itself | stage | shows the past, not the product |
| c | the sentence builds the sum | drawn | nothing to see |
Why 3D: in the still of route c the approval is only a colour change; here the tile turns over and lets the light through
## Review
| Frame | What the fresh eye found | What changed |
|-|-|-|
| 40 | the title competes with the figure | title dimmed |
| 120 | the cut goes blank | carrier starts earlier |
| 300 | same angle twice | camera to the right |
`;
test('an interface film is judged by its own list: screens may all carry words', () => assert.deepEqual(judgeLook(ui), []));
test('an interface film needs a carrier and real content', () => { has(ui.replace(/- carrier.*\n/, ''), /carrier/); has(ui.replace(/- real content.*\n/, ''), /real content/); });
test('an interface film still needs distances', () => has(ui.replace(/macro|whole|close/g, 'medium'), /distances/));

const plus = `## Routes
| Route | Concept | Kind of film | Chosen, or why not |
|-|-|-|-|
| a | the figure walks through the screens | interface | chosen: it only works for this product |
| b | a calculator that empties itself | stage | shows the past, not the product |
| c | the sentence builds the sum | drawn | nothing to see |
Why 3D: in the still of route c the approval is only a colour change; here the tile turns over and lets the light through
## Review
| Frame | What the fresh eye found | What changed |
|-|-|-|
| 40 | the title competes with the figure | title dimmed |
| 120 | the cut goes blank | carrier starts earlier |
| 300 | same angle twice | camera to the right |
`;
const base = ui.replace(plus, '');
test('three routes are asked for, with one chosen', () => {
  has(base + plus.replace(/^\| b \| a calc.*\n/m, ''), /Routes: 2/); has(base + plus.replace('chosen: it', 'it'), /none is marked as chosen/); has(base + plus.replace(/## Routes[^#]*/, ''), /Routes: 0/);
});
test('a fresh eye is asked for, or the reason there was none', () => {
  has(base + plus.replace(/## Review[\s\S]*/, ''), /Review/); assert.deepEqual(judgeLook(base + plus.replace(/## Review[\s\S]*/, '## Review\nNo reviewer: this machine cannot start a second agent\n')), []);
});

test('the last still is asked about, small', () => { has(good.replace(/- the end.*\n/, ''), /the end/); has(ui.replace(/- the end.*\n/, ''), /the end/); });
test('a light film is put beside light films, when there are any', () => {
  const f = ['1-domino.jpg', 'light-1.jpg', 'light-2.jpg'];
  assert.deepEqual(barFor(f, 'Ground: light\n'), ['light-1.jpg', 'light-2.jpg']); assert.deepEqual(barFor(f, 'Ground: dark'), ['1-domino.jpg']); assert.deepEqual(barFor(['a.jpg'], 'Ground: light'), ['a.jpg']);
});

// ---- 3D is chosen against a drawn route, never by habit
const why = /Why 3D:.*\n/;
test('a 3D film says what the drawn still could not show', () => {has(good.replace(why, ''), /Why 3D/); has(good.replace(why, 'Why 3D: it looks richer\n'), /Why 3D/); has(good.replace(why, 'Why 3D: it looks much richer, more premium and more beautiful\n'), /Why 3D/);});
test('one of the three routes has no 3D', () => has(good.replace('| drawn |', '| stage |'), /none without 3D/));
test('routes are compared as pictures: two are drawn, one of them without 3D', () => {
  const see = (...k) => ({drawn: (r) => (k.includes(r) ? 2 : 0)}), all = (t, o) => judgeLook(t, o).join(' / ');
  assert.equal(all(good, see('a', 'c')), ''); assert.match(all(good, see('a')), /2 of the routes/); assert.match(all(good, see('a', 'b')), /without 3D/);
});
test('a concept given by the user needs no routes, and still says why 3D', () => {
  const t = good.replace(/## Routes[\s\S]*?(?=## Review)/, '## Routes\nConcept given: the owner asked for the paper sign on the clinic door\n');
  assert.deepEqual(judgeLook(t), ['Routes: no "Why 3D:" line. Say what the picture must show that the drawn still could not, not that it looks better']);
});
const flat = ui.replace('Film: interface', 'Film: drawn').replace('| a | the figure walks through the screens | interface |', '| a | the figure walks through the screens | drawn |').replace(why, '').replace('- lens: yes, the title is soft and the figure is sharp', '- whose film: yes, with the name covered the green ledger hand still says who it is\n- layers: yes, neighbours soft, the booking lifted over them\n- type and picture: yes, the heading of the week is the first word of the film');
test('a drawn film has its own list and owes no reason', () => {assert.equal(kindOf(flat), 'drawn'); assert.deepEqual(judgeLook(flat), []); has(flat.replace(/- type and picture.*\n/, ''), /type and picture/);});
test('a drawn film says whose it is with the name covered', () => has(flat.replace(/- whose film.*\n/, ''), /whose film/));
test('an answer that another brand could give is not one: it names what only this brand has', () => has(flat.replace(/- whose film.*\n/, '- whose film: yes, clean and light like Notion\n'), /whose film.*Notion/i));
test('the gate says what is left to answer, in one line, before the finish refuses', () => {
  const bare = flat.replace(/- crop: .*\n/, '- crop: \n').replace(/- light: .*\n/, '- light: \n'), out = atGate(judgeLook(bare));
  assert.equal(out.length, 1); assert.match(out[0], /crop/); assert.match(out[0], /light/);
  assert.deepEqual(atGate(['World: 1 thing', 'Review: show a draft']), ['World: 1 thing', 'Later, on a draft: the Review table']);
});
test('naming a famous brand to say what this one is not is a good answer', () => assert.deepEqual(judgeLook(flat.replace(/- whose film.*\n/, '- whose film: yes, the acid green stamp; nothing of the white page of Notion\n')), []));
test('a coloured ground is put beside coloured films, not beside black ones', () => {
  const f = ['1-a.jpg', 'light-1.jpg', 'colour-1.jpg']; assert.deepEqual(barFor(f, 'Ground: colour'), ['colour-1.jpg']); assert.deepEqual(barFor(f, 'Ground: color'), ['colour-1.jpg']); assert.deepEqual(barFor(f, 'Ground: dark'), ['1-a.jpg']); assert.deepEqual(barFor(f, 'Ground: light'), ['light-1.jpg']); assert.deepEqual(barFor(['1-a.jpg'], 'Ground: colour'), ['1-a.jpg']);
});

test('Hero answers written before the first gate image, and never touched since, are sent back', () => {
  const crop = (a) => good.replace(/- crop: .*/, `- crop: ${a}`);
  assert.equal(unread(good, null).length, 0); // no answers had been written at the first gate
  assert.match(unread(good, good)[0], /written before.*light/);
  assert.doesNotMatch(unread(crop('yes, the coin leaves above and the letters leave on both sides'), good)[0], /crop,/);
});

test('a loop has no macro, no end and no three distances, but says its place and shows its seam', () => {
  const loop = good.replace('## World', 'Loop: yes\nPlace: behind the headline of a login panel, whose top third stays quiet\n\n## World').replace(/\| 2 \| macro.*\n/, '').replace(/\| 3 \| close.*\n/, '').replace(/- the end: .*/, '- the seam: yes, half a turn brings the same picture back');
  assert.ok(judgeLook(good.replace(/\| 2 \| macro.*\n/, '')).some((x) => /macro/.test(x)));
  const left = judgeLook(loop).filter((x) => /^(Shots|Loop)|the end|the seam/.test(x)); assert.deepEqual(left, []);
  assert.match(judgeLook(loop.replace(/Place: .*/, '')).join(), /Place/); assert.match(judgeLook(loop.replace(/- the seam: .*/, '- the seam: ')).join(), /the seam/);
});
test('a 60 fps version with only a timing.ts belongs to the film whose timing it reads', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-home-')), put = (f, t) => {fs.mkdirSync(path.dirname(path.join(root, f)), {recursive: true}); fs.writeFileSync(path.join(root, f), t);};
  put('src/a/film.tsx', "import {cam} from '../kit/drawn';"); put('src/a/timing.ts', 'export const FPS = 30;'); put('src/a60/timing.ts', "import * as A from '../a/timing.ts';"); put('src/b/timing.ts', 'export const FPS = 30;');
  assert.equal(homeOf(root, 'a60'), path.join(root, 'src', 'a')); assert.equal(homeOf(root, 'a'), path.join(root, 'src', 'a')); assert.equal(homeOf(root, 'b'), path.join(root, 'src', 'b')); assert.equal(uses3d(homeOf(root, 'a60')), false);
  fs.rmSync(root, {recursive: true, force: true});
});
