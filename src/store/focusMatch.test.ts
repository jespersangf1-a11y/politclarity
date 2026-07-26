import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesFocus } from './focusMatch';
import type { ThemenBereich, QuellenTyp } from './focusStore';

// 'Bürgergeld' matches the 'soziales' thema regex; 'Bundestag' matches the
// 'parlament' quelle predicate but NOT the 'gericht' one.
const TITLE = 'Bürgergeld steigt 2026';
const JURIS = 'Bundestag';

const soziales: ThemenBereich[] = ['soziales'];
const klima: ThemenBereich[] = ['klima'];
const parlament: QuellenTyp[] = ['parlament'];
const gericht: QuellenTyp[] = ['gericht'];

test('matchesFocus: no selection matches everything', () => {
  assert.equal(matchesFocus(TITLE, JURIS, [], []), true);
});

test('matchesFocus: a selected thema that matches -> true', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, []), true);
});

test('matchesFocus: a selected thema that does not match -> false', () => {
  assert.equal(matchesFocus(TITLE, JURIS, klima, []), false);
});

test('matchesFocus: AND across dimensions — thema matches but quelle does not -> false', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, gericht), false);
});

test('matchesFocus: both dimensions match -> true', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, parlament), true);
});
