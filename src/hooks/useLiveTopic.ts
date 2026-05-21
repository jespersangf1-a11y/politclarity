import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useLiveDataStore } from '@/store/liveDataStore';
import { topics as fallback } from '@/data/topics';
import { URGENCY, UrgencyClass } from '@/data/freshness';
import type { Topic } from '@/data/types';

interface UseLiveTopicResult {
  topic: Topic | undefined;
  refreshing: boolean;
  lastFetchedAt: number | null;
  error: string | null;
  refresh: () => void;
}

// Wird auf Detail-Seiten verwendet: zieht das Topic frisch, refresht es
// periodisch nach urgencyClass, und triggert beim App-Resume neu.
export function useLiveTopic(id: string): UseLiveTopicResult {
  const live = useLiveDataStore((s) => s.topics[id]);
  const status = useLiveDataStore((s) => s.fetchStatusByTopic[id]);
  const lastFetchedAt = useLiveDataStore((s) => s.lastFetchedAtByTopic[id] ?? null);
  const error = useLiveDataStore((s) => s.errorByTopic[id] ?? null);
  const refresh = useLiveDataStore((s) => s.refreshTopic);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initial-Fetch beim Mount
  useEffect(() => {
    if (!id) return;
    refresh(id);
  }, [id, refresh]);

  // Periodisches Refresh basierend auf urgencyClass
  useEffect(() => {
    if (!id) return;
    const topic = (live || fallback[id]) as Topic | undefined;
    const cls: UrgencyClass = (topic?.urgencyClass as UrgencyClass) || 'regular';
    const intervalMs = URGENCY[cls].targetMaxAgeMin * 60 * 1000;

    // Für Demo: harte Untergrenze von 20 s, damit man Live-Refresh sieht
    // (in Produktion würde man das Target benutzen — aber 5 Min reicht).
    const ms = Math.max(20_000, Math.min(intervalMs, 5 * 60 * 1000));

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      refresh(id);
    }, ms);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id, live, refresh]);

  // AppState: bei Resume sofort refreshen
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh(id);
    });
    return () => sub.remove();
  }, [id, refresh]);

  return {
    topic: live || fallback[id],
    refreshing: status === 'loading',
    lastFetchedAt,
    error,
    refresh: () => refresh(id),
  };
}
