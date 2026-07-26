import { test } from 'node:test';
import assert from 'node:assert';
import { getDipApiKey, fetchRecentVorgaenge } from './bundestagDip';

test('getDipApiKey returns undefined when DIP_API_KEY is unset', () => {
  const prev = process.env.DIP_API_KEY;
  delete process.env.DIP_API_KEY;
  try {
    assert.strictEqual(getDipApiKey(), undefined);
  } finally {
    if (prev !== undefined) process.env.DIP_API_KEY = prev;
  }
});

test('fetchRecentVorgaenge resolves to [] (guarded, no throw) when key is missing', async () => {
  const prev = process.env.DIP_API_KEY;
  delete process.env.DIP_API_KEY;
  try {
    const result = await fetchRecentVorgaenge();
    assert.deepStrictEqual(result, []);
  } finally {
    if (prev !== undefined) process.env.DIP_API_KEY = prev;
  }
});
