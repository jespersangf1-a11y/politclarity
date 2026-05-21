import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useLiveDataStore } from '@/store/liveDataStore';

// Hook für Übersichts-Screens: pull-to-refresh, App-Resume-Refresh,
// und stille 2-Minuten-Hintergrund-Aktualisierung.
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

  return {
    refreshing: status === 'loading',
    lastBulkFetchAt,
    apiOnline,
    refresh: refreshAll,
  };
}
