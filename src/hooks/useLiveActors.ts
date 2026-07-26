import { useEffect, useState } from 'react';
import { fetchActors, BackendActor } from '@/data/dataService';

interface State {
  actors: BackendActor[];
  loading: boolean;
  error: string | null;
}

// Modul-globaler Cache, damit wir nicht bei jedem Mount neu fetchen
let cache: BackendActor[] | null = null;
let cacheAt = 0;
const TTL_MS = 5 * 60_000;

export function useLiveActors(): State {
  const [actors, setActors] = useState<BackendActor[]>(cache || []);
  const [loading, setLoading] = useState(cache === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fresh = cache && Date.now() - cacheAt < TTL_MS;
    if (fresh) return;
    let active = true;
    setLoading(true);
    fetchActors()
      .then((list) => {
        cache = list;
        cacheAt = Date.now();
        if (!active) return;
        setActors(list);
        setError(null);
      })
      .catch((e) => { if (active) setError(e?.message || 'Akteure konnten nicht geladen werden'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { actors, loading, error };
}

export function groupActors(list: BackendActor[]): Record<'parteien' | 'ministerien' | 'institutionen', BackendActor[]> {
  return {
    parteien: list.filter((a) => a.group === 'parteien'),
    ministerien: list.filter((a) => a.group === 'ministerien'),
    institutionen: list.filter((a) => a.group === 'institutionen'),
  };
}
