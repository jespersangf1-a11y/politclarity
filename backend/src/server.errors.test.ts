import { test } from 'node:test';
import assert from 'node:assert';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';

// server.ts exports a createApp() FACTORY (from Tasks 4-7), not a fixed `app` — every
// call builds a fresh Express instance so tests don't share rate-limiter/CORS state.
// createApp() reads ALLOWED_ORIGINS/REFRESH_TOKEN from env at call time, so it's enough
// to set them once before any createApp() call in this file (mirrors server.test.ts).
process.env.REFRESH_TOKEN = 'test-secret';
process.env.ALLOWED_ORIGINS = 'https://app.example.com';

import { createApp, errorHandler } from './server';
import { SsrfError } from './adapters/safeFetch';

// 1) A route that throws (via next(err)) must yield a generic JSON body
//    with NO upstream message and NO stack detail leaked to the client.
test('errorHandler: thrown route error -> generic JSON 500, no detail leak', async () => {
  const mini = express();
  mini.get('/throw', (_req, _res, next) => {
    next(new Error('SECRET upstream detail from provider'));
  });
  mini.use(errorHandler);

  const res = await request(mini).get('/throw');

  assert.strictEqual(res.status, 500);
  assert.ok(
    String(res.headers['content-type']).includes('application/json'),
    'response must be JSON',
  );
  assert.strictEqual(res.body.error, 'Interner Fehler');

  const raw = res.text; // raw serialized JSON body
  assert.ok(!raw.includes('SECRET upstream detail'), 'must not leak upstream message');
  assert.ok(!raw.includes(' at '), 'must not leak a stack trace');
  assert.ok(!/\bError:/.test(raw), 'must not leak Error class detail');
});

// 2) An oversized JSON body must become a defined JSON 413/400 via the
//    central middleware (unit-level: same middleware ordering as server.ts).
test('errorHandler: oversized JSON body -> defined JSON 413/400', async () => {
  const mini = express();
  mini.use(express.json({ limit: '10kb' }));
  mini.post('/echo', (req, res) => res.json({ ok: true, got: req.body }));
  mini.use(errorHandler);

  const big = JSON.stringify({ blob: 'x'.repeat(50 * 1024) }); // ~50kb > 10kb

  const res = await request(mini)
    .post('/echo')
    .set('Content-Type', 'application/json')
    .send(big);

  assert.ok(res.status === 413 || res.status === 400, `expected 413/400, got ${res.status}`);
  assert.ok(
    String(res.headers['content-type']).includes('application/json'),
    'body-parser error must be JSON, not HTML',
  );
  assert.strictEqual(res.body.error, 'Interner Fehler');
});

// 3) Malformed (unparsable) JSON must also become a defined JSON 400, not HTML.
test('errorHandler: malformed JSON body -> JSON 400', async () => {
  const mini = express();
  mini.use(express.json());
  mini.post('/echo', (req, res) => res.json({ ok: true, got: req.body }));
  mini.use(errorHandler);

  const res = await request(mini)
    .post('/echo')
    .set('Content-Type', 'application/json')
    .send('{not valid json');

  assert.strictEqual(res.status, 400);
  assert.ok(
    String(res.headers['content-type']).includes('application/json'),
    'body-parser parse error must be JSON, not HTML',
  );
  assert.strictEqual(res.body.error, 'Interner Fehler');
});

// 4) CROSS-TASK: SsrfError (Task 3, backend/src/adapters/safeFetch.ts) must map to 400,
//    not 500 — a blocked /media/analyze URL is a client-facing 4xx, not a server crash.
//    SsrfError carries no .status/.statusCode of its own, so this only passes if
//    errorHandler special-cases `instanceof SsrfError`.
test('errorHandler: SsrfError -> generic JSON 400, no detail leak', async () => {
  const mini = express();
  mini.get('/blocked', (_req, _res, next) => {
    next(new SsrfError('Interne Adresse blockiert: 169.254.169.254'));
  });
  mini.use(errorHandler);

  const res = await request(mini).get('/blocked');

  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.error, 'Interner Fehler');
  assert.ok(!res.text.includes('169.254.169.254'), 'must not leak the blocked address');
  assert.ok(!res.text.includes('SsrfError'), 'must not leak the error class name');
});

// 5) zod validation errors must also map to 400 (e.g. mediaAnalysis.ts's
//    LLMAnalysisSchema.parse() can throw a genuine ZodError today).
test('errorHandler: zod ZodError -> generic JSON 400, no detail leak', async () => {
  const mini = express();
  mini.get('/validate', (_req, _res, next) => {
    try {
      z.object({ name: z.string() }).parse({ name: 42 });
    } catch (e) {
      next(e);
    }
  });
  mini.use(errorHandler);

  const res = await request(mini).get('/validate');

  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.error, 'Interner Fehler');
  assert.ok(!res.text.includes('ZodError'), 'must not leak the error class name');
  assert.ok(!res.text.includes('invalid_type'), 'must not leak zod issue detail');
});

// 6) The REAL exported app (via createApp()) wires express.json() + errorHandler so that
//    an oversized body on a real route returns JSON 413, not Express default HTML.
test('real app: oversized JSON body on a real route -> JSON 413, not HTML', async () => {
  const app = createApp();
  const big = JSON.stringify({ text: 'x'.repeat(200 * 1024), format: 'artikel' }); // > default 100kb

  const res = await request(app)
    .post('/api/v1/media/analyze')
    .set('Content-Type', 'application/json')
    .send(big);

  assert.strictEqual(res.status, 413);
  assert.ok(
    String(res.headers['content-type']).includes('application/json'),
    'must not return Express default HTML',
  );
  assert.strictEqual(res.body.error, 'Interner Fehler');
  assert.ok(!res.text.includes('<!DOCTYPE'), 'must not return an HTML error page');
});

// 7) CROSS-TASK end-to-end: a real POST /media/analyze with a URL pointing at a blocked
//    (loopback) address must come back as a 4xx through the real pipeline —
//    contentFetcher -> safeFetch throws SsrfError -> route's catch(e) -> next(e) ->
//    errorHandler -> 400. No mocking: 127.0.0.1 is a literal IP, so safeFetch blocks it
//    synchronously (no DNS lookup, no real network call needed).
test('real app: POST /media/analyze with a blocked URL -> generic JSON 400, no detail leak', async () => {
  const app = createApp();

  const res = await request(app)
    .post('/api/v1/media/analyze')
    .send({ url: 'http://127.0.0.1/secret', format: 'artikel', depth: 'standard', focuses: [] });

  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.error, 'Interner Fehler');
  assert.ok(!res.text.includes('127.0.0.1'), 'must not leak the blocked address');
  assert.ok(!res.text.includes('SsrfError'), 'must not leak the error class name');
});
