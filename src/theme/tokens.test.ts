import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typography, radii, spacing } from './tokens';

test('screenTitle / screenHeaderTitle / eyebrow tokens exist with sane sizes', () => {
  assert.equal(typography.screenTitle.fontSize, 26);
  assert.equal(typography.screenHeaderTitle.fontSize, 17);
  assert.equal(typography.eyebrow.fontSize, 11);
});

test('radii has a card step and spacing is unchanged', () => {
  assert.equal(radii.card, 12);
  assert.equal(spacing.md, 12);
});
