import test from 'node:test';
import assert from 'node:assert/strict';
import {onVideo} from '../scripts/steps.mjs';
import {faceName} from '../src/kit/names.ts';

test('planned frames follow the frame rate of the draft', () => {
  assert.deepEqual(onVideo([80, 144, 245], 30, 30), [80, 144, 245]);
  assert.deepEqual(onVideo([80, 144, 245, 246], 30, 15), [40, 72, 123]); // the first drawn frame at or after the cut, once
});
test('a face cannot be named like a generic family', () => {
  assert.equal(faceName('Red Hat'), 'Red Hat');
  for (const n of ['Serif', 'monospace', ' system-ui ']) assert.throws(() => faceName(n), /generic/);
});
