// RN-freier Modul-Cache-Helfer für die Live-Hooks (useLiveActors,
// useLiveDiskurse). Hält einen Wert plus Zeitstempel und erlaubt gezieltes
// Leeren (clear), damit Pull-to-Refresh den Cache invalidieren und neu laden
// kann. Bewusst frei von react / react-native, damit die Cache-Logik per
// `tsx --test` (node:test) prüfbar ist.

export interface ModuleCache<T> {
  read(): T | null;
  isFresh(ttlMs: number): boolean;
  write(value: T): void;
  clear(): void;
}

export function createModuleCache<T>(): ModuleCache<T> {
  let value: T | null = null;
  let at = 0;
  return {
    read: () => value,
    isFresh: (ttlMs: number) => value !== null && Date.now() - at < ttlMs,
    write: (v: T) => {
      value = v;
      at = Date.now();
    },
    clear: () => {
      value = null;
      at = 0;
    },
  };
}
