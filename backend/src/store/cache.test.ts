import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Eigenes, wegwerfbares DATA_DIR. cache.ts liest process.env.CACHE_DIR beim Import,
// deshalb MUSS die Zuweisung vor dem (dynamischen) Import stehen.
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'politclarity-cache-'));
process.env.CACHE_DIR = TMP_DIR;
const CACHE_FILE = path.join(TMP_DIR, 'cache.json');
const CACHE_TMP = CACHE_FILE + '.tmp';

test('cache.set schreibt in das per CACHE_DIR gesetzte Verzeichnis', async () => {
  const { cache } = await import('./cache');
  cache.set('topics', { 'dip-1': { id: 'dip-1' } });
  assert.ok(fs.existsSync(CACHE_FILE), 'cache.json muss im temporären DATA_DIR liegen');
  const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
  assert.equal(parsed.topics.data['dip-1'].id, 'dip-1');
  assert.ok(!fs.existsSync(CACHE_TMP), 'nach erfolgreichem Write darf keine .tmp-Datei uebrig bleiben');
});

test('atomarer Write: ein abgebrochener Mid-Write laesst die echte cache.json intakt', async () => {
  const { cache } = await import('./cache');
  // Gueltigen Ausgangszustand herstellen.
  cache.set('topics', { 'dip-OK': { id: 'dip-OK' } });
  const before = fs.readFileSync(CACHE_FILE, 'utf-8');

  // Mid-Write simulieren: writeFileSync schreibt nur die halbe Nutzlast und wirft dann.
  const realWrite = fs.writeFileSync;
  (fs as any).writeFileSync = (p: string, data: any) => {
    const s = String(data);
    realWrite.call(fs, p as any, s.slice(0, Math.floor(s.length / 2)) as any);
    throw new Error('simulierter ENOSPC mitten im Write');
  };
  try {
    cache.set('topics', { 'dip-NEU': { id: 'dip-NEU' } }); // persist() faengt den Fehler intern ab
  } finally {
    (fs as any).writeFileSync = realWrite; // Patch IMMER zuruecknehmen
  }

  const after = fs.readFileSync(CACHE_FILE, 'utf-8');
  assert.doesNotThrow(() => JSON.parse(after), 'cache.json muss weiterhin gueltiges JSON sein');
  assert.equal(after, before, 'ein fehlgeschlagener Mid-Write darf die echte cache.json nicht anfassen');
});
