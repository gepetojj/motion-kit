import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';

const has = spawnSync('python3', ['-c', 'import numpy, scipy.signal']).status === 0, skip = has ? false : 'needs numpy and scipy';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-mix-')), scripts = path.resolve('scripts');
const py = (code) => execFileSync('python3', ['-B', '-c', `import sys; sys.path.insert(0, ${JSON.stringify(scripts)})\nimport os, wave, numpy as np\nfrom mix import *\nos.chdir(${JSON.stringify(dir)})\n${code}`]).toString();
// 20 s at 100 bpm: a tick on every beat from 0.3 s, and a bass that comes in on beat 7 (4.5 s); a click whose loud moment is 0.25 s into the file
const make = `
def save(n, y):
    with wave.open(n, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
g = np.random.default_rng(1); y = np.zeros((20 * SR, 2)); hit = lambda k: (g.standard_normal(k) * np.exp(-np.arange(k) / (k / 7)))[:, None]
for i in range(32): a = round((.3 + i * .6) * SR); y[a:a + 4000] += hit(4000) * .15
t = np.arange(20 * SR) / SR; y += (np.sin(2 * np.pi * 55 * t) * .3 * (t >= 4.5))[:, None]; save('music.wav', y)
c = np.zeros((SR // 2, 2)); c[SR // 4:SR // 4 + 1500] += hit(1500) * .5; save('click.wav', c)
`;

test('takes: tempo, first bar and the loud moment', {skip}, () => {
  const out = py(`${make}\ntakes(['music.wav', 'click.wav'], None, [4.5])`);
  const [, bpm, first] = out.match(/([\d.]+) bpm, first=([\d.]+)/).map(Number);
  assert.ok(Math.abs(bpm - 100) < 0.3, out); assert.ok(Math.abs(first - 2.1) < 0.03, out); assert.match(out, /bar 1, beat 1/);
  assert.ok(Math.abs(Number(out.match(/loud moment ([\d.]+)/)[1]) - 0.25) < 0.01, out);
});
test('an effect lands on its frame, at its level, also when it is slowed', {skip}, () => {
  const out = py(`${make}
for r in (1, .7):
    m = Mix(6, 30); m.fx('click.wav', frame=90, db=-9, rate=r); print('at', loud(m.f)[0], db(abs(m.f).max()))`);
  for (const [, s, l] of out.matchAll(/at ([\d.]+) (-[\d.]+)/g)) {assert.ok(Math.abs(Number(s) - 3) < 0.012, out); assert.ok(Math.abs(Number(l) + 9) < 0.1, out);}
});
test('jump, duck and the report of a buried effect', {skip}, () => {
  const out = py(`${make}
m = Mix(10, 30); m.music('music.wav', bpm=100, first=2.1); m.jump(m.bar(1), m.bar(4)); print('jump', abs(m.mu[int(5 * SR):int(9 * SR)] - m.src[int(12.2 * SR):int(16.2 * SR)]).max())
m.fx('click.wav', at=7.65, db=-6, duck=6); m.fx('click.wav', at=8.25, db=-60); print('duck', db(m.d.min())); m.save('mix.wav'); print('long', len(load('mix.wav')) / SR)`);
  assert.ok(Number(out.match(/jump ([\d.e-]+)/)[1]) < 1e-3, out); assert.match(out, /duck -6\.0/); assert.match(out, /long 10\.0/);
  assert.doesNotMatch(out.match(/ 7\.65 s.*/)[0], /under 5/); assert.match(out.match(/ 8\.25 s.*/)[0], /under 5 dB/); assert.match(out, /1 of 2 effects/);
});
test('a hi-hat between the beats does not take the place of the beat', {skip}, () => {
  const out = py(`${make}
y = np.zeros((20 * SR, 2)); n = np.arange(6000) / SR
for i in range(39):
    a = int(.5 * i * SR)
    if i >= 8: y[a:a + 6000] += (np.sin(2 * np.pi * 60 * n) * np.exp(-n * 40) * .5)[:, None]
    b = a + SR // 4; y[b:b + 1500] += cut(hit(1500), 'high', 6000) * .6
save('hats.wav', y); takes(['hats.wav'], 120)`);
  const first = Number(out.match(/first=([\d.]+)/)[1]); assert.ok(Math.abs(first) < 0.03 || Math.abs(first - 2) < 0.03, out);
});
test('start leaves out the beginning, repeat makes it longer, and the steps keep their order', {skip}, () => {
  const out = py(`${make}
m = Mix(18, 30); m.music('music.wav', bpm=100, first=2.1, start=4.5); print('bar', m.bar(0))
m.repeat(m.bar(1), m.bar(2), 2); m.jump(12, 13.2); d = lambda a, b, s: (lambda i, j, k: abs(m.mu[i:i + k] - m.src[j:j + k]).max())(round((a + .02) * SR), round((b + .02) * SR), int(s * SR) - 2000)
print('same', *(float(v < .02) for v in (d(2.4, 2.4, 2), d(4.8, 2.4, 2), d(7.2, 2.4, 2), d(9.6, 4.8, 2), d(12, 13.2, 2))))
for bad in (lambda: m.jump(3, 5), lambda: (m.gain([(0, 1)]), m.jump(14, 15))):
    try: bad(); print('allowed')
    except SystemExit as e: print('refused')
m = Mix(6, 30); m.fx('click.wav', at=2, db=-6); m.music('music.wav'); m.fx('click.wav', at=4, db=-60, small=True); m.save('mix.wav')`);
  assert.match(out, /bar 0\.0/); assert.match(out, /same 1\.0 1\.0 1\.0 1\.0 1\.0/);
  assert.equal(out.match(/refused/g).length, 2); assert.doesNotMatch(out, /allowed/); assert.match(out, /0 of 2 effects/); assert.match(out, /1 small/);
});
test.after(() => fs.rmSync(dir, {recursive: true, force: true}));
