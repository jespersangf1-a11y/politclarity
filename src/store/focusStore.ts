import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export { topicMatchesThema, topicMatchesQuelle, matchesFocus } from './focusMatch';

const STORAGE_KEY = '@politclarity:focus';

export type ThemenBereich =
  | 'soziales' | 'klima' | 'wirtschaft' | 'innen' | 'aussen'
  | 'justiz' | 'bildung' | 'digital' | 'verkehr' | 'gesundheit';

export type QuellenTyp =
  | 'parlament' | 'regierung' | 'gericht' | 'eu' | 'international' | 'ministerium';

export interface FocusState {
  themen: ThemenBereich[];
  quellen: QuellenTyp[];
  hydrated: boolean;
  toggleThema: (t: ThemenBereich) => void;
  toggleQuelle: (q: QuellenTyp) => void;
  reset: () => void;
  hydrate: () => Promise<void>;
}

async function persist(s: { themen: ThemenBereich[]; quellen: QuellenTyp[] }) {
  try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

export const useFocusStore = create<FocusState>((set, get) => ({
  themen: [],
  quellen: [],
  hydrated: false,
  toggleThema: (t) => {
    const cur = get().themen;
    const next = cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t];
    set({ themen: next });
    persist({ themen: next, quellen: get().quellen });
  },
  toggleQuelle: (q) => {
    const cur = get().quellen;
    const next = cur.includes(q) ? cur.filter((x) => x !== q) : [...cur, q];
    set({ quellen: next });
    persist({ themen: get().themen, quellen: next });
  },
  reset: () => {
    set({ themen: [], quellen: [] });
    persist({ themen: [], quellen: [] });
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        set({ themen: p.themen || [], quellen: p.quellen || [], hydrated: true });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));
