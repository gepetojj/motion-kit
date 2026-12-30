import assert from 'node:assert/strict';
import {test} from 'node:test';
import {contrast, judge} from '../scripts/check.mjs';

const frame = (W, H, ground, rects) => {
  const px = new Uint8Array(W * H * 3);
  for (let i = 0; i < W * H; i++) px.set(ground, i * 3);
  for (const [x, y, w, h, c] of rects) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px.set(c, (j * W + i) * 3);
  return px;
};
const opts = {W: 1080, H: 1920, fps: 30, step: 3, safe: null};
/** A text drawn on frames [from, to] every 3 frames. */
const shown = (from, to, box) => Array.from({length: 120}, (_, i) => i * 3).map((f) => ({f, t: f >= from && f <= to ? [box] : []}));
const box = (o = {}) => ({text: 'Hello there', x: 100, y: 800, w: 500, h: 90, contrast: 12, ...o});

test('contrast reads white on black as 21:1 and near-white on cream as unreadable', () => {
  assert.ok(contrast(frame(100, 40, [0, 0, 0], [[20, 10, 30, 5, [255, 255, 255]]]), 100, 40, [10, 5, 60, 30]) > 20);
  assert.ok(contrast(frame(100, 40, [246, 242, 234], [[20, 10, 30, 5, [232, 232, 232]]]), 100, 40, [10, 5, 60, 30]) < 1.2);
});
test('a readable text on screen long enough passes', () => {
  assert.deepEqual(judge(shown(0, 60, box()), opts), {fails: [], warns: []});
});
test('text that never reaches 3:1 fails', () => {
  assert.match(judge(shown(0, 60, box({contrast: 1.4})), opts).fails[0], /never legible.*Hello/);
});
test('text cut by the frame fails, unless it is meant to bleed', () => {
  assert.match(judge(shown(0, 60, box({x: -80})), opts).fails[0], /cut by the frame/);
  assert.deepEqual(judge(shown(0, 60, box({x: -80, bleed: true})), opts).fails, []);
});
test('a sentence shown for less than its reading time fails, counted over the whole line', () => {
  const words = ['One', 'two', 'three', 'four', 'five', 'six'];
  const line = shown(30, 45, null).map((s) => ({f: s.f, t: s.t.length ? words.map((w, i) => box({text: w, x: 100 + i * 90, w: 80, line: words.join(' ')})) : []}));
  assert.match(judge(line, opts).fails[0], /too fast: "One two three four five six"/);
});
test('one of many messages, seen and not read through, needs half a second and still has to be legible', () => {
  const b = {text: 'Do you have this one in blue, and does it come in a smaller size?'};
  assert.match(judge(shown(30, 54, box(b)), opts).fails[0], /too fast/); assert.deepEqual(judge(shown(30, 54, box({...b, skim: true})), opts).fails, []);
  assert.match(judge(shown(30, 36, box({...b, skim: true})), opts).fails[0], /too fast/); assert.match(judge(shown(30, 54, box({...b, skim: true, contrast: 2})), opts).fails[0], /never legible/);
});
test('stacked copies of one text (a gradient, one copy per colour) count once', () => {
  const s = shown(0, 60, null).map(({f, t}) => ({f, t: t.length ? [box({contrast: 1.5}), box(), box()] : []}));
  assert.deepEqual(judge(s, opts).fails, []);
});
test('typed text keeps its identity while it grows', () => {
  const s = shown(0, 90, null).map(({f, t}) => ({f, t: t.length ? [box({text: 'Hello there'.slice(0, 1 + f / 3), id: 'type-0'})] : []}));
  assert.deepEqual(judge(s, opts).fails, []);
});
test('a lit word that melts into the ground is a warning', () => {
  const s = shown(0, 90, null).map(({f, t}) => ({f, t: t.length ? [box({contrast: f < 40 ? 9 : 1.1})] : []}));
  assert.match(judge(s, opts).warns[0], /vanishes/);
});
/** One text, whole on some frames and cut on others. */
const zoomed = (whole, cut) => shown(0, whole + cut, null).map(({f, t}) => ({f, t: t.length ? [box({x: f < whole ? 100 : -80})] : []}));
test('a text cut by a camera move after its reading time passes; cut before it has been read, it fails', () => {
  assert.deepEqual(judge(zoomed(30, 60), opts).fails, []);
  assert.match(judge(zoomed(9, 60), opts).fails[0], /cut by the frame/);
});
test('in a range of frames, a text already there at its first frame is not judged for time', () => {
  const s = shown(300, 306, box()).filter((x) => x.f >= 300 && x.f <= 330);
  assert.match(judge(s, opts).fails[0], /too fast/);
  assert.deepEqual(judge(s, {...opts, part: true}).fails, []);
});
test('words in a 3D scene that never come into focus are a warning; a camera that only starts soft is not', () => {
  const s = (soft) => shown(0, 60, null).map(({f, t}) => ({f, t: t.length ? [box({soft: soft(f)})] : []}));
  assert.match(judge(s(() => 0.2), opts).warns[0], /out of focus.*Hello/);
  assert.deepEqual(judge(s((f) => (f < 20 ? 0.2 : 0.01)), opts).warns, []);
});
