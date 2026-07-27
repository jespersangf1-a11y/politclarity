import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFreshnessRows, topicToFreshnessRow, resolvePartyActorId } from './crossLinks';

// Fixed clock so the tests are deterministic.
const NOW = Date.UTC(2026, 6, 20, 12, 0, 0); // 2026-07-20T12:00:00Z
const isoMinAgo = (min: number) => new Date(NOW - min * 60_000).toISOString();

test('topicToFreshnessRow marks a just-checked topic as fresh', () => {
  const row = topicToFreshnessRow(
    { id: 't1', title: 'A', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(1) } as any,
    NOW,
  );
  assert.equal(row.status, 'fresh');
  assert.ok(Math.abs(row.ageMin - 1) < 0.001);
  assert.equal(row.urgency, 'regular');
});

test('topicToFreshnessRow marks a very old topic as stale', () => {
  // regular.staleAfterMin = 7*24*60 = 10080 min; 40 days is far past that.
  const row = topicToFreshnessRow(
    { id: 't2', title: 'B', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(40 * 24 * 60) } as any,
    NOW,
  );
  assert.equal(row.status, 'stale');
});

test('topicToFreshnessRow returns unknown + Infinity age when lastCheckedISO missing', () => {
  const row = topicToFreshnessRow({ id: 't3', title: 'C', urgencyClass: 'breaking' } as any, NOW);
  assert.equal(row.status, 'unknown');
  assert.equal(row.ageMin, Infinity);
  assert.equal(row.urgency, 'breaking');
});

test('topicToFreshnessRow defaults urgency to regular', () => {
  const row = topicToFreshnessRow({ id: 't4', title: 'D' } as any, NOW);
  assert.equal(row.urgency, 'regular');
});

test('buildFreshnessRows sorts by urgency class then by age descending', () => {
  const topics = {
    a: { id: 'a', title: 'A', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(10) },
    b: { id: 'b', title: 'B', urgencyClass: 'realtime', lastCheckedISO: isoMinAgo(2) },
    c: { id: 'c', title: 'C', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(100) },
  } as any;
  const rows = buildFreshnessRows(topics, NOW);
  // realtime (b) first; within regular the older one (c, 100min) before newer (a, 10min).
  assert.deepEqual(rows.map((r) => r.id), ['b', 'c', 'a']);
});

test('resolvePartyActorId matches the exact backend id for spd', () => {
  const actors = [{ id: 'partei-spd', name: 'SPD' }, { id: 'bmi', name: 'BMI' }];
  assert.equal(resolvePartyActorId('spd', actors), 'partei-spd');
});

test('resolvePartyActorId matches cdu via id prefix (partei-cdu-csu)', () => {
  const actors = [{ id: 'partei-cdu-csu', name: 'CDU/CSU' }];
  assert.equal(resolvePartyActorId('cdu', actors), 'partei-cdu-csu');
});

test('resolvePartyActorId matches gruene via name alias when id does not match', () => {
  const actors = [{ id: 'partei-b-ndnis-90-die-gr-nen', name: 'BÜNDNIS 90/DIE GRÜNEN' }];
  assert.equal(resolvePartyActorId('gruene', actors), 'partei-b-ndnis-90-die-gr-nen');
});

test('resolvePartyActorId returns undefined when no live actor matches', () => {
  const actors = [{ id: 'bmi', name: 'BMI' }];
  assert.equal(resolvePartyActorId('spd', actors), undefined);
});
