import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeTopics } from './topicMerge';
import type { Topic } from '@/data/types';

const t = (id: string, title: string, ts: string): Topic => ({
  id, type: 'gesetzgebung', juris: 'Bund', title,
  statusSentence: 's', statusFull: 'sf', actorChips: [], activity: 'active',
  lastUpdate: ts, nextSteps: [], actorPositions: [], streitpunkte: [],
  auswirkungen: [], hintergrund: '', verlauf: [], quellen: [], lastCheckedISO: ts,
} as Topic);

test('unchanged content keeps the prev reference even if timestamps differ', () => {
  const a = t('x', 'Titel', '2026-01-01T00:00:00Z');
  const prev = { x: a };
  const next = { x: t('x', 'Titel', '2026-02-02T00:00:00Z') }; // only timestamps differ
  const merged = mergeTopics(prev, next);
  assert.equal(merged, prev, 'whole map ref stable when nothing changed');
  assert.equal(merged.x, a, 'entry ref preserved');
});

test('changed content replaces the entry', () => {
  const prev = { x: t('x', 'Alt', 'ts') };
  const next = { x: t('x', 'Neu', 'ts') };
  const merged = mergeTopics(prev, next);
  assert.notEqual(merged, prev);
  assert.equal(merged.x.title, 'Neu');
});

test('unchanged content keeps the prev reference even when only nested sectionFreshness.*.lastCheckedISO differs (demo-mode ageTopic restamp)', () => {
  const a: Topic = {
    ...t('x', 'Titel', '2026-01-01T00:00:00Z'),
    sectionFreshness: {
      status: { lastCheckedISO: '2026-01-01T00:00:00Z' },
      nextSteps: { lastCheckedISO: '2026-01-01T00:00:00Z', changedRecently: false },
    },
  };
  const prev = { x: a };
  const next = {
    x: {
      ...t('x', 'Titel', '2026-02-02T00:00:00Z'), // lastUpdate/lastCheckedISO also differ
      sectionFreshness: {
        status: { lastCheckedISO: '2026-02-02T00:00:00Z' },
        nextSteps: { lastCheckedISO: '2026-02-02T00:00:00Z', changedRecently: false },
      },
    },
  };
  const merged = mergeTopics(prev, next);
  assert.equal(merged, prev, 'whole map ref stable when only freshness stamps changed');
  assert.equal(merged.x, a, 'entry ref preserved despite nested sectionFreshness restamp');
});

test('added and removed ids are handled; unchanged siblings keep refs', () => {
  const a = t('a', 'A', 'ts');
  const prev = { a, b: t('b', 'B', 'ts') };
  const next = { a: t('a', 'A', 'ts2'), c: t('c', 'C', 'ts') }; // b removed, c added, a unchanged content
  const merged = mergeTopics(prev, next);
  assert.equal(merged.a, a, 'unchanged a keeps ref');
  assert.equal(merged.b, undefined, 'removed b dropped');
  assert.ok(merged.c, 'added c present');
});
