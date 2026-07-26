import { test } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';

// Env wird von createApp() beim Aufruf gelesen (nicht beim Import), deshalb
// genügt es, sie vor den createApp()-Aufrufen in den Tests zu setzen.
process.env.REFRESH_TOKEN = 'test-secret';
process.env.ALLOWED_ORIGINS = 'https://app.example.com,https://politclarity.app';

import { createApp } from './server';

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
