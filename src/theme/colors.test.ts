import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightColors, darkColors } from './colors';

test('semantic surface + live tokens exist in both themes', () => {
  for (const c of [lightColors, darkColors]) {
    for (const k of ['bgWarn', 'bgError', 'bgSuccess', 'live'] as const) {
      assert.equal(typeof (c as any)[k], 'string');
      assert.ok((c as any)[k].length > 0);
    }
  }
});
