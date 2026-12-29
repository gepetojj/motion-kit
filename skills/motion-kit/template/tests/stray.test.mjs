import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {differ, grey, H, suspects, W} from '../scripts/stray.mjs';

// a word (stripes) that slides over a flat ground, on every frame
const word = (px, x, y) => {for (let j = 0; j < 24; j++) for (let i = 0; i < 96; i++) if (i % 8 < 5) px[(y + j) * W + x + i] = 240;};
const film = (n, broken) => {const v = new Uint8Array(n * W * H).fill(30); for (let f = 0; f < n; f++) {const px = v.subarray(f * W * H, (f + 1) * W * H); word(px, 40 + 3 * f, 60); if (f === broken) word(px, 200, 180);} return v;};

test('a piece of text drawn twice on one frame is the first suspect', () => {
  assert.equal(suspects(film(40, 21))[0], 21);
});
test('a still picture has no suspects, and neither has a cut: the new picture stays', () => {
  const v = new Uint8Array(40 * W * H).fill(30); assert.deepEqual(suspects(v), []);
  v.fill(200, 20 * W * H); assert.deepEqual(suspects(v), []);
});
test('two renders of one frame agree, and a repeated word makes them differ', () => {
  const a = film(5).subarray(0, W * H), b = film(5, 0).subarray(0, W * H);
  assert.equal(differ(a, a), 0); assert.ok(differ(a, b) > 40);
});
test('text drawn a fraction of a pixel aside is the same picture', () => {
  const a = new Uint8Array(W * H).fill(240), b = a.slice(); for (let j = 60; j < 84; j++) for (let i = 40; i < 136; i++) if (i % 8 < 4) {a[j * W + i] = 20; b[j * W + i + 1] = 20;}
  assert.ok(differ(a, b) < 6);
});

test('a saturated colour is the same grey in a picture and in the BT.709 video made of it', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-grey-')), ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]), p = path.join(d, 'a.png'), v = path.join(d, 'a.mp4');
  ff('-f', 'lavfi', '-i', 'color=0xff4b2b:s=640x360:d=1', '-frames:v', '1', p); ff('-loop', '1', '-i', p, '-t', '0.2', '-vf', 'scale=out_color_matrix=bt709', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', v);
  assert.ok(differ(grey('-i', p), grey('-i', v).subarray(0, W * H)) < 3); fs.rmSync(d, {recursive: true});
});
