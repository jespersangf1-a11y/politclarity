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

// A4 review fix: useLiveActors/useLiveDiskurse gate cache.write + setState +
// setLoading(false) on `mountedRef.current && guard.isCurrent(key, token)`.
// Mirror the hooks' `load()` shape here (mounted always true) to prove that
// when refresh() starts a second, faster-resolving load (token 2) while the
// first, slower load (token 1) is still in flight, the slow response's
// resolution can neither re-stamp the cache "fresh" nor overwrite state/
// loading — even though it resolves LAST, after the fast one already committed.
test('request guard: mirrors useLiveActors/useLiveDiskurse load() — a slow, out-of-order response cannot clobber cache+state+loading', async () => {
  const g = createRequestGuard();
  const key = 'actors';
  let cache: string[] | null = null;
  let cacheFreshCount = 0; // counts every cache.write, i.e. every time the cache is (re-)stamped fresh
  let state: string[] = [];
  let loading = true;

  const load = async (fetchPromise: Promise<string[]>) => {
    const token = g.next(key);
    loading = true;
    const list = await fetchPromise;
    if (!g.isCurrent(key, token)) return; // stale response: no cache/state/loading mutation
    cache = list;
    cacheFreshCount += 1;
    state = list;
    loading = false;
  };

  // Load A (initial mount) starts, is slow (simulates in-flight fetch).
  let resolveA: (v: string[]) => void;
  const slowA = new Promise<string[]>((r) => { resolveA = r; });
  const loadA = load(slowA);

  // Pull-to-refresh starts Load B before A resolves; B is fast.
  const loadB = load(Promise.resolve(['fresh']));
  await loadB;
  assert.deepEqual(state, ['fresh']);
  assert.deepEqual(cache, ['fresh']);
  assert.equal(loading, false);
  assert.equal(cacheFreshCount, 1);

  // Now A (the stale, slower request) finally resolves.
  resolveA!(['stale']);
  await loadA;

  // A must NOT have overwritten the fresher state, re-stamped the cache
  // "fresh", or flipped loading back on.
  assert.deepEqual(state, ['fresh']);
  assert.deepEqual(cache, ['fresh']);
  assert.equal(loading, false);
  assert.equal(cacheFreshCount, 1); // still 1 — A's resolution did not re-write the cache
});

// liveDataStore.refreshAll composes the predicate as `!force && shouldSkipBulkFetch(...)`
// (A5 review fix: manual pull-to-refresh must bypass the coalesce, automatic
// triggers must not). Mirror that composition here so the force-bypass
// contract stays covered even though the composition itself lives in the
// store action, not in this pure predicate.
test('shouldSkipBulkFetch + force composition: force always bypasses the skip, unforced still respects the 30s window', () => {
  const lastBulkFetchAt = 1000;
  const now = lastBulkFetchAt + 5_000; // well inside the 30s window
  const shouldSkip = (force: boolean) => !force && shouldSkipBulkFetch(lastBulkFetchAt, now, 30_000);
  assert.equal(shouldSkip(false), true); // unforced within window -> still coalesced
  assert.equal(shouldSkip(true), false); // forced (manual pull-to-refresh) -> never coalesced
});
