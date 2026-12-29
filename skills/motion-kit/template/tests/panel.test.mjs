import test from 'node:test';
import assert from 'node:assert/strict';
import {outline} from '../src/kit/outline.ts';

test('the outline of a card has no repeated points (a repeat dents the bevel) and stays inside its box', () => {
  for (const [w, h, r] of [[8, 1.15, 0.4], [3.7, 0.86, 0.42], [10, 15, 0.45], [2, 2, 1], [1.7, 0.7, 0.12]]) {
    const p = outline(w, h, r); assert.ok(p.length > 40);
    p.forEach(([x, y], i) => {const [a, b] = p[(i + 1) % p.length]; assert.ok(Math.hypot(a - x, b - y) > 1e-3, `${w}x${h}: points ${i} and next coincide`); assert.ok(Math.abs(x) <= w / 2 + 1e-9 && Math.abs(y) <= h / 2 + 1e-9);});
    const area = p.reduce((s, [x, y], i) => {const [a, b] = p[(i + 1) % p.length]; return s + (x * b - a * y) / 2;}, 0), c = Math.min(r, w / 2, h / 2); assert.ok(Math.abs(area - (w * h - (4 - Math.PI) * c * c)) < 0.01 * w * h);
  }
});
