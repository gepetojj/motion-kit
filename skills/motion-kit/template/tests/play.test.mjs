import assert from 'node:assert/strict';
import {test} from 'node:test';
import {blink, hop, jump, pop} from '../src/kit/play.ts';
import {pathOf, resample, rounded} from '../src/kit/drawing.ts';

const all = (n, fn) => Array.from({length: n}, (_, f) => fn(f));
test('a pop goes past its place once and is still a second later', () => {
  const v = all(60, (f) => pop(f, 10)); assert.equal(v[10], 0); assert.ok(Math.max(...v) > 1.02 && Math.max(...v) < 1.2); assert.ok(v.slice(40).every((x) => Math.abs(x - 1) < 0.002)); assert.equal(pop(42, 10), 1, 'no tail: a tail of a tenth of a pixel makes text step');
});
test('a jump gathers itself, leaves the ground, lands heavy and ends exactly at rest', () => {
  const j = all(60, (f) => jump(f, 20, 100, 14)); assert.deepEqual(j[0], {up: 0, stretch: 0}); assert.deepEqual(j[59], {up: 0, stretch: 0});
  assert.ok(j.slice(16, 20).some((x) => x.up === 0 && x.stretch < -0.1), 'squash before'); assert.ok(Math.abs(Math.max(...j.map((x) => x.up)) - 100) < 1); assert.ok(j.slice(35, 38).some((x) => x.up === 0 && x.stretch < -0.05), 'squash after');
  for (let f = 1; f < 60; f++) assert.ok(Math.abs(j[f].stretch - j[f - 1].stretch) < 0.2, `stretch snaps at ${f}`);
});
test('hops land on the beat', () => { for (const f of [0, 15, 30]) assert.ok(hop(f, 15) < 1e-9); assert.ok(hop(7.5, 15) > 0.99); });
test('eyes are open nearly always, and two people do not blink together', () => {
  const a = all(600, (f) => blink(f, 1)), b = all(600, (f) => blink(f, 2)); assert.ok(a.filter((v) => v > 0.5).length < 60 && a.some((v) => v > 0.9)); assert.ok(a.some((v, i) => Math.abs(v - b[i]) > 0.5));
});
test('an outline in units of 1 keeps its curve when it is scaled up', () => {
  const c = Array.from({length: 240}, (_, i) => [Math.cos((i / 240) * 2 * Math.PI), Math.sin((i / 240) * 2 * Math.PI)]), p = pathOf(c).match(/-?[\d.]+/g).map(Number);
  c.forEach(([x, y], i) => assert.ok(Math.hypot(p[2 * i] - x, p[2 * i + 1] - y) * 500 < 0.1)); assert.ok(!/\d\.\d{4}/.test(pathOf([[0, 0], [900, 0], [900, 400]])), 'and stays short for a drawing in px');
});
test('round corners stay inside the shape and keep its flat sides', () => {
  const p = rounded([[0, 0], [100, 0], [100, 60], [0, 60]], 12); assert.ok(p.every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 60)); assert.ok(!p.some(([x, y]) => x < 2 && y < 2)); assert.equal(resample(p, 90).length, 90);
});
