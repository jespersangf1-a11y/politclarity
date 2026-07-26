// Reine, RN-freie Hilfen zum Koordinieren von Live-Fetches.
//
// createRequestGuard: "latest-wins" — pro Key vergibt `next()` ein
// monoton steigendes Token. Nur wenn `isCurrent(key, token)` noch wahr
// ist, darf eine (evtl. spät auflösende) Antwort ihren Zustand committen.
// Ältere, langsamere Antworten werden so verworfen.
//
// shouldSkipBulkFetch: koalesziert wiederholte Bulk-Refreshes innerhalb
// eines Zeitfensters (z.B. Mount + AppState-Resume feuern kurz nacheinander).

export interface RequestGuard {
  /** Startet eine neue Anfrage fuer `key` und liefert deren Token. */
  next(key: string): number;
  /** True, solange `token` die neueste Anfrage fuer `key` ist. */
  isCurrent(key: string, token: number): boolean;
}

export function createRequestGuard(): RequestGuard {
  const counters = new Map<string, number>();
  return {
    next(key: string): number {
      const n = (counters.get(key) ?? 0) + 1;
      counters.set(key, n);
      return n;
    },
    isCurrent(key: string, token: number): boolean {
      return counters.get(key) === token;
    },
  };
}

export function shouldSkipBulkFetch(
  lastBulkFetchAt: number | null,
  now: number,
  windowMs: number,
): boolean {
  return lastBulkFetchAt !== null && now - lastBulkFetchAt < windowMs;
}
