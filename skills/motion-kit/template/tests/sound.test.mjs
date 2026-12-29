import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {join} from '../scripts/sound.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-sound-')), at = (n) => path.join(dir, n), ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const probe = (f, s, e) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', s, '-show_entries', e, '-of', 'csv=p=0', f]).toString().trim();
const picture = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-map', '0:v', '-c', 'copy', '-f', 'md5', '-']).toString();
ff('-f', 'lavfi', '-i', 'testsrc=s=160x90:r=30:d=4', '-pix_fmt', 'yuv420p', at('film.mp4'));

for (const [name, d] of [['longer', 7], ['shorter', 2]]) test(`a ${name} track is levelled and laid on the film, whose picture and length stay`, () => {
  ff('-f', 'lavfi', '-i', `sine=f=330:r=48000:d=${d}`, '-af', 'volume=-20dB', at(`${name}.wav`));
  const r = join(at(`${name}.wav`), at('film.mp4'), at(`${name}.mp4`));
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.cut, d > 4);
  assert.equal(picture(at(`${name}.mp4`)), picture(at('film.mp4')));
  assert.equal(probe(at(`${name}.mp4`), 'v', 'stream=nb_frames'), '120'); assert.ok(Math.abs(Number(probe(at(`${name}.mp4`), 'a', 'stream=duration')) - 4) < 0.05);
});
test('silence is refused', () => {ff('-f', 'lavfi', '-i', 'anullsrc=r=48000:d=2', '-t', '2', at('none.wav')); assert.throws(() => join(at('none.wav'), at('film.mp4'), at('x.mp4')), /silent/);});
test.after(() => fs.rmSync(dir, {recursive: true, force: true}));
