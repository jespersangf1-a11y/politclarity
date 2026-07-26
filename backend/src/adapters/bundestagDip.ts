// Bundestag DIP — https://search.dip.bundestag.de
// Auth: API-Key als HTTP-Header (nicht mehr als URL-Param laut Doku 2024)
// Doku: https://dip.bundestag.de/über-dip/hilfe/api
// Der API-Key wird AUSSCHLIESSLICH aus process.env.DIP_API_KEY gelesen — kein Code-Fallback.
// Ohne Key wird die DIP-Quelle übersprungen (return [] aus fetchRecentVorgaenge),
// analog zum Verhalten bei fehlendem ANTHROPIC_API_KEY.

import { safeFetch, readTextCapped } from './safeFetch';

const DIP_BASE = 'https://search.dip.bundestag.de/api/v1';

/** Liest den DIP-API-Key ausschließlich aus der Umgebung. Kein Code-Fallback. */
export function getDipApiKey(): string | undefined {
  return process.env.DIP_API_KEY;
}

let warnedNoKey = false;
function warnNoKeyOnce(): void {
  if (warnedNoKey) return;
  warnedNoKey = true;
  console.warn(
    '[DIP] DIP_API_KEY nicht gesetzt — DIP-Quelle wird übersprungen. ' +
      'Setze DIP_API_KEY in backend/.env, um Bundestags-Vorgänge zu laden.',
  );
}

export interface DipVorgang {
  id: string;
  titel: string;
  vorgangstyp: string;
  initiative: string[];
  beratungsstand?: string;
  datum?: string;
  url?: string;
}

async function fetchJson<T>(path: string): Promise<T> {
  const url = `${DIP_BASE}${path}${path.includes('?') ? '&' : '?'}format=json`;
  // I2: safeFetch statt fetchWithTimeout — validiert die Ziel-URL UND jede Redirect-Location
  // gegen private/interne Adressbereiche (SSRF-Schutz), nicht nur den initialen Host.
  const res = await safeFetch(url, {
    headers: {
      'Authorization': `ApiKey ${getDipApiKey() ?? ''}`,
      'Accept': 'application/json',
      'User-Agent': 'politclarity-backend/0.1',
    },
    timeoutMs: 12_000,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`DIP ${path}: HTTP ${res.status}${body ? ' — ' + body.slice(0, 200) : ''}`);
  }
  return JSON.parse(await readTextCapped(res)) as T;
}

export async function fetchRecentVorgaenge(limit = 30): Promise<DipVorgang[]> {
  if (!getDipApiKey()) {
    warnNoKeyOnce();
    return [];
  }
  try {
    // f.zuordnung=BT filtert auf Bundestags-Vorgänge
    const data: any = await fetchJson(`/vorgang?f.zuordnung=BT&format=json`);
    const docs = data.documents || [];
    return docs.slice(0, limit).map((v: any) => ({
      id: String(v.id),
      titel: v.titel || 'Ohne Titel',
      vorgangstyp: v.vorgangstyp || '',
      initiative: v.initiative || [],
      beratungsstand: v.beratungsstand || undefined,
      datum: v.datum || undefined,
      url: v.id ? `https://dip.bundestag.de/vorgang/${v.id}` : undefined,
    }));
  } catch (e: any) {
    console.warn('[DIP] fetchRecentVorgaenge failed:', e.message);
    return [];
  }
}
