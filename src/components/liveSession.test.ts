import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionSignal } from './liveSession';

test('same session id yields the same signal string', () => {
  assert.equal(sessionSignal({ id: 'plenar-42' }), sessionSignal({ id: 'plenar-42' }));
  assert.equal(sessionSignal(null), null);
  assert.notEqual(sessionSignal({ id: 'a' }), sessionSignal({ id: 'b' }));
});
