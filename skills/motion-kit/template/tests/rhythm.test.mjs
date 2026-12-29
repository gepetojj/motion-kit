import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compare, PROFILES} from '../scripts/rhythm.mjs';

test('every studied reference passes against itself', () => {
  for (const [k, p] of Object.entries(PROFILES)) assert.deepEqual(compare(p, k).fails, [], k);
});
test('a film with no rest fails whatever the reference', () => {
  const bad = {active: 1, moving: 0.19, still: 0, busy: 0.3};
  assert.match(compare(bad, 'ai-studio-voice').fails[0], /no rest/);
  assert.match(compare(bad).fails[0], /no rest/);
});
test('the same film is too agitated for a calm reference and too calm for a busy one', () => {
  assert.match(compare(PROFILES['ai-studio-voice'], 'notion-calendar-ios').fails.join(), /busier/);
  assert.match(compare(PROFILES['notion-calendar-ios'], 'ai-studio-voice').fails.join(), /calmer/);
});
test('dead time is judged by the reference\'s own longest hold', () => {
  const p = {...PROFILES['notion-calendar-ios'], still: 2.6};
  assert.match(compare(p, 'notion-calendar-ios').fails[0], /still/);
  assert.deepEqual(compare({...PROFILES['eleven-realtime'], still: 2.6}, 'eleven-realtime').fails, []);
});
test('a lit 3D stage is judged only for a picture that stands still too long', () => {
  assert.deepEqual(compare({active: 1, moving: 0.35, still: 0, busy: 0.7}, 'linear-orbit', true).fails, []);
  assert.match(compare({active: 0.5, moving: 0.1, still: 9, busy: 0.1}, 'linear-orbit', true).fails[0], /still/);
});
test('an unknown reference is an error that lists the known ones', () => assert.throws(() => compare(PROFILES['ai-studio-voice'], 'nope'), /ai-studio-voice/));
