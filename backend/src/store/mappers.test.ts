import { test } from 'node:test';
import assert from 'node:assert';
import { mapBverfgToTopic, mapRssToTopic } from './mappers';
import type { BverfgItem } from '../adapters/bverfg';
import type { RssItem } from '../adapters/rssNews';

const bverfgA: BverfgItem = {
  title: 'BVerfG entscheidet zu Wahlrecht',
  link: 'https://www.bundesverfassungsgericht.de/pm/2026-001.html',
  pubDate: 'Mon, 20 Jul 2026 09:00:00 +0200',
  description: 'Der Zweite Senat hat entschieden.',
};

// Same title as bverfgA, different link — must produce a DIFFERENT id.
const bverfgB: BverfgItem = {
  title: 'BVerfG entscheidet zu Wahlrecht',
  link: 'https://www.bundesverfassungsgericht.de/pm/2026-002.html',
  pubDate: 'Tue, 21 Jul 2026 09:00:00 +0200',
  description: 'Ein anderer Beschluss.',
};

const rssA: RssItem = {
  source: 'Bundestag',
  sourceUrl: 'https://www.bundestag.de',
  language: 'de',
  title: 'Neues Gesetz beschlossen',
  link: 'https://www.bundestag.de/news/2026/artikel-1',
  pubDate: 'Mon, 20 Jul 2026 10:00:00 +0200',
  description: 'Der Bundestag hat beschlossen.',
  tier: 'Tier 1',
  category: 'gesetzgebung',
  jurisdiction: 'bund',
};

// Same everything as rssA except the link — must produce a DIFFERENT id.
const rssB: RssItem = {
  ...rssA,
  link: 'https://www.bundestag.de/news/2026/artikel-2',
};

test('bverfg id is stable for the same link across two calls', () => {
  assert.strictEqual(mapBverfgToTopic(bverfgA).id, mapBverfgToTopic(bverfgA).id);
});

test('bverfg different links produce different ids', () => {
  assert.notStrictEqual(mapBverfgToTopic(bverfgA).id, mapBverfgToTopic(bverfgB).id);
});

test('bverfg id keeps its bverfg- prefix', () => {
  assert.ok(mapBverfgToTopic(bverfgA).id.startsWith('bverfg-'));
});

test('rss id is stable for the same link across two calls', () => {
  assert.strictEqual(mapRssToTopic(rssA).id, mapRssToTopic(rssA).id);
});

test('rss different links produce different ids', () => {
  assert.notStrictEqual(mapRssToTopic(rssA).id, mapRssToTopic(rssB).id);
});

test('rss id keeps its rss- prefix', () => {
  assert.ok(mapRssToTopic(rssA).id.startsWith('rss-'));
});
