import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useLiveDataStore } from '@/store/liveDataStore';

// Hook für Übersichts-Screens: pull-to-refresh, App-Resume-Refresh,
// und stille 2-Minuten-Hintergrund-Aktualisierung.
//
// Die automatischen Trigger (Mount / 2-Min-Timer / AppState-Resume) rufen
// refreshAll() UNFORCED auf — sie werden von der 30s-Bulk-Koaleszenz
// erfasst. Das an die UI zurückgegebene `refresh` (z.B. Pull-to-Refresh)
// ruft refreshAll(true) FORCED auf und umgeht die Koaleszenz immer, damit
// ein manueller Pull immer einen Netzwerk-Request ausloest.
export function useLiveAll() {
  const refreshAll = useLiveDataStore((s) => s.refreshAll);
  const status = useLiveDataStore((s) => s.bulkFetchStatus);
  const lastBulkFetchAt = useLiveDataStore((s) => s.lastBulkFetchAt);
  const apiOnline = useLiveDataStore((s) => s.apiOnline);
  const checkApi = useLiveDataStore((s) => s.checkApi);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initial-Fetch
  useEffect(() => {
    refreshAll();
    checkApi();
  }, [refreshAll, checkApi]);

  // Hintergrund-Refresh alle 2 Min
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      refreshAll();
      checkApi();
    }, 2 * 60 * 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [refreshAll, checkApi]);

  // AppState — Resume triggert Refresh
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshAll();
        checkApi();
      }
    });
    return () => sub.remove();
  }, [refreshAll, checkApi]);

  // Manuelles Refresh (Pull-to-Refresh) — immer forciert, umgeht die
  // 30s-Koaleszenz, damit der Nutzer nie einen No-Op-Pull sieht.
  const refresh = useCallback(() => refreshAll(true), [refreshAll]);

  return {
    refreshing: status === 'loading',
    lastBulkFetchAt,
    apiOnline,
    refresh,
  };
}
