import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useLiveDataStore } from '@/store/liveDataStore';
import { IS_LIVE_BACKEND } from '@/utils/env';

// Hook für Übersichts-Screens: pull-to-refresh, App-Resume-Refresh,
// und stille 2-Minuten-Hintergrund-Aktualisierung.
//
// Die automatischen Trigger (Mount / 2-Min-Timer / AppState-Resume) rufen
// refreshAll() UNFORCED auf — sie werden von der 30s-Bulk-Koaleszenz
// erfasst. Das an die UI zurückgegebene `refresh` (z.B. Pull-to-Refresh)
// ruft refreshAll(true) FORCED auf und umgeht die Koaleszenz immer, damit
// ein manueller Pull immer einen Netzwerk-Request ausloest.
//
// Demo-Modus (!IS_LIVE_BACKEND): es gibt kein Backend, gegen das automatisch
// gepollt werden müsste — die Bildschirme zeigen ohnehin ihren statischen
// Demo-Zustand. Die automatischen Trigger (Mount-Fetch / 2-Min-Timer /
// AppState-Resume-Fetch) bleiben deshalb komplett aus; nur das manuelle
// `refresh()` (Pull-to-Refresh) unten bleibt nutzbar.
export function useLiveAll() {
  const refreshAll = useLiveDataStore((s) => s.refreshAll);
  const status = useLiveDataStore((s) => s.bulkFetchStatus);
  const lastBulkFetchAt = useLiveDataStore((s) => s.lastBulkFetchAt);
  const apiOnline = useLiveDataStore((s) => s.apiOnline);
  const checkApi = useLiveDataStore((s) => s.checkApi);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initial-Fetch
  useEffect(() => {
    if (!IS_LIVE_BACKEND) return;
    refreshAll();
    checkApi();
  }, [refreshAll, checkApi]);

  // Hintergrund-Refresh alle 2 Min, nur waehrend die App im Vordergrund ist
  // ('active'), plus AppState-Resume-Refresh — beide teilen sich denselben
  // AppState-Listener, damit der Timer nie doppelt laeuft: 'active' (re)startet
  // ihn (immer erst clearInterval, dann neu setInterval) und loest zugleich
  // den Resume-Refresh aus; 'background'/'inactive' stoppt ihn.
  useEffect(() => {
    if (!IS_LIVE_BACKEND) return;

    const clearTimer = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    const startTimer = () => {
      clearTimer();
      timerRef.current = setInterval(() => {
        refreshAll();
        checkApi();
      }, 2 * 60 * 1000);
    };

    if (AppState.currentState === 'active') startTimer();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        startTimer();
        refreshAll();
        checkApi();
      } else {
        clearTimer();
      }
    });

    return () => {
      sub.remove();
      clearTimer();
    };
  }, [refreshAll, checkApi]);

  // Manuelles Refresh (Pull-to-Refresh) — immer forciert, umgeht die
  // 30s-Koaleszenz, damit der Nutzer nie einen No-Op-Pull sieht. Bleibt auch
  // im Demo-Modus nutzbar (dataService liefert dort sein eigenes
  // statisches Ergebnis).
  const refresh = useCallback(() => refreshAll(true), [refreshAll]);

  return {
    refreshing: status === 'loading',
    lastBulkFetchAt,
    apiOnline,
    refresh,
  };
}
