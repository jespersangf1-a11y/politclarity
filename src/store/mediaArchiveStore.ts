import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MediaAnalysis } from '@/data/mediaAnalyses';

const STORAGE_KEY = '@politclarity:mediaArchive';

export type AnalysisDepth = 'quick' | 'standard' | 'deep';
export type FocusKey =
  | 'summary' | 'participants' | 'factcheck' | 'talkingpoints'
  | 'redflags' | 'crossrefs' | 'actions' | 'takeaways';

export interface SavedMediaAnalysis extends MediaAnalysis {
  savedAt: string;                 // ISO
  userTags: string[];
  userNotes?: string;
  userPrompt?: string;
  depth: AnalysisDepth;
  focuses: FocusKey[];
  submittedInput: string;          // URL oder Auszug aus pasted text
  inputMode: 'url' | 'paste';
}

interface State {
  items: SavedMediaAnalysis[];
  hydrated: boolean;
  add: (item: SavedMediaAnalysis) => void;
  update: (id: string, patch: Partial<SavedMediaAnalysis>) => void;
  remove: (id: string) => void;
  hydrate: () => Promise<void>;
}

async function persist(items: SavedMediaAnalysis[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const useMediaArchiveStore = create<State>((set, get) => ({
  items: [],
  hydrated: false,
  add: (item) => {
    const next = [item, ...get().items.filter((x) => x.id !== item.id)];
    set({ items: next });
    persist(next);
  },
  update: (id, patch) => {
    const next = get().items.map((it) => (it.id === id ? { ...it, ...patch } : it));
    set({ items: next });
    persist(next);
  },
  remove: (id) => {
    const next = get().items.filter((it) => it.id !== id);
    set({ items: next });
    persist(next);
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const items = JSON.parse(raw) as SavedMediaAnalysis[];
        set({ items: Array.isArray(items) ? items : [], hydrated: true });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));
