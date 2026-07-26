import { test } from 'node:test';
import assert from 'node:assert';
import { fetchContent } from './contentFetcher';
import { SsrfError } from './safeFetch';

test('fetchContent lehnt eine interne Ziel-URL mit klarer Meldung ab', async () => {
  // Fake-Fetcher steht für safeFetch, das eine link-local/interne IP blockiert.
  const blockingFetcher: any = async () => {
    throw new SsrfError('blocked: 169.254.169.254 is link-local');
  };

  await assert.rejects(
    () => fetchContent('http://169.254.169.254/latest/meta-data/', blockingFetcher),
    (err) => err instanceof SsrfError && /nicht erlaubte Ziel-URL/.test(err.message),
  );
});

test('fetchContent extrahiert Titel und Text für eine öffentliche URL', async () => {
  const html =
    '<html><head><title>Hallo Welt</title></head>' +
    '<body><article><p>Dies ist ein ausreichend langer Absatz mit politischem Inhalt fuer den Test.</p></article></body></html>';

  // Fake-Fetcher liefert eine normale Response (globales Response aus undici/Node).
  const publicFetcher: any = async () =>
    new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });

  const result = await fetchContent('https://example.com/artikel', publicFetcher);

  assert.equal(result.title, 'Hallo Welt');
  assert.equal(result.url, 'https://example.com/artikel');
  assert.equal(result.publisher, 'example.com');
  assert.ok(result.text.includes('politischem Inhalt'));
  assert.ok(result.bytesRead > 0);
});
