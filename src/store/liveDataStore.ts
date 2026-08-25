import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchTopic, fetchTopics, pingApi } from '@/data/dataService';
import type { Topic } from '@/data/types';
import { createRequestGuard, shouldSkipBulkFetch } from './liveFetchGuards';
import { mergeTopics } from './topicMerge';

const CACHE_KEY = '@politclarity:liveCache';

// Modul-globaler Guard: nur die neueste Anfrage pro Key committet ihren State.
const guard = createRequestGuard();
// Bulk-Refreshes (Mount / Resume / Timer) werden innerhalb dieses Fensters koalesziert.
const BULK_COALESCE_MS = 30_000;

type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

interface State {
  topics: Record<string, Topic>;
  fetchStatusByTopic: Record<string, FetchStatus>;
  errorByTopic: Record<string, string | null>;
  lastFetchedAtByTopic: Record<string, number>;
  // global
  hydrated: boolean;
  bulkFetchStatus: FetchStatus;
  lastBulkFetchAt: number | null;
  apiOnline: boolean | null;
  apiLatencyMs: number | null;
  // actions
  hydrate: () => Promise<void>;
  refreshAll: (force?: boolean) => Promise<void>;
  refreshTopic: (id: string) => Promise<void>;
  checkApi: () => Promise<void>;
}

async function persistCache(s: { topics: Record<string, Topic>; lastFetchedAtByTopic: Record<string, number>; lastBulkFetchAt: number | null }) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(s));
  } catch {}
}

export const useLiveDataStore = create<State>((set, get) => ({
  topics: {},
  fetchStatusByTopic: {},
  errorByTopic: {},
  lastFetchedAtByTopic: {},
  hydrated: false,
  bulkFetchStatus: 'idle',
  lastBulkFetchAt: null,
  apiOnline: null,
  apiLatencyMs: null,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          topics: parsed.topics || {},
          lastFetchedAtByTopic: parsed.lastFetchedAtByTopic || {},
          lastBulkFetchAt: parsed.lastBulkFetchAt ?? null,
          hydrated: true,
        });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },

  refreshAll: async (force = false) => {
    if (get().bulkFetchStatus === 'loading') return;
    // `force` (z.B. manuelles Pull-to-Refresh) umgeht die 30s-Koaleszenz —
    // die gilt nur fuer die automatischen Trigger (Mount / Timer / Resume).
    if (!force && shouldSkipBulkFetch(get().lastBulkFetchAt, Date.now(), BULK_COALESCE_MS)) return;
    const token = guard.next('bulk');
    set({ bulkFetchStatus: 'loading' });
    try {
      const data = await fetchTopics();
      if (!guard.isCurrent('bulk', token)) return;
      const now = Date.now();
      // Merge identity-preservingly: unchanged topics keep their previous
      // object reference so memoized consumers don't re-render every poll.
      const merged = mergeTopics(get().topics, data);
      const topicsChanged = merged !== get().topics;
      const next: Record<string, number> = { ...get().lastFetchedAtByTopic };
      Object.keys(data).forEach((id) => { next[id] = now; });
      set({
        ...(topicsChanged ? { topics: merged } : {}),
        bulkFetchStatus: 'success',
        lastBulkFetchAt: now,
        lastFetchedAtByTopic: next,
        apiOnline: true,
      });
      if (topicsChanged) {
        persistCache({ topics: merged, lastFetchedAtByTopic: next, lastBulkFetchAt: now });
      }
    } catch (e: any) {
      if (!guard.isCurrent('bulk', token)) return;
      set({ bulkFetchStatus: 'error', apiOnline: false });
    }
  },

  refreshTopic: async (id) => {
    const status = get().fetchStatusByTopic[id];
    if (status === 'loading') return;
    const key = 'topic:' + id;
    const token = guard.next(key);
    set({
      fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'loading' },
      errorByTopic: { ...get().errorByTopic, [id]: null },
    });
    try {
      const t = await fetchTopic(id);
      if (!guard.isCurrent(key, token)) return;
      if (!t) {
        set({
          fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'error' },
          errorByTopic: { ...get().errorByTopic, [id]: 'Nicht gefunden' },
        });
        return;
      }
      const now = Date.now();
      set({
        topics: { ...get().topics, [id]: t },
        fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'success' },
        lastFetchedAtByTopic: { ...get().lastFetchedAtByTopic, [id]: now },
        apiOnline: true,
      });
      const s = get();
      persistCache({ topics: s.topics, lastFetchedAtByTopic: s.lastFetchedAtByTopic, lastBulkFetchAt: s.lastBulkFetchAt });
    } catch (e: any) {
      if (!guard.isCurrent(key, token)) return;
      set({
        fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'error' },
        errorByTopic: { ...get().errorByTopic, [id]: 'Verbindung fehlgeschlagen' },
        apiOnline: false,
      });
    }
  },

  checkApi: async () => {
    const r = await pingApi();
    set({ apiOnline: r.ok, apiLatencyMs: r.ok ? r.latencyMs : null });
  },
}));
