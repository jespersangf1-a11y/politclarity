import { URGENCY, UrgencyClass } from './freshness';
import type { Topic } from './types';

// ============================================================
// Frische-Row-Mapping: Live-Topic -> Zeile für den Daten-Frische-Screen.
// Reine Logik (kein React/RN) — deshalb per `tsx --test` testbar.
// ============================================================

export interface FreshnessRow {
  id: string;
  title: string;
  urgency: UrgencyClass;
  lastCheckedISO?: string;
  status: 'fresh' | 'aging' | 'stale' | 'unknown';
  ageMin: number;
}

const CLASS_ORDER: Record<UrgencyClass, number> = {
  realtime: 0,
  breaking: 1,
  active: 2,
  regular: 3,
  background: 4,
};

export function topicToFreshnessRow(
  t: Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>,
  nowMs: number,
  // Real fetch/check time (ms) for this topic, e.g. from the live store's
  // `lastFetchedAtByTopic`. `mergeTopics` freezes `topic.lastCheckedISO` (keeps
  // the previous object) for content-unchanged topics even though the topic
  // WAS just re-fetched — so prefer this over the topic's own stamp when given.
  // Falls back to `t.lastCheckedISO` when absent (demo mode / unknown).
  fetchedAtMs?: number,
): FreshnessRow {
  const urgency: UrgencyClass = t.urgencyClass || 'regular';
  const cfg = URGENCY[urgency];
  const effectiveLastCheckedISO = fetchedAtMs !== undefined ? new Date(fetchedAtMs).toISOString() : t.lastCheckedISO;
  if (!effectiveLastCheckedISO) {
    return { id: t.id, title: t.title, urgency, status: 'unknown', ageMin: Infinity };
  }
  const last = new Date(effectiveLastCheckedISO).getTime();
  if (isNaN(last)) {
    return { id: t.id, title: t.title, urgency, lastCheckedISO: effectiveLastCheckedISO, status: 'aging', ageMin: Infinity };
  }
  const ageMin = (nowMs - last) / 60000;
  const status: FreshnessRow['status'] =
    ageMin < cfg.staleAfterMin / 2 ? 'fresh' : ageMin < cfg.staleAfterMin ? 'aging' : 'stale';
  return { id: t.id, title: t.title, urgency, lastCheckedISO: effectiveLastCheckedISO, status, ageMin };
}

export function buildFreshnessRows(
  topics: Record<string, Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>>,
  nowMs: number,
  // Optional: real fetch times keyed by topic id (live store's `lastFetchedAtByTopic`).
  // See `topicToFreshnessRow` for why this takes priority over `lastCheckedISO`.
  lastFetchedAtByTopic?: Record<string, number>,
): FreshnessRow[] {
  return Object.values(topics)
    .map((t) => topicToFreshnessRow(t, nowMs, lastFetchedAtByTopic?.[t.id]))
    .sort((a, b) => (CLASS_ORDER[a.urgency] - CLASS_ORDER[b.urgency]) || (b.ageMin - a.ageMin));
}

// ============================================================
// Partei-Cross-Link: statische partyId ('spd','cdu','gruene') -> Live-Akteur-ID
// des Backends ('partei-spd', 'partei-cdu-csu', ...). Gibt undefined zurück,
// wenn kein Live-Akteur passt — der Aufrufer blendet den Link dann aus.
// ============================================================

const PARTY_ALIASES: Record<string, string[]> = {
  spd: ['spd'],
  cdu: ['cdu', 'csu'],
  csu: ['csu', 'cdu'],
  gruene: ['grün', 'grune', 'bündnis', 'bundnis'],
  fdp: ['fdp'],
  linke: ['linke'],
  afd: ['afd'],
};

export function resolvePartyActorId(
  partyId: string,
  liveActors: { id: string; name: string }[],
): string | undefined {
  const pid = partyId.toLowerCase();
  const idMatch = liveActors.find(
    (a) => a.id === `partei-${pid}` || a.id.startsWith(`partei-${pid}`),
  );
  if (idMatch) return idMatch.id;
  const aliases = PARTY_ALIASES[pid] || [pid];
  const nameMatch = liveActors.find((a) => {
    const n = a.name.toLowerCase();
    return aliases.some((al) => n.includes(al));
  });
  return nameMatch?.id;
}
