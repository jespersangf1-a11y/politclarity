import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
process.env.CACHE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'politclarity-pcache-'));

import { test } from 'node:test';
import assert from 'node:assert';

test('storePoliticianProfile: angereichertes Profil ueberlebt einen politicians-Overwrite', async () => {
  const { cache } = await import('./cache');
  const { readCachedPolitician, storePoliticianProfile } = await import('./politicianCache');

  storePoliticianProfile({ id: 'aw-42', fullName: 'Erika Mustermann', longDescription: 'reich' });
  // Der Refresh-Job schreibt die Bulk-Liste neu — das darf die Profile NICHT plaetten:
  cache.set('politicians', { 'aw-1': { id: 'aw-1', fullName: 'Max Basic' } });

  const got = readCachedPolitician('aw-42');
  assert.ok(got, 'Profil muss weiterhin lesbar sein');
  assert.equal(got!.data.longDescription, 'reich');
});

test('readCachedPolitician: angereichertes Profil hat Vorrang vor der Bulk-Liste', async () => {
  const { cache } = await import('./cache');
  const { readCachedPolitician, storePoliticianProfile } = await import('./politicianCache');
  cache.set('politicians', { 'aw-7': { id: 'aw-7', fullName: 'Bulk' } });
  storePoliticianProfile({ id: 'aw-7', fullName: 'Bulk', longDescription: 'angereichert' });
  assert.equal(readCachedPolitician('aw-7')!.data.longDescription, 'angereichert');
});

test('storePoliticianProfile: zwei aufeinanderfolgende Stores ueberleben beide (Lost-Update-Fix)', async () => {
  const { readCachedPolitician, storePoliticianProfile } = await import('./politicianCache');
  storePoliticianProfile({ id: 'aw-100', fullName: 'A' });
  storePoliticianProfile({ id: 'aw-200', fullName: 'B' });
  assert.ok(readCachedPolitician('aw-100'), 'aw-100 muss erhalten bleiben');
  assert.ok(readCachedPolitician('aw-200'), 'aw-200 darf aw-100 nicht ueberschrieben haben');
});
