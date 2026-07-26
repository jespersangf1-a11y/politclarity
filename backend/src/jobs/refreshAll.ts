import { fetchRecentVorgaenge } from '../adapters/bundestagDip';
import { fetchBverfgFeed } from '../adapters/bverfg';
import { fetchCurrentBundestagMandates } from '../adapters/abgeordnetenwatch';
import { fetchAllRssNews } from '../adapters/rssNews';
import { cache } from '../store/cache';
import { mapAwPolitician, mapBverfgToTopic, mapVorgangToTopic, mapRssToTopic, BackendTopic } from '../store/mappers';

// Guten Cache nie mit {} plaetten, wenn ALLE Quellen fehlgeschlagen sind.
// Schreiben ist nur ok, wenn wir echte Topics haben ODER der Lauf sauber war.
export function shouldCommitTopics(topicsLength: number, errorsLength: number): boolean {
  return topicsLength > 0 || errorsLength === 0;
}

export interface RefreshResult {
  topics: number;
  politicians: number;
  errors: string[];
}

// Single-Flight: gleichzeitige Aufrufer teilen sich EINE laufende Ausführung.
// Nach dem Settle wird die Sperre gelöst, sodass ein späterer Aufruf neu läuft.
export function makeSingleFlight<T>(fn: () => Promise<T>): () => Promise<T> {
  let inFlight: Promise<T> | null = null;
  return () => {
    if (!inFlight) {
      inFlight = fn().finally(() => { inFlight = null; });
    }
    return inFlight;
  };
}

async function runRefreshAll(): Promise<RefreshResult> {
  const errors: string[] = [];
  const topics: BackendTopic[] = [];

  try {
    const vorgaenge = await fetchRecentVorgaenge(20);
    topics.push(...vorgaenge.map(mapVorgangToTopic));
    console.log(`[refresh] DIP: ${vorgaenge.length} Vorgänge`);
  } catch (e: any) {
    errors.push(`DIP: ${e.message}`);
  }

  try {
    const bverfg = await fetchBverfgFeed(8);
    topics.push(...bverfg.map((b, i) => mapBverfgToTopic(b, i)));
    console.log(`[refresh] BVerfG: ${bverfg.length} Items`);
  } catch (e: any) {
    errors.push(`BVerfG: ${e.message}`);
  }

  // Aktuelle Politik-Nachrichten aus offenen RSS-Feeds (Tagesschau, Bundestag, Bundesregierung)
  try {
    const rss = await fetchAllRssNews(8);
    topics.push(...rss.map((r, i) => mapRssToTopic(r, i)));
    console.log(`[refresh] RSS: ${rss.length} Items`);
  } catch (e: any) {
    errors.push(`RSS: ${e.message}`);
  }

  const topicMap: Record<string, BackendTopic> = {};
  topics.forEach((t) => { topicMap[t.id] = t; });
  if (shouldCommitTopics(topics.length, errors.length)) {
    cache.set('topics', topicMap);
  } else {
    console.warn('[refresh] Topics-Write uebersprungen — Totalausfall, alter Cache bleibt erhalten');
  }

  let politicianCount = 0;
  try {
    const mandates = await fetchCurrentBundestagMandates(120);
    const mapped = mandates.map(mapAwPolitician);
    politicianCount = mapped.length;
    const map: Record<string, any> = {};
    mapped.forEach((p) => { map[p.id] = p; });
    cache.set('politicians', map);
    console.log(`[refresh] abgeordnetenwatch: ${mapped.length} Mandate`);
  } catch (e: any) {
    errors.push(`AW: ${e.message}`);
  }

  cache.set('lastRefresh', { at: new Date().toISOString(), errors });
  return { topics: topics.length, politicians: politicianCount, errors };
}

export const refreshAll: () => Promise<RefreshResult> = makeSingleFlight(runRefreshAll);

if (require.main === module) {
  refreshAll().then((r) => {
    console.log(`Refresh OK — Topics: ${r.topics}, Politiker:innen: ${r.politicians}`);
    if (r.errors.length) console.log('Errors:', r.errors);
    process.exit(0);
  }).catch((e) => {
    console.error('Refresh failed', e);
    process.exit(1);
  });
}
