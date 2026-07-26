import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModuleCache } from './moduleCache';

test('read() is null before any write', () => {
  const c = createModuleCache<number[]>();
  assert.equal(c.read(), null);
});

test('write() stores the value and read() returns it', () => {
  const c = createModuleCache<number[]>();
  c.write([1, 2, 3]);
  assert.deepEqual(c.read(), [1, 2, 3]);
});

test('isFresh() is true within the TTL right after a write', () => {
  const c = createModuleCache<string>();
  c.write('x');
  assert.equal(c.isFresh(60_000), true);
});

test('isFresh() is false with a zero TTL', () => {
  const c = createModuleCache<string>();
  c.write('x');
  assert.equal(c.isFresh(0), false);
});

test('isFresh() is false before any write', () => {
  const c = createModuleCache<string>();
  assert.equal(c.isFresh(60_000), false);
});

test('clear() drops the value so read() is null and isFresh() is false', () => {
  const c = createModuleCache<string>();
  c.write('x');
  c.clear();
  assert.equal(c.read(), null);
  assert.equal(c.isFresh(60_000), false);
});
