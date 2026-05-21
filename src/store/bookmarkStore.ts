import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@politclarity:bookmarks';

export interface Bookmark {
  id: string;
  topicId: string;
  snapshotStatus: string;
  note: string;
  savedAt: string;
}

interface BookmarkState {
  bookmarks: Bookmark[];
  hydrated: boolean;
  add: (b: Omit<Bookmark, 'id' | 'savedAt'>) => void;
  remove: (id: string) => void;
  updateNote: (id: string, note: string) => void;
  hydrate: () => Promise<void>;
}

async function persist(items: Bookmark[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  hydrated: false,
  add: (b) => {
    const next: Bookmark = { ...b, id: `bm_${Date.now()}`, savedAt: new Date().toISOString() };
    const all = [next, ...get().bookmarks];
    set({ bookmarks: all });
    persist(all);
  },
  remove: (id) => {
    const all = get().bookmarks.filter((b) => b.id !== id);
    set({ bookmarks: all });
    persist(all);
  },
  updateNote: (id, note) => {
    const all = get().bookmarks.map((b) => (b.id === id ? { ...b, note } : b));
    set({ bookmarks: all });
    persist(all);
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        set({ bookmarks: JSON.parse(raw) as Bookmark[], hydrated: true });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));
