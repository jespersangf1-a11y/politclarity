import { test } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';

// Env wird von createApp() beim Aufruf gelesen (nicht beim Import), analog zu server.test.ts.
process.env.REFRESH_TOKEN = 'test-secret';
process.env.ALLOWED_ORIGINS = 'https://app.example.com';

import { createApp } from './server';

// C2 regression: ohne `app.set('trust proxy', N)` ignoriert Express X-Forwarded-For komplett
// und req.ip ist für JEDEN Request identisch (die eine Loopback-Adresse der Test-/Edge-Proxy-
// Verbindung) — der IP-basierte Rate-Limiter behandelt dann ALLE Clients hinter dem Plattform-
// Proxy (Render/Fly) als einen einzigen Client und ein Client kann alle anderen aussperren.
// Mit trust proxy=1 (gesetzt in createApp(), Default über TRUST_PROXY) wird genau 1 Hop aus
// X-Forwarded-For als Client-IP übernommen, sodass zwei verschiedene XFF-Werte getrennte
// Limiter-Buckets bekommen.
test('trust proxy: rate limiter keys per X-Forwarded-For client, not the shared proxy address', async () => {
  const app = createApp();

  // Client A (X-Forwarded-For: 1.1.1.1) erschöpft das strenge Limit (8/15min) auf
  // /api/v1/media/analyze. Leerer Body -> Handler antwortet 400 vor jedem Netzwerk-Call;
  // der Limiter zählt trotzdem jeden Request.
  let lastA: request.Response | undefined;
  for (let i = 0; i < 9; i++) {
    lastA = await request(app)
      .post('/api/v1/media/analyze')
      .set('X-Forwarded-For', '1.1.1.1')
      .send({});
  }
  assert.strictEqual(lastA!.status, 429, 'client A must be rate-limited after 9 requests');
  assert.strictEqual(lastA!.body.code, 'RATE_LIMITED');

  // Client B (andere X-Forwarded-For-Adresse) darf NICHT von Client A's Limit betroffen sein.
  const resB = await request(app)
    .post('/api/v1/media/analyze')
    .set('X-Forwarded-For', '2.2.2.2')
    .send({});
  assert.notStrictEqual(resB.status, 429, 'client B must not inherit client A\'s rate limit');
});

test('trust proxy: req.ip reflects the X-Forwarded-For client behind the trusted hop', async () => {
  const app = createApp();
  app.get('/__debug-ip', (req, res) => res.json({ ip: req.ip }));

  const res = await request(app).get('/__debug-ip').set('X-Forwarded-For', '203.0.113.7');
  assert.strictEqual(res.body.ip, '203.0.113.7');
});
