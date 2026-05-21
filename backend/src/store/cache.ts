import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'cache.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

let memoryCache: Record<string, { data: any; updatedAt: string }> = {};

if (fs.existsSync(CACHE_FILE)) {
  try {
    memoryCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
  } catch {}
}

function persist() {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(memoryCache, null, 2));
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
