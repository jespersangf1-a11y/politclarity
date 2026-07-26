// abgeordnetenwatch.de v2 — offene API, JSON-API-Standard
// https://www.abgeordnetenwatch.de/api

import { safeFetch, readTextCapped } from './safeFetch';

const BASE = 'https://www.abgeordnetenwatch.de/api/v2';

export interface AwPolitician {
  id: number;
  label: string;
  party: string | null;
  occupation: string | null;
  constituency: string | null;
  url: string;
}

async function fetchJson<T>(path: string): Promise<T> {
  // I2: safeFetch statt fetchWithTimeout — validiert die Ziel-URL UND jede Redirect-Location
  // gegen private/interne Adressbereiche (SSRF-Schutz), nicht nur den initialen Host.
  const res = await safeFetch(`${BASE}${path}`, {
    headers: {
      'User-Agent': 'politclarity-backend/0.1',
      'Accept': 'application/json',
    },
    timeoutMs: 12_000,
  });
  if (!res.ok) {
    throw new Error(`abgeordnetenwatch ${path}: HTTP ${res.status}`);
  }
  return JSON.parse(await readTextCapped(res)) as T;
}

// Holt aktuelle Wahlperiode des Bundestags (parliament_id 5)
export async function getCurrentBundestagParliamentPeriodId(): Promise<number> {
  const data: any = await fetchJson('/parliament-periods?parliament[entity.id]=5&type=legislature&sort_by=start_date_period&sort_direction=desc&pager_limit=1');
  const first = data.data?.[0];
  if (!first) throw new Error('Keine aktuelle Wahlperiode gefunden');
  return first.id;
}

// Direktere Variante: alle Abgeordneten der aktuellen Wahlperiode via candidacies-mandates
export async function fetchCurrentBundestagMandates(limit = 100): Promise<AwPolitician[]> {
  try {
    const periodId = await getCurrentBundestagParliamentPeriodId();
    const data: any = await fetchJson(`/candidacies-mandates?parliament_period=${periodId}&type=mandate&pager_limit=${limit}`);
    const out: AwPolitician[] = [];
    for (const m of (data.data || [])) {
      const p = m.politician;
      if (!p) continue;
      out.push({
        id: p.id,
        label: p.label || '',
        party: m.fraction_membership?.[0]?.label?.split(' (')[0] || m.party?.label || null,
        occupation: null,
        constituency: m.electoral_data?.constituency?.label || null,
        url: p.abgeordnetenwatch_url || `https://www.abgeordnetenwatch.de/profile/${p.id}`,
      });
    }
    return out;
  } catch (e: any) {
    console.warn('[AW] fetchCurrentBundestagMandates failed:', e.message);
    return [];
  }
}

// Kept for compatibility — sollte jetzt aber selten genutzt werden, da unzuverlässig
export async function fetchPoliticiansByParty(_partyLabel: string, limit = 30): Promise<AwPolitician[]> {
  // Wir laden alle aktuellen Mandate und filtern lokal
  const all = await fetchCurrentBundestagMandates(300);
  return all
    .filter((p) => p.party?.toLowerCase().includes(_partyLabel.toLowerCase().split(' ')[0]))
    .slice(0, limit);
}

export async function fetchPolitician(id: number): Promise<AwPolitician | null> {
  try {
    const data: any = await fetchJson(`/politicians/${id}`);
    const p = data.data;
    if (!p) return null;
    return {
      id: p.id,
      label: p.label,
      party: p.party?.label || null,
      occupation: p.occupation || null,
      constituency: null,
      url: p.abgeordnetenwatch_url || `https://www.abgeordnetenwatch.de/profile/${p.id}`,
    };
  } catch {
    return null;
  }
}
