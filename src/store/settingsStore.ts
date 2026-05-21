import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@politclarity:settings';

export type ThemePref = 'system' | 'light' | 'dark';
export type ReadingLevel = 'standard' | 'einfach' | 'junior';

export interface NotificationPrefs {
  substantialOnly: boolean;
  weeklyDigest: boolean;
  digestDay: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  digestHour: number; // 0-23
  quietStart: number; // 0-23
  quietEnd: number;   // 0-23
  types: {
    gesetzgebung: boolean;
    urteile: boolean;
    reden: boolean;
    personalien: boolean;
    wahlen: boolean;
    internationales: boolean;
  };
}

const defaultNotificationPrefs: NotificationPrefs = {
  substantialOnly: true,
  weeklyDigest: true,
  digestDay: 'mon',
  digestHour: 8,
  quietStart: 22,
  quietEnd: 7,
  types: {
    gesetzgebung: true,
    urteile: true,
    reden: false,
    personalien: false,
    wahlen: true,
    internationales: false,
  },
};

interface SettingsState {
  themePref: ThemePref;
  readingLevel: ReadingLevel;
  notificationsEnabled: boolean;
  notificationPrefs: NotificationPrefs;
  onboardingSeen: boolean;
  searchHistory: string[];
  hydrated: boolean;
  setThemePref: (t: ThemePref) => void;
  setReadingLevel: (r: ReadingLevel) => void;
  setNotificationsEnabled: (b: boolean) => void;
  setNotificationPrefs: (p: Partial<NotificationPrefs>) => void;
  setOnboardingSeen: (b: boolean) => void;
  pushSearch: (q: string) => void;
  clearSearchHistory: () => void;
  hydrate: () => Promise<void>;
}

async function persist(s: {
  themePref: ThemePref;
  readingLevel: ReadingLevel;
  notificationsEnabled: boolean;
  notificationPrefs: NotificationPrefs;
  onboardingSeen: boolean;
  searchHistory: string[];
}) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
}

function snap(s: SettingsState) {
  return {
    themePref: s.themePref,
    readingLevel: s.readingLevel,
    notificationsEnabled: s.notificationsEnabled,
    notificationPrefs: s.notificationPrefs,
    onboardingSeen: s.onboardingSeen,
    searchHistory: s.searchHistory,
  };
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  themePref: 'system',
  readingLevel: 'standard',
  notificationsEnabled: true,
  notificationPrefs: defaultNotificationPrefs,
  onboardingSeen: false,
  searchHistory: [],
  hydrated: false,
  setThemePref: (t) => {
    set({ themePref: t });
    persist(snap(get()));
  },
  setReadingLevel: (r) => {
    set({ readingLevel: r });
    persist(snap(get()));
  },
  setNotificationsEnabled: (b) => {
    set({ notificationsEnabled: b });
    persist(snap(get()));
  },
  setNotificationPrefs: (p) => {
    const merged: NotificationPrefs = { ...get().notificationPrefs, ...p, types: { ...get().notificationPrefs.types, ...(p.types || {}) } };
    set({ notificationPrefs: merged });
    persist(snap(get()));
  },
  setOnboardingSeen: (b) => {
    set({ onboardingSeen: b });
    persist(snap(get()));
  },
  pushSearch: (q) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const next = [trimmed, ...get().searchHistory.filter((x) => x !== trimmed)].slice(0, 6);
    set({ searchHistory: next });
    persist(snap(get()));
  },
  clearSearchHistory: () => {
    set({ searchHistory: [] });
    persist(snap(get()));
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsState>;
        set({
          themePref: (parsed.themePref as ThemePref) ?? 'system',
          readingLevel: (parsed.readingLevel as ReadingLevel) ?? 'standard',
          notificationsEnabled: parsed.notificationsEnabled ?? true,
          notificationPrefs: { ...defaultNotificationPrefs, ...(parsed.notificationPrefs || {}), types: { ...defaultNotificationPrefs.types, ...((parsed.notificationPrefs && parsed.notificationPrefs.types) || {}) } },
          onboardingSeen: parsed.onboardingSeen ?? false,
          searchHistory: parsed.searchHistory ?? [],
          hydrated: true,
        });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));
