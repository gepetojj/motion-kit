import test from 'node:test';
import assert from 'node:assert/strict';
import {judgeSeam} from '../scripts/loop.mjs';
test('the step from the last frame to the first must look like any other step', () => {
  assert.equal(judgeSeam([2, 2.2, 1.9, 2.1], 2.3).ok, true);
  assert.equal(judgeSeam([2, 2.2, 1.9, 2.1], 9).ok, false);
  assert.match(judgeSeam([2, 2.2, 1.9, 2.1], 0).why, /twice/); // first and last frame the same: a hitch
  assert.equal(judgeSeam([0, 0, 0.1, 0], 0).ok, true); // it rests at the seam
});
