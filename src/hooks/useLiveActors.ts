import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchActors, BackendActor } from '@/data/dataService';
import { createModuleCache } from './moduleCache';

interface State {
  actors: BackendActor[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

// Modul-globaler Cache, damit wir nicht bei jedem Mount neu fetchen
const actorsCache = createModuleCache<BackendActor[]>();
const TTL_MS = 5 * 60_000;

export function useLiveActors(): State {
  const [actors, setActors] = useState<BackendActor[]>(actorsCache.read() || []);
  const [loading, setLoading] = useState(actorsCache.read() === null);
  const [error, setError] = useState<string | null>(null);

  // Mounted-Flag über die gesamte Hook-Lebensdauer, damit sowohl der initiale
  // Load-Effekt als auch spätere refresh()-Aufrufe kein setState nach Unmount
  // auslösen.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Pro-Instanz-Generation-Guard: "latest-wins" — seit refresh() load() mehrfach
  // pro Hook-Lebensdauer auslösen kann, darf eine spät auflösende (überholte)
  // Antwort weder den Cache neu als "frisch" markieren noch den State/Loading-
  // Flag überschreiben (A4 Review-Fix). Anders als ein modul-globaler Guard ist
  // dies PRO HOOK-INSTANZ, damit eine gleichzeitig gemountete zweite Instanz
  // (z.B. Detail-Screen) diese Instanz nicht invalidieren kann (I1 Review-Fix).
  const genRef = useRef(0);

  const load = useCallback(async () => {
    const myGen = ++genRef.current;
    setLoading(true);
    try {
      const list = await fetchActors();
      if (!mountedRef.current || myGen !== genRef.current) return;
      actorsCache.write(list);
      setActors(list);
      setError(null);
    } catch (e: any) {
      if (mountedRef.current && myGen === genRef.current) {
        setError(e?.message || 'Akteure konnten nicht geladen werden');
      }
    } finally {
      if (mountedRef.current && myGen === genRef.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    actorsCache.clear();
    await load();
  }, [load]);

  useEffect(() => {
    if (actorsCache.isFresh(TTL_MS)) return;
    load();
  }, [load]);

  return { actors, loading, error, refresh };
}

export function groupActors(list: BackendActor[]): Record<'parteien' | 'ministerien' | 'institutionen', BackendActor[]> {
  return {
    parteien: list.filter((a) => a.group === 'parteien'),
    ministerien: list.filter((a) => a.group === 'ministerien'),
    institutionen: list.filter((a) => a.group === 'institutionen'),
  };
}
