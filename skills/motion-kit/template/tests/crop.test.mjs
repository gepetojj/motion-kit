import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {richest} from '../scripts/crop.mjs';
import {uses3d} from '../scripts/look.mjs';

test('the crop goes where the drawing is, and stays inside', () => {
  const gw = 480, gh = 270, px = new Uint8Array(gw * gh).fill(200); for (let y = 200; y < 260; y++) for (let x = 380; x < 470; x++) if (x % 6 < 3) px[y * gw + x] = 20;
  const [x, y] = richest(px, gw, gh, 1920, 450); assert.ok(x + 225 > 1400 && x + 450 <= 1920, `${x}`); assert.ok(y + 225 > 600 && y + 450 <= 1080 + 4, `${y}`);
});
test('a 3D route left in the folder does not make a drawn film 3D; an import two files away does', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-3d-')), put = (n, s) => fs.writeFileSync(path.join(d, n), s);
  put('film.tsx', "import {A} from './art';\nimport {cam} from '../kit/drawn';"); put('art.tsx', 'export const A = 1;'); put('route-c.tsx', "import {Lens} from '../kit/lens';"); assert.equal(uses3d(d), false);
  put('art.tsx', "import {S} from './stage';"); put('stage.ts', "import {Lens} from '../kit/lens';"); assert.equal(uses3d(d), true); fs.rmSync(d, {recursive: true});
});
