import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequestGuard, shouldSkipBulkFetch } from './liveFetchGuards';

test('request guard: newer token is current, older token is stale', () => {
  const g = createRequestGuard();
  const t1 = g.next('topic:a');
  const t2 = g.next('topic:a');
  assert.equal(g.isCurrent('topic:a', t2), true);
  assert.equal(g.isCurrent('topic:a', t1), false);
});

test('request guard: an older resolved promise does not overwrite a newer committed value', async () => {
  const g = createRequestGuard();
  let committed: string | null = null;
  const commit = (key: string, token: number, value: string) => {
    if (g.isCurrent(key, token)) committed = value;
  };
  // Request 1 starts but resolves LATER (slow network).
  const t1 = g.next('bulk');
  const slow = new Promise<string>((r) => setTimeout(() => r('old'), 20));
  // Request 2 starts after 1 and resolves EARLIER.
  const t2 = g.next('bulk');
  const fast = Promise.resolve('new');
  commit('bulk', t2, await fast); // newest wins -> committed = 'new'
  commit('bulk', t1, await slow); // stale -> ignored
  assert.equal(committed, 'new');
});

test('request guard: keys are independent', () => {
  const g = createRequestGuard();
  const a = g.next('a');
  const b = g.next('b');
  assert.equal(g.isCurrent('a', a), true);
  assert.equal(g.isCurrent('b', b), true);
});

test('shouldSkipBulkFetch: never skips when there was no prior fetch', () => {
  assert.equal(shouldSkipBulkFetch(null, 1000, 30_000), false);
});

test('shouldSkipBulkFetch: skips inside the window', () => {
  assert.equal(shouldSkipBulkFetch(1000, 1000 + 29_999, 30_000), true);
});

test('shouldSkipBulkFetch: does not skip at or after the window edge', () => {
  assert.equal(shouldSkipBulkFetch(1000, 1000 + 30_000, 30_000), false);
  assert.equal(shouldSkipBulkFetch(1000, 1000 + 45_000, 30_000), false);
});
