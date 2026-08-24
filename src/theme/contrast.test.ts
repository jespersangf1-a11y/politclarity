import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio } from './contrast';
import { lightColors, darkColors } from './colors';

test('contrastRatio matches known references', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
  assert.equal(Math.round(contrastRatio('#ffffff', '#ffffff')), 1);
});

test('textTertiary meets AA (4.5:1) on primary + canvas in both themes', () => {
  for (const c of [lightColors, darkColors]) {
    assert.ok(contrastRatio(c.textTertiary, c.bgPrimary) >= 4.5, `primary ${c.textTertiary}`);
    assert.ok(contrastRatio(c.textTertiary, c.bgCanvas) >= 4.5, `canvas ${c.textTertiary}`);
  }
});
