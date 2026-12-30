import assert from 'node:assert/strict';
import {test} from 'node:test';
import {align, along, bristles, capsule, coverOf, cutBy, reach, travel, mixP, resample} from '../src/kit/drawing.ts';

const seen = ([z, cx, cy], x, y) => [(x - cx) * z, (y - cy) * z], far = (p) => Math.hypot(...p);
test('a zoom of ten times closes on its target in a straight line: the target never gets further from the centre', () => {
  for (const pts of [[[0, 1.7, 990, 480], [30, 14, 486, 428]], [[0, 0.86, 1190, 640], [40, 5.3, 1955, 92]]]) {
    const [, , tx, ty] = pts[1]; let last = Infinity;
    const first = seen(travel(0, pts), tx, ty);
    for (let f = 0; f <= pts[1][0]; f++) {const p = seen(travel(f, pts), tx, ty); assert.ok(far(p) <= last + 1e-6, `frame ${f}: ${far(p)} after ${last}`); assert.ok(Math.abs(p[0] * first[1] - p[1] * first[0]) < 1e-3 * (far(first) ** 2 + 1)); last = far(p);}
    assert.ok(last < 1e-6);
  }
});
test('a pull-back is the same road back, and equal zooms are a plain pan', () => {
  const a = [1.7, 990, 480], b = [14, 486, 428], lin = (t) => t, go = travel(3, [[0, ...a], [10, ...b]], lin), back = travel(7, [[0, ...b], [10, ...a]], lin);
  go.forEach((v, i) => assert.ok(Math.abs(v - back[i]) < 1e-6));
  assert.deepEqual(travel(5, [[0, 2, 0, 0], [10, 2, 100, 40]], lin).map((v) => +v.toFixed(6)), [2, 50, 20]);
});
test('it holds the first and last view outside its frames', () => {
  const p = [[10, 2, 5, 6], [20, 3, 7, 8]]; assert.deepEqual(travel(0, p), [2, 5, 6]); assert.deepEqual(travel(99, p), [3, 7, 8]);
});
test('a line drawn to u is that share of its length', () => {
  const l = [[0, 0], [30, 0], [30, 10]], len = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  assert.equal(len(along(l, 0, 0.5)), 20); assert.equal(len(along(l, 0, 1)), 40); assert.deepEqual(along(l, 0, 0), []); assert.deepEqual(along(l, 0.75, 1)[0], [30, 0]);
});
test('a marker leaves nothing ahead of the hand, never takes ink back, and dries at its end only', () => {
  const at = (u) => bristles(1000, 80, u, 3), ink = (b, a, z) => b.reduce((s, r) => s + r.runs.reduce((t, [p, q]) => t + Math.max(0, Math.min(q, z) - Math.max(p, a)), 0), 0);
  for (const u of [0.2, 0.5, 0.8]) assert.ok(at(u).every((b) => b.runs.every(([p, q]) => p >= 0 && q > p && q <= 1000 * u + 1e-6)), `ahead at ${u}`);
  for (const [a, b] of [[0.3, 0.5], [0.5, 1]]) assert.ok(ink(at(b), 0, a * 1000 - 80) >= ink(at(a), 0, a * 1000 - 80) - 1e-6);
  const full = at(1), n = full.length; assert.ok(ink(full, 200, 500) / (n * 300) > 0.99); assert.ok(ink(full, 800, 940) / (n * 140) < 0.9);
});
test('a shape opens into another without crossing itself: points are paired by the nearest turn', () => {
  const bar = capsule(0, 0, 200, 20, 0, 120), turned = [...bar.slice(47), ...bar.slice(0, 47)], back = align(bar, turned);
  assert.ok(back.every((p, i) => Math.hypot(p[0] - bar[i][0], p[1] - bar[i][1]) < 4)); assert.deepEqual(align(bar, [...turned].reverse()).length, 120);
  assert.ok(align(bar, [...turned].reverse()).every((p, i) => Math.hypot(p[0] - bar[i][0], p[1] - bar[i][1]) < 4), 'also when the other outline runs the other way');
  assert.deepEqual(mixP([[0, 0]], [[10, 4]], 0.5), [[5, 2]]);
  assert.equal(resample([[0, 0], [10, 0], [10, 10], [0, 10]], 80).length, 80);
});

test('a cut takes the part of an outline beyond a line, and the piece is what it took', () => {
  const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]], area = (p) => Math.abs(p.reduce((s, [x, y], i) => {const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y;}, 0)) / 2;
  const kept = cutBy(sq, 0, 0.5), piece = cutBy(sq, 0, 0.5, true);
  assert.ok(Math.abs(area(kept) - 3) < 1e-9); assert.ok(Math.abs(area(piece) - 1) < 1e-9); assert.ok(kept.every(([x]) => x <= 0.5 + 1e-9));
});
test('reach is how far down a turned outline goes: a cut coin lies lower on its flat side', () => {
  const coin = cutBy(Array.from({length: 180}, (_, i) => [Math.cos((i * Math.PI) / 90), Math.sin((i * Math.PI) / 90)]), Math.PI / 2, 0.6);
  assert.ok(Math.abs(reach(coin, 0) - 0.6) < 1e-6); assert.ok(Math.abs(reach(coin, Math.PI) - 1) < 1e-3);
});

test('a flight passes through its places, overshoots none, and does not stop at the one in the middle', async () => {
  const {flight} = await import('../src/kit/drawing.ts'), pts = [[0, 1, 0, 0], [30, 2, 100, 0], [60, 1, 300, -50]];
  for (const [f, s, x, y] of pts) flight(f, pts).forEach((v, i) => assert.ok(Math.abs(v - [s, x, y][i]) < 1e-9));
  for (let f = 1; f <= 60; f++) {const [s, x] = flight(f, pts); assert.ok(x >= flight(f - 1, pts)[1] && s <= 2 + 1e-9);}
  assert.ok(flight(31, pts)[1] - flight(29, pts)[1] > 4); assert.deepEqual(flight(99, pts), [1, 300, -50]);
});
test('a shape that opens covers every corner, wherever it stands, and is not larger than it must be', () => {
  const star = Array.from({length: 72}, (_, i) => {const a = i / 72 * Math.PI * 2, r = 40 + 8 * Math.cos(9 * a); return [Math.cos(a) * r, Math.sin(a) * r];});
  const inside = (p, [x, y]) => p.reduce((c, [ax, ay], i) => {const [bx, by] = p[(i + 1) % p.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !c : c;}, false);
  for (const [x, y] of [[960, 540], [100, 900], [1900, 20]]) {const k = coverOf(star, x, y, 1920, 1080) * 1.001, big = star.map(([a, b]) => [x + a * k, y + b * k]); for (const c of [[0, 0], [1920, 0], [0, 1080], [1920, 1080]]) assert.ok(inside(big, c), `${x},${y} leaves ${c}`);}
  assert.ok(Math.abs(coverOf([[-1, -1], [1, -1], [1, 1], [-1, 1]], 50, 50, 100, 100) - Math.hypot(50, 50)) < 1e-9);
});
