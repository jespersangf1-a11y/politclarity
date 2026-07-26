import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLiveRows, pickByType } from './overviewRows';
import { rows } from './rows';
import type { Topic } from './types';

function mkTopic(
  id: string,
  type: Topic['type'],
  jurisdiction: NonNullable<Topic['jurisdiction']>,
  lastCheckedISO: string
): Topic {
  return { id, type, jurisdiction, lastCheckedISO } as unknown as Topic;
}

function allSlots(row: { hero?: string; stack?: string[]; items?: string[] }): string[] {
  return [
    ...(row.hero !== undefined ? [row.hero] : []),
    ...(row.stack || []),
    ...(row.items || []),
  ];
}

test('buildLiveRows returns no rows for empty topics', () => {
  assert.deepEqual(buildLiveRows(rows, [], 'alle'), []);
});

test('buildLiveRows fills a feat row and never emits empty strings', () => {
  const topics = [
    mkTopic('g1', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z'),
    mkTopic('g2', 'gesetzgebung', 'bund', '2026-07-02T10:00:00Z'),
    mkTopic('g3', 'gesetzgebung', 'bund', '2026-07-03T10:00:00Z'),
  ];
  const built = buildLiveRows(rows, topics, 'alle');
  // Nur die Gesetzgebungs-Row hat passende Topics; alle anderen entfallen.
  assert.equal(built.length, 1);
  const row = built[0];
  assert.equal(row.id, 'gesetzgebung');
  // Neuestes zuerst: g3 wird Hero.
  assert.equal(row.hero, 'g3');
  assert.equal(row.stack?.length, 2);
  const slots = allSlots(row);
  assert.equal(slots.length, 3);
  for (const s of slots) {
    assert.notEqual(s, '');
    assert.ok(['g1', 'g2', 'g3'].includes(s));
  }
});

test('buildLiveRows does not pad short slots', () => {
  const topics = [mkTopic('g1', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z')];
  const built = buildLiveRows(rows, topics, 'alle');
  assert.equal(built.length, 1);
  const row = built[0];
  assert.equal(row.hero, 'g1');
  // Kein Auffüllen mit "": Stack bleibt leer statt ['', ''].
  assert.equal(row.stack?.length, 0);
  assert.ok(!allSlots(row).includes(''));
});

test('buildLiveRows respects jurisFilter', () => {
  const topics = [
    mkTopic('gb', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z'),
    mkTopic('gl', 'gesetzgebung', 'land', '2026-07-02T10:00:00Z'),
  ];
  const bund = buildLiveRows(rows, topics, 'bund');
  assert.equal(bund.length, 1);
  assert.deepEqual(allSlots(bund[0]), ['gb']);
  // Ebene ohne Topics → keine Rows.
  assert.deepEqual(buildLiveRows(rows, topics, 'eu'), []);
});

test('pickByType excludes already-used ids', () => {
  const topics = [
    mkTopic('a', 'reden', 'bund', '2026-07-01T10:00:00Z'),
    mkTopic('b', 'reden', 'bund', '2026-07-02T10:00:00Z'),
    mkTopic('c', 'reden', 'bund', '2026-07-03T10:00:00Z'),
  ];
  const used = new Set<string>();
  const first = pickByType(topics, 'reden', 2, used, 'alle');
  assert.deepEqual(first, ['c', 'b']); // neuestes zuerst
  const second = pickByType(topics, 'reden', 2, used, 'alle');
  assert.deepEqual(second, ['a']); // c, b bereits verbraucht
});
