// I2: DIP, abgeordnetenwatch, BVerfG und RSS wurden von fetchWithTimeout (Timeout-only, KEINE
// Adressvalidierung, undici-Default redirect:'follow') auf safeFetch (validiert die initiale
// URL UND jede Redirect-Location gegen private/interne Adressbereiche) umgestellt. Diese Tests
// beweisen für jeden der vier Adapter: wird der Upstream (oder ein kompromittierter/böswilliger
// Drittanbieter-Spiegel wie rsshub.app in bverfg.ts) zu einer internen Adresse umgeleitet, wird
// dem Redirect NICHT gefolgt — der Adapter fängt den SsrfError intern ab (bestehendes
// Fehler-Handling, siehe jeweiliges try/catch), loggt eine SSRF-spezifische Warnung, und die
// Antwort des "internen" Ziels landet NIEMALS im zurückgegebenen Ergebnis (das würde sonst über
// /api/v1/topics bzw. /api/v1/politicians öffentlich sichtbar werden).
//
// Mocking folgt exakt dem in safeFetch.test.ts etablierten Muster: `dns.promises.lookup` und
// undicis eigenes (CJS-)`fetch`-Modulexport werden direkt gepatcht, weil fetchWithTimeout/
// safeFetch bewusst undicis eigene fetch-Instanz verwenden (nicht Node's globalThis.fetch).

import { test } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';

const nodeRequire = createRequire(__filename);
const dnsPromises = nodeRequire('node:dns/promises');
const undiciModule = nodeRequire('undici');

const INTERNAL_TARGET = 'http://169.254.169.254/latest/meta-data/secret';
const SECRET_MARKER = 'LEAKED_INTERNAL_METADATA_xyz123';

// Antwortet auf JEDE Anfrage mit einem 302 zu einer internen (link-local) Adresse; würde diese
// Redirect-Ziel-Adresse tatsächlich verfolgt (altes fetchWithTimeout-Verhalten), landet der
// SECRET_MARKER-Body im Adapter-Ergebnis. Mit safeFetch wird der zweite Hop gar nicht erst
// angefragt (die Ziel-Adresse ist ein Literal, isBlockedIp() blockt sofort ohne DNS-Lookup).
function installRedirectToInternalMock() {
  const realLookup = dnsPromises.lookup;
  const realFetch = undiciModule.fetch;
  dnsPromises.lookup = async () => [{ address: '93.184.216.34', family: 4 }];
  undiciModule.fetch = (async (url: string) => {
    if (String(url).includes('169.254.169.254')) {
      return new Response(SECRET_MARKER, { status: 200, headers: { 'content-type': 'text/plain' } });
    }
    return new Response(null, { status: 302, headers: { location: INTERNAL_TARGET } });
  }) as typeof fetch;
  return () => {
    dnsPromises.lookup = realLookup;
    undiciModule.fetch = realFetch;
  };
}

function captureWarnings() {
  const calls: string[] = [];
  const real = console.warn;
  console.warn = (...args: unknown[]) => {
    calls.push(args.map(String).join(' '));
  };
  return { calls, restore: () => { console.warn = real; } };
}

test('bundestagDip: upstream redirect to an internal address is rejected, not followed', async () => {
  const { fetchRecentVorgaenge } = await import('./bundestagDip');
  const prevKey = process.env.DIP_API_KEY;
  process.env.DIP_API_KEY = 'test-key';
  const restoreNet = installRedirectToInternalMock();
  const warn = captureWarnings();
  try {
    const result = await fetchRecentVorgaenge();
    assert.deepStrictEqual(result, [], 'must fail safe (empty), not surface any data from the internal target');
    assert.ok(!JSON.stringify(result).includes(SECRET_MARKER));
    assert.ok(
      warn.calls.some((w) => /blockiert|interne adresse/i.test(w)),
      `expected an SSRF-specific warning, got: ${JSON.stringify(warn.calls)}`,
    );
  } finally {
    warn.restore();
    restoreNet();
    if (prevKey !== undefined) process.env.DIP_API_KEY = prevKey; else delete process.env.DIP_API_KEY;
  }
});

test('abgeordnetenwatch: upstream redirect to an internal address is rejected, not followed', async () => {
  const { fetchCurrentBundestagMandates } = await import('./abgeordnetenwatch');
  const restoreNet = installRedirectToInternalMock();
  const warn = captureWarnings();
  try {
    const result = await fetchCurrentBundestagMandates();
    assert.deepStrictEqual(result, [], 'must fail safe (empty), not surface any data from the internal target');
    assert.ok(!JSON.stringify(result).includes(SECRET_MARKER));
    assert.ok(
      warn.calls.some((w) => /blockiert|interne adresse/i.test(w)),
      `expected an SSRF-specific warning, got: ${JSON.stringify(warn.calls)}`,
    );
  } finally {
    warn.restore();
    restoreNet();
  }
});

test('bverfg: upstream/rsshub.app redirect to an internal address is rejected, not followed (all feeds)', async () => {
  const { fetchBverfgFeed } = await import('./bverfg');
  const restoreNet = installRedirectToInternalMock();
  const warn = captureWarnings();
  try {
    const result = await fetchBverfgFeed();
    assert.deepStrictEqual(result, [], 'must fail safe (empty), not surface any data from the internal target');
    assert.ok(!JSON.stringify(result).includes(SECRET_MARKER));
    assert.ok(
      warn.calls.some((w) => /blockiert|interne adresse/i.test(w)),
      `expected an SSRF-specific warning, got: ${JSON.stringify(warn.calls)}`,
    );
  } finally {
    warn.restore();
    restoreNet();
  }
});

test('rssNews: upstream redirect to an internal address is rejected, not followed (all feeds)', async () => {
  const { fetchAllRssNews } = await import('./rssNews');
  const restoreNet = installRedirectToInternalMock();
  const warn = captureWarnings();
  try {
    const result = await fetchAllRssNews();
    assert.deepStrictEqual(result, [], 'must fail safe (empty), not surface any data from the internal target');
    assert.ok(!JSON.stringify(result).includes(SECRET_MARKER));
    assert.ok(
      warn.calls.some((w) => /blockiert|interne adresse/i.test(w)),
      `expected an SSRF-specific warning, got: ${JSON.stringify(warn.calls)}`,
    );
  } finally {
    warn.restore();
    restoreNet();
  }
});
