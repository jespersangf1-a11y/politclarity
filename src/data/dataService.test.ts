import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// IS_LIVE_BACKEND wird in @/utils/env EINMALIG beim Modul-Load aus dieser
// Env-Variable abgeleitet. Sie MUSS gesetzt sein, BEVOR dataService (und damit
// env.ts) importiert wird — daher der dynamische Import im before().
process.env.EXPO_PUBLIC_API_BASE_URL = 'http://backend.test';

let fetchTopic: (id: string) => Promise<{ id?: string } | null>;

before(async () => {
  ({ fetchTopic } = await import('./dataService'));
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('fetchTopic ruft im Live-Modus das Backend fuer rss-IDs auf und liefert das Payload', async () => {
  const calls: string[] = [];
  globalThis.fetch = (async (url: unknown) => {
    calls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: async () => ({ data: { id: 'rss-abc', title: 'RSS Topic' } }),
    };
  }) as unknown as typeof fetch;

  const t = await fetchTopic('rss-abc');

  assert.equal(calls.length, 1, 'Backend muss genau einmal aufgerufen werden');
  assert.equal(calls[0], 'http://backend.test/api/v1/topics/rss-abc');
  assert.ok(t, 'Payload darf nicht null sein');
  assert.equal(t!.id, 'rss-abc');
});

test('fetchTopic liefert bei 404 null (legitimer Not-Found, kein Fallback)', async () => {
  const calls: string[] = [];
  globalThis.fetch = (async (url: unknown) => {
    calls.push(String(url));
    return {
      ok: false,
      status: 404,
      json: async () => ({}),
    };
  }) as unknown as typeof fetch;

  const t = await fetchTopic('rss-doesnotexist');

  assert.equal(calls.length, 1, 'Backend muss auch fuer unbekannte IDs aufgerufen werden');
  assert.equal(t, null);
});
