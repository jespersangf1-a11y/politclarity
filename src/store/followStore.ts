import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@politclarity:follows';

interface FollowState {
  topics: Set<string>;
  actors: Set<string>;
  hydrated: boolean;
  toggleTopic: (id: string) => void;
  toggleActor: (id: string) => void;
  isFollowingTopic: (id: string) => boolean;
  isFollowingActor: (id: string) => boolean;
  hydrate: () => Promise<void>;
}

async function persist(topics: Set<string>, actors: Set<string>) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ topics: Array.from(topics), actors: Array.from(actors) })
    );
  } catch {}
}

export const useFollowStore = create<FollowState>((set, get) => ({
  // Kein Seed mehr: 'buergergeld'/'klimaurteil'/'spd' waren Ids aus der
  // statischen Demo-Ära (vor T1b) und lösen gegen das Live-Backend nie auf —
  // ein frischer Nutzer startet jetzt leer statt mit kaputten Follows.
  topics: new Set<string>(),
  actors: new Set<string>(),
  hydrated: false,
  toggleTopic: (id) => {
    const next = new Set(get().topics);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set({ topics: next });
    persist(next, get().actors);
  },
  toggleActor: (id) => {
    const next = new Set(get().actors);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set({ actors: next });
    persist(get().topics, next);
  },
  isFollowingTopic: (id) => get().topics.has(id),
  isFollowingActor: (id) => get().actors.has(id),
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { topics?: string[]; actors?: string[] };
        set({
          topics: new Set<string>(parsed.topics ?? []),
          actors: new Set<string>(parsed.actors ?? []),
          hydrated: true,
        });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));
