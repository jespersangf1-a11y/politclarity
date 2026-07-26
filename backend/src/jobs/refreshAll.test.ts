// DIP hat aktuell einen Fallback-Key; defensiv setzen, falls ein Sibling-Task
// den Fallback entfernt und der Adapter beim Import sonst wuerfe.
process.env.DIP_API_KEY = process.env.DIP_API_KEY || 'test';

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
process.env.CACHE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'politclarity-refresh-'));

import { test } from 'node:test';
import assert from 'node:assert';

test('shouldCommitTopics: schreibt bei echten Topics ODER sauberem Lauf', async () => {
  const { shouldCommitTopics } = await import('./refreshAll');
  assert.equal(shouldCommitTopics(5, 0), true);  // Topics + fehlerfrei
  assert.equal(shouldCommitTopics(5, 2), true);  // Topics trotz Teilfehler
  assert.equal(shouldCommitTopics(0, 0), true);  // sauber, aber echt leer -> committen
  assert.equal(shouldCommitTopics(0, 3), false); // Totalausfall -> NICHT committen
});

test('Guard: Totalausfall laesst die vorherigen Topics unberuehrt', async () => {
  const { cache } = await import('../store/cache');
  const { shouldCommitTopics } = await import('./refreshAll');

  // Vorheriger guter Zustand.
  cache.set('topics', { 'dip-1': { id: 'dip-1', title: 'Alt' } });

  // Refresh, bei dem ALLE Quellen geworfen haben.
  const topics: any[] = [];
  const errors = ['DIP: x', 'BVerfG: y', 'RSS: z'];
  const topicMap: Record<string, any> = {};
  topics.forEach((t) => { topicMap[t.id] = t; });
  if (shouldCommitTopics(topics.length, errors.length)) cache.set('topics', topicMap);

  assert.deepEqual(cache.get('topics')?.data, { 'dip-1': { id: 'dip-1', title: 'Alt' } });
});

test('makeSingleFlight shares one execution for concurrent callers', async () => {
  const { makeSingleFlight } = await import('./refreshAll');
  let count = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const wrapped = makeSingleFlight(async () => {
    count++;
    await gate;
    return count;
  });

  const p1 = wrapped();
  const p2 = wrapped();
  release();
  const [a, b] = await Promise.all([p1, p2]);

  assert.strictEqual(count, 1);
  assert.strictEqual(a, 1);
  assert.strictEqual(b, 1);
});

test('makeSingleFlight resets after settle so a later call re-runs', async () => {
  const { makeSingleFlight } = await import('./refreshAll');
  let count = 0;
  const wrapped = makeSingleFlight(async () => { count++; return count; });
  await wrapped();
  await wrapped();
  assert.strictEqual(count, 2);
});
