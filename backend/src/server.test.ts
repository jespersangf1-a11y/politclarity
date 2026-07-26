import { test } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Env wird von createApp() beim Aufruf gelesen (nicht beim Import), deshalb
// genügt es, sie vor den createApp()-Aufrufen in den Tests zu setzen.
process.env.REFRESH_TOKEN = 'test-secret';
process.env.ALLOWED_ORIGINS = 'https://app.example.com,https://politclarity.app';
// store/cache.ts liest CACHE_DIR beim Import (nicht erst beim Aufruf) — eigenes,
// wegwerfbares Verzeichnis setzen, BEVOR './server' (und damit './store/cache') importiert
// wird, sonst würde der M2-Test unten in die echte backend/data/cache.json schreiben
// (mirrors refreshAll.test.ts / politicianCache.test.ts).
process.env.CACHE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'politclarity-server-test-'));

import { createApp } from './server';
import { cache } from './store/cache';

test('POST /api/v1/refresh ohne Token → 401', async () => {
  const app = createApp();
  const res = await request(app).post('/api/v1/refresh').send({});
  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.code, 'REFRESH_UNAUTHORIZED');
});

test('POST /api/v1/refresh mit falschem Token → 401', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/refresh')
    .set('x-refresh-token', 'wrong-secret')
    .send({});
  assert.strictEqual(res.status, 401);
});

test('POST /api/v1/refresh aus fremder Origin → 403', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/refresh')
    .set('Origin', 'https://evil.example.com')
    .set('x-refresh-token', 'test-secret')
    .send({});
  assert.strictEqual(res.status, 403);
  assert.strictEqual(res.body.code, 'ORIGIN_FORBIDDEN');
});

test('POST /api/v1/media/analyze → 429 nach Überschreiten des Limits', async () => {
  const app = createApp();
  // Leerer Body → Handler antwortet 400 (kein Netzwerk); der strenge Limiter
  // (limit 8) zählt jeden Request und blockt den 9. mit 429.
  let last: request.Response | undefined;
  for (let i = 0; i < 9; i++) {
    last = await request(app).post('/api/v1/media/analyze').send({});
  }
  assert.strictEqual(last!.status, 429);
  assert.strictEqual(last!.body.code, 'RATE_LIMITED');
});

test('GET /api/v1/health: CORS-Header nur für erlaubte Origin', async () => {
  const app = createApp();
  const ok = await request(app)
    .get('/api/v1/health')
    .set('Origin', 'https://app.example.com');
  assert.strictEqual(ok.headers['access-control-allow-origin'], 'https://app.example.com');

  const foreign = await request(app)
    .get('/api/v1/health')
    .set('Origin', 'https://evil.example.com');
  assert.strictEqual(foreign.headers['access-control-allow-origin'], undefined);
});

test('POST /api/v1/media/analyze rejects an invalid format with 400', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/media/analyze')
    .send({ text: 'Irgendein Text zur Analyse.', format: 'nicht-existent', depth: 'standard', focuses: [] });
  assert.strictEqual(res.status, 400);
  assert.strictEqual(typeof res.body.error, 'string');
});

test('POST /api/v1/media/analyze rejects an invalid focus with 400', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/media/analyze')
    .send({ text: 'Text.', format: 'artikel', depth: 'standard', focuses: ['summary', 'evil-focus'] });
  assert.strictEqual(res.status, 400);
});

test('POST /api/v1/media/analyze rejects an invalid depth with 400', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/media/analyze')
    .send({ text: 'Text.', format: 'artikel', depth: 'ultra-deep', focuses: [] });
  assert.strictEqual(res.status, 400);
});

test('POST /api/v1/media/analyze rejects missing url and text with 400', async () => {
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/media/analyze')
    .send({ format: 'artikel', depth: 'standard', focuses: [] });
  assert.strictEqual(res.status, 400);
});

// M2: lastRefresh.errors[] can carry up to 200 chars of raw upstream response body (see
// bundestagDip.ts' fetchJson error message) — /health must never echo that raw text back;
// only a count and the source names (the part before the first ':', e.g. "DIP"/"RSS") survive.
test('GET /api/v1/health: lastRefresh.errors are reduced to source name + count, no raw upstream body', async () => {
  const rawUpstreamBody = 'x'.repeat(180) + ' SECRET_UPSTREAM_BODY_MARKER';
  cache.set('lastRefresh', {
    at: new Date().toISOString(),
    errors: [`DIP: HTTP 500 — ${rawUpstreamBody}`, `RSS: HTTP 503`],
  });

  const app = createApp();
  const res = await request(app).get('/api/v1/health');

  assert.strictEqual(res.status, 200);
  assert.ok(!res.text.includes('SECRET_UPSTREAM_BODY_MARKER'), 'must not leak the raw upstream body');
  assert.ok(!res.text.includes('x'.repeat(180)), 'must not leak the raw upstream body');
  assert.strictEqual(res.body.lastRefresh.errorCount, 2);
  assert.deepStrictEqual(res.body.lastRefresh.errorSources, ['DIP', 'RSS']);
});
