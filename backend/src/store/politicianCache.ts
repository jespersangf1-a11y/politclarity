import { cache } from './cache';

// Liest ein Politiker-Objekt aus dem Cache: zuerst die angereicherten
// LLM-Profile (Key "politicianProfiles"), dann die Bulk-Liste aus dem
// Refresh-Job (Key "politicians"). null, wenn nichts gefunden wurde.
export function readCachedPolitician(id: string): { data: any; updatedAt: string } | null {
  const profiles = cache.get<Record<string, any>>('politicianProfiles');
  if (profiles?.data?.[id]) return { data: profiles.data[id], updatedAt: profiles.updatedAt };
  const bulk = cache.get<Record<string, any>>('politicians');
  if (bulk?.data?.[id]) return { data: bulk.data[id], updatedAt: bulk.updatedAt };
  return null;
}

// Speichert ein angereichertes Profil unter dem EIGENEN Key "politicianProfiles",
// damit refreshAll (schreibt nur "politicians") es nie ueberschreibt. Die Map wird
// UNMITTELBAR vor dem Merge frisch aus dem Cache gelesen — verhindert Lost-Update
// gegen den Cron-Refresh und gegen parallele /politicians/:id-Requests.
export function storePoliticianProfile(profile: { id: string; [k: string]: any }): void {
  const current = cache.get<Record<string, any>>('politicianProfiles')?.data || {};
  current[profile.id] = profile;
  cache.set('politicianProfiles', current);
}
