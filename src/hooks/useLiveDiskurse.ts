import { useEffect, useState } from 'react';
import { fetchDiskurse, fetchDiskurs, BackendDiskurs } from '@/data/dataService';

interface ListState {
  diskurse: BackendDiskurs[];
  loading: boolean;
  error: string | null;
}

let listCache: BackendDiskurs[] | null = null;
let listAt = 0;
const TTL = 10 * 60_000;

export function useLiveDiskurse(): ListState {
  const [list, setList] = useState<BackendDiskurs[]>(listCache || []);
  const [loading, setLoading] = useState(listCache === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (listCache && Date.now() - listAt < TTL) return;
    let active = true;
    setLoading(true);
    fetchDiskurse()
      .then((r) => {
        listCache = r; listAt = Date.now();
        if (!active) return;
        setList(r); setError(null);
      })
      .catch((e) => { if (active) setError(e?.message || 'Fehler beim Laden'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { diskurse: list, loading, error };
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
    // Optimistic: aus Liste-Cache vorbelegen
    const fromCache = listCache?.find((d) => d.id === id);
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
