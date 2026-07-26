import fs from 'fs';
import path from 'path';

// In Produktion/Deploy (Render/Fly) kann der Cache auf ein beschreibbares,
// persistentes Volume gelegt werden; Tests setzen ein temporaeres Verzeichnis.
const DATA_DIR = process.env.CACHE_DIR || path.join(__dirname, '..', '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'cache.json');
const CACHE_TMP = CACHE_FILE + '.tmp';

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

let memoryCache: Record<string, { data: any; updatedAt: string }> = {};

if (fs.existsSync(CACHE_FILE)) {
  try {
    memoryCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
  } catch (e: any) {
    // Parse-Fehler NICHT verschlucken — sonst laeuft der Server still mit leerem Cache.
    console.warn('[cache] cache.json nicht lesbar, starte mit leerem Cache:', e.message);
  }
}

// Atomarer Write: erst in .tmp schreiben, dann per rename ueber die echte Datei
// ziehen. rename ist auf POSIX und Windows atomar (libuv MoveFileEx mit
// REPLACE_EXISTING) — ein abgebrochener Write hinterlaesst nie eine halb
// geschriebene cache.json.
function persist() {
  try {
    fs.writeFileSync(CACHE_TMP, JSON.stringify(memoryCache, null, 2));
    fs.renameSync(CACHE_TMP, CACHE_FILE);
  } catch (e: any) {
    console.warn('[cache] persist failed:', e.message);
  }
}

export const cache = {
  get<T>(key: string): { data: T; updatedAt: string } | undefined {
    return memoryCache[key];
  },
  set<T>(key: string, data: T) {
    memoryCache[key] = { data, updatedAt: new Date().toISOString() };
    persist();
  },
  all() {
    return memoryCache;
  },
};
