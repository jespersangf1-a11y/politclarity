import { test } from 'node:test';
import assert from 'node:assert';
import { readTextCapped } from './safeFetch';

test('readTextCapped returns the full body when under the cap', async () => {
  const out = await readTextCapped(new Response('hallo welt'), 1_000_000);
  assert.strictEqual(out, 'hallo welt');
});

test('readTextCapped returns empty string for a body-less response', async () => {
  const out = await readTextCapped(new Response(null, { status: 204 }), 1_000_000);
  assert.strictEqual(out, '');
});

test('readTextCapped stops after the chunk that crosses maxBytes', async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('AAAA'));
      controller.enqueue(new TextEncoder().encode('BBBB'));
      controller.close();
    },
  });
  const out = await readTextCapped(new Response(stream), 2);
  assert.strictEqual(out, 'AAAA');
});
