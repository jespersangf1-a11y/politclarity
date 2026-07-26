import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDiskurse, fetchDiskurs, BackendDiskurs } from '@/data/dataService';
import { createModuleCache } from './moduleCache';

interface ListState {
  diskurse: BackendDiskurs[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const diskurseListCache = createModuleCache<BackendDiskurs[]>();
const TTL = 10 * 60_000;

export function useLiveDiskurse(): ListState {
  const [list, setList] = useState<BackendDiskurs[]>(diskurseListCache.read() || []);
  const [loading, setLoading] = useState(diskurseListCache.read() === null);
  const [error, setError] = useState<string | null>(null);

  // Mounted-Flag über die gesamte Hook-Lebensdauer, damit sowohl der initiale
  // Load-Effekt als auch spätere refresh()-Aufrufe kein setState nach Unmount
  // auslösen.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetchDiskurse();
      diskurseListCache.write(r);
      if (!mountedRef.current) return;
      setList(r);
      setError(null);
    } catch (e: any) {
      if (mountedRef.current) setError(e?.message || 'Fehler beim Laden');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    diskurseListCache.clear();
    await load();
  }, [load]);

  useEffect(() => {
    if (diskurseListCache.isFresh(TTL)) return;
    load();
  }, [load]);

  return { diskurse: list, loading, error, refresh };
}

interface DetailState {
  diskurs: BackendDiskurs | null;
  loading: boolean;
  error: string | null;
}

export function useLiveDiskurs(id: string | undefined): DetailState {
  const [diskurs, setDiskurs] = useState<BackendDiskurs | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    // Optimistic: aus dem gemeinsamen Liste-Cache vorbelegen
    const fromCache = diskurseListCache.read()?.find((d) => d.id === id);
    if (fromCache) setDiskurs(fromCache);

    setLoading(true);
    fetchDiskurs(id)
      .then((r) => {
        if (!active) return;
        if (r) { setDiskurs(r); setError(null); }
        else if (!fromCache) { setError('Diskurs nicht gefunden'); }
      })
      .catch((e) => { if (active) setError(e?.message || 'Fehler beim Laden'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  return { diskurs, loading, error };
}
