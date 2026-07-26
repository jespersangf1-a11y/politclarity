import { test } from 'node:test';
import assert from 'node:assert';
import { clampRefreshMinutes, clampPort } from './config';

test('clampRefreshMinutes falls back to 15 for invalid or zero', () => {
  assert.strictEqual(clampRefreshMinutes('abc'), 15);
  assert.strictEqual(clampRefreshMinutes('0'), 15);
  assert.strictEqual(clampRefreshMinutes(undefined), 15);
  assert.strictEqual(clampRefreshMinutes(''), 15);
});

test('clampRefreshMinutes clamps into [1,59]', () => {
  assert.strictEqual(clampRefreshMinutes('999'), 59);
  assert.strictEqual(clampRefreshMinutes('30'), 30);
  assert.strictEqual(clampRefreshMinutes('1'), 1);
  assert.strictEqual(clampRefreshMinutes('-5'), 1);
});

test('clampPort falls back to 3030 for invalid or out-of-range', () => {
  assert.strictEqual(clampPort('abc'), 3030);
  assert.strictEqual(clampPort('0'), 3030);
  assert.strictEqual(clampPort('70000'), 3030);
  assert.strictEqual(clampPort(undefined), 3030);
  assert.strictEqual(clampPort('8080'), 8080);
});
