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
): FreshnessRow {
  const urgency: UrgencyClass = t.urgencyClass || 'regular';
  const cfg = URGENCY[urgency];
  if (!t.lastCheckedISO) {
    return { id: t.id, title: t.title, urgency, status: 'unknown', ageMin: Infinity };
  }
  const last = new Date(t.lastCheckedISO).getTime();
  if (isNaN(last)) {
    return { id: t.id, title: t.title, urgency, lastCheckedISO: t.lastCheckedISO, status: 'aging', ageMin: Infinity };
  }
  const ageMin = (nowMs - last) / 60000;
  const status: FreshnessRow['status'] =
    ageMin < cfg.staleAfterMin / 2 ? 'fresh' : ageMin < cfg.staleAfterMin ? 'aging' : 'stale';
  return { id: t.id, title: t.title, urgency, lastCheckedISO: t.lastCheckedISO, status, ageMin };
}

export function buildFreshnessRows(
  topics: Record<string, Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>>,
  nowMs: number,
): FreshnessRow[] {
  return Object.values(topics)
    .map((t) => topicToFreshnessRow(t, nowMs))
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
