import assert from 'node:assert/strict';
import {test} from 'node:test';
import {safeFor} from '../src/kit/safe.ts';
import {balance} from '../src/kit/wrap.ts';
import {DARK, makeTheme, ratio} from '../src/kit/palette.ts';

test('the interface of vertical feeds is outside the safe area; wide films have none', () => {
  assert.equal(safeFor(1920, 1080), null);
  const s = safeFor(1080, 1920);
  assert.ok(s.top >= 269 && s.bottom >= 670 && s.right >= 65 && s.left >= 65);
  assert.equal(safeFor(2160, 3840).top, 2 * s.top);
});
test('balance breaks a line into the fewest lines that fit, evenly', () => {
  assert.deepEqual(balance([100, 100, 100, 100], 10, 1000), [[0, 1, 2, 3]]);
  assert.deepEqual(balance([100, 100, 100, 100], 10, 330), [[0, 1], [2, 3]]);
  assert.deepEqual(balance([500], 10, 330), [[0]]);
});
test('the default theme is the measured dark one', () => {
  assert.equal(DARK.ink, '#fff'); assert.equal(DARK.light, false); assert.deepEqual(DARK.karaoke, ['rgb(46,46,46)', 'rgb(232,232,232)']);
});
for (const [name, t] of Object.entries({
  cream: makeTheme({ground: '#f6f2ea', ink: '#17322b', accent: '#0f9d7a'}), white: makeTheme({ground: '#ffffff', ink: '#111111', accent: '#ff5a1f'}),
  navy: makeTheme({ground: '#0b1020', ink: '#ffffff', accent: '#7aa2ff'}),
})) test(`${name}: every text colour reads on its own ground`, () => {
  assert.ok(ratio(t.ink, t.ground) >= 7);
  assert.ok(ratio(t.karaoke[1], t.ground) >= 4.5, 'lit karaoke');
  assert.ok(ratio(t.inkSoft, t.ground) >= 4.5, 'secondary text');
  assert.ok(ratio(t.pillText, t.ground) >= 4.5, 'control label');
  assert.ok(ratio(t.pillTextHover, t.pillFill) >= 4.5, 'hovered label');
  assert.ok(ratio(t.pillBorder, t.ground) >= 1.4, 'control edge is visible');
  assert.ok(ratio(t.karaoke[0], t.ground) < ratio(t.karaoke[1], t.ground) / 2, 'dim and lit differ');
});
test('a ground too close to the ink is refused', () => assert.throws(() => makeTheme({ground: '#888888', ink: '#999999', accent: '#f00'}), /contrast/));
