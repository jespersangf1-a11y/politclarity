import { test } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
import { complete } from './anthropic';

// `fetchWithTimeout` (safeFetch.ts) calls undici's OWN `fetch` export directly (not Node's
// global `fetch`) — see the comment on `fetchWithTimeout` and the same mocking pattern already
// used in safeFetch.test.ts. Stubbing `globalThis.fetch` here would silently no-op: `complete()`
// would still hit the real network. Monkey-patching `require('undici').fetch` is the actual
// interception point, since TS compiles named imports to a per-call property lookup on the
// required module object under `module: "commonjs"`.
const nodeRequire = createRequire(__filename);
const undiciModule = nodeRequire('undici');

test('complete retries on a 429 then succeeds', async () => {
  const originalFetch = undiciModule.fetch;
  const originalKey = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  let calls = 0;
  undiciModule.fetch = (async () => {
    calls++;
    if (calls === 1) {
      return new Response('rate limited', { status: 429, headers: { 'retry-after': '0' } });
    }
    return new Response(
      JSON.stringify({ content: [{ type: 'text', text: 'HALLO' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  }) as typeof fetch;

  try {
    const out = await complete({ system: 's', user: 'u' });
    assert.strictEqual(out, 'HALLO');
    assert.strictEqual(calls, 2);
  } finally {
    undiciModule.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = originalKey;
  }
});
