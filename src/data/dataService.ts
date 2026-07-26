import { topics as localTopics } from './topics';
import type { Topic, VerlaufEntry } from './types';
import { parseGermanDate, daysFromToday, humanizeRelativeDate, relativeFromISO } from './dateHelpers';

// Wenn diese Env-Variable gesetzt ist, zieht die App echte Daten vom
// POLITclarity-Backend. Sonst läuft sie im Demo-Modus mit lokalen Daten.
// Setze sie vor `npx expo start`:
//   EXPO_PUBLIC_API_BASE_URL=http://localhost:3030
import { API_BASE_URL, IS_LIVE_BACKEND } from '@/utils/env';
export { API_BASE_URL, IS_LIVE_BACKEND };

interface FetchOptions {
  signal?: AbortSignal;
}

function delay(min: number, max: number, signal?: AbortSignal): Promise<void> {
  const ms = Math.round(min + Math.random() * (max - min));
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener('abort', () => { clearTimeout(t); reject(new Error('aborted')); });
    }
  });
}

function ageTopic(t: Topic): Topic {
  const nowISO = new Date().toISOString();
  const year = new Date().getFullYear();

  const future: typeof t.nextSteps = [];
  const pastFromSteps: VerlaufEntry[] = [];
  t.nextSteps.forEach((s) => {
    const parsed = parseGermanDate(s.date, year);
    if (parsed && daysFromToday(parsed.date) < 0) {
      pastFromSteps.push({ date: s.date, event: `${s.text} (erfolgt)` });
    } else {
      future.push(s);
    }
  });

  const existingVerlauf = t.verlauf || [];
  const merged: VerlaufEntry[] = [...existingVerlauf];
  pastFromSteps.forEach((p) => {
    const dup = merged.find((m) => m.event.toLowerCase().includes(p.event.toLowerCase().split(' (erfolgt)')[0]));
    if (!dup) merged.push(p);
  });
  merged.sort((a, b) => {
    const da = parseGermanDate(a.date, year)?.date.getTime() || 0;
    const db = parseGermanDate(b.date, year)?.date.getTime() || 0;
    return da - db;
  });

  let timeUntil = t.timeUntil;
  const monthMap: Record<string, number> = {
    JAN: 0, FEB: 1, MAR: 2, 'MÄR': 2, APR: 3, MAI: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OKT: 9, NOV: 10, DEZ: 11,
  };
  if (t.cal) {
    const m = monthMap[t.cal.month.toUpperCase()];
    if (m !== undefined && t.cal.day) {
      const d = parseInt(t.cal.day, 10);
      if (!isNaN(d)) {
        const targetDate = new Date(year, m, d);
        const days = daysFromToday(targetDate);
        if (days > 0) timeUntil = `in ${days} Tagen`;
        else if (days === 0) timeUntil = 'heute';
        else if (days < 0) timeUntil = `vor ${-days} Tagen`;
      }
    }
  }
  if (timeUntil && (timeUntil.startsWith('in ') || timeUntil.startsWith('vor '))) {
    const firstFuture = future[0];
    if (firstFuture) {
      const rel = humanizeRelativeDate(firstFuture.date, year);
      if (rel) timeUntil = rel;
    }
  }

  let intlMeeting = t.intlMeeting;
  if (intlMeeting && intlMeeting.value && (intlMeeting.value.startsWith('in ') || intlMeeting.value.startsWith('vor '))) {
    const m = monthMap[intlMeeting.cal.month.toUpperCase()];
    if (m !== undefined) {
      const d = parseInt(intlMeeting.cal.day, 10);
      if (!isNaN(d)) {
        const targetDate = new Date(year, m, d);
        const days = daysFromToday(targetDate);
        const val =
          days > 0 ? `in ${days} Tagen` :
          days === 0 ? 'heute' :
          `vor ${-days} Tagen`;
        intlMeeting = { ...intlMeeting, value: val };
      }
    }
  }

  const lastUpdate = relativeFromISO(nowISO);
  const activity = future.length === 0 && t.activity === 'active' ? 'stable' : t.activity;

  return {
    ...t,
    nextSteps: future,
    verlauf: merged,
    timeUntil,
    intlMeeting,
    lastUpdate,
    activity,
    lastCheckedISO: nowISO,
    sectionFreshness: {
      ...(t.sectionFreshness || {}),
      status: { lastCheckedISO: nowISO, changedRecently: pastFromSteps.length > 0 || t.sectionFreshness?.status?.changedRecently },
      nextSteps: { lastCheckedISO: nowISO, changedRecently: pastFromSteps.length > 0 },
      verlauf: { lastCheckedISO: nowISO, changedRecently: pastFromSteps.length > 0 },
    },
  };
}

class BackendHttpError extends Error {
  status: number;
  constructor(status: number, msg: string) { super(msg); this.status = status; }
}

async function fetchFromBackend<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  if (!API_BASE_URL) throw new BackendHttpError(0, 'API_BASE_URL not set');
  const res = await fetch(`${API_BASE_URL}${path}`, { signal: opts.signal });
  if (!res.ok) throw new BackendHttpError(res.status, `Backend HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// IDs aus dem statischen Datensatz (z.B. 'buergergeld') sind im Backend nicht
// vorhanden — das Backend kennt nur 'dip-*' und 'bverfg-*'. Wenn die ID kein
// Backend-Präfix hat, sparen wir uns den Roundtrip.
function isBackendId(id: string): boolean {
  return id.startsWith('dip-') || id.startsWith('bverfg-');
}

export async function fetchTopic(id: string, opts: FetchOptions = {}): Promise<Topic | null> {
  if (IS_LIVE_BACKEND && isBackendId(id)) {
    try {
      const resp = await fetchFromBackend<{ data: Topic }>(`/api/v1/topics/${encodeURIComponent(id)}`, opts);
      return resp.data;
    } catch (e: any) {
      // 404 ist erwartbar (Backend kennt das Topic nicht (mehr)) — kein Log
      if (!(e instanceof BackendHttpError) || e.status !== 404) {
        console.warn('[live] fetchTopic fallback:', e.message);
      }
    }
  }
  await delay(180, 520, opts.signal);
  const t = localTopics[id];
  if (!t) return null;
  return ageTopic(t);
}

export async function fetchTopics(opts: FetchOptions = {}): Promise<Record<string, Topic>> {
  if (IS_LIVE_BACKEND) {
    try {
      const resp = await fetchFromBackend<{ data: Topic[] }>('/api/v1/topics', opts);
      const map: Record<string, Topic> = {};
      (resp.data || []).forEach((t) => { map[t.id] = t; });
      return map;
    } catch (e: any) {
      console.warn('[live] fetchTopics fallback:', e.message);
    }
  }
  await delay(220, 700, opts.signal);
  const out: Record<string, Topic> = {};
  Object.entries(localTopics).forEach(([id, t]) => { out[id] = ageTopic(t); });
  return out;
}

export async function pingApi(opts: FetchOptions = {}): Promise<{ ok: boolean; latencyMs: number; live: boolean }> {
  const t0 = Date.now();
  if (IS_LIVE_BACKEND) {
    try {
      await fetchFromBackend('/api/v1/health', opts);
      return { ok: true, latencyMs: Date.now() - t0, live: true };
    } catch {
      return { ok: false, latencyMs: -1, live: true };
    }
  }
  await delay(60, 220, opts.signal);
  return { ok: true, latencyMs: Date.now() - t0, live: false };
}

export const apiBase = API_BASE_URL || 'demo://local';

// ============================================================
// Politiker:innen, Akteure, Diskurse — Backend-Endpoints
// ============================================================

export interface BackendPoliticianProfile {
  id: string;
  name: string;
  fullName: string;
  initials: string;
  tint: string;
  role: string;
  partyLabel?: string;
  constituency?: string;
  shortDescription: string;
  longDescription: string;
  schwerpunkte: string[];
  bio: { born: string; background: string; inPoliticsSince: string; education?: string };
  contact?: { email?: string; web?: string };
  source: { name: string; url: string };
  generatedISO: string;
  provenance: { mode: 'llm' | 'basic'; note: string };
}

export interface BackendActor {
  id: string;
  name: string;
  role: string;
  initials: string;
  tint: string;
  description: string;
  stats: { v: string; l: string }[];
  activity: number[];
  activityLabels: string[];
  group: 'parteien' | 'ministerien' | 'institutionen';
  source: { name: string; url?: string };
}

export interface BackendDiskurs {
  id: string;
  title: string;
  summary: string;
  positions: { label: string; text: string }[];
  itemCount: number;
  jurisdictions: string[];
  sources: string[];
  links: { title: string; url: string; source: string }[];
  windowDays: number;
  generatedISO: string;
  provenance: { mode: 'llm' | 'heuristic'; note: string };
}

export async function fetchPoliticianProfile(id: string, opts: FetchOptions = {}): Promise<BackendPoliticianProfile | null> {
  if (!IS_LIVE_BACKEND) return null;
  try {
    const resp = await fetchFromBackend<{ data: BackendPoliticianProfile }>(`/api/v1/politicians/${encodeURIComponent(id)}`, opts);
    return resp.data;
  } catch (e: any) {
    if (!(e instanceof BackendHttpError) || e.status !== 404) {
      console.warn('[live] fetchPoliticianProfile failed:', e.message);
    }
    return null;
  }
}

export async function fetchActors(opts: FetchOptions = {}): Promise<BackendActor[]> {
  if (!IS_LIVE_BACKEND) return [];
  try {
    const resp = await fetchFromBackend<{ data: BackendActor[] }>('/api/v1/actors', opts);
    return Array.isArray(resp.data) ? resp.data : [];
  } catch (e: any) {
    console.warn('[live] fetchActors failed:', e.message);
    return [];
  }
}

export async function fetchDiskurse(opts: FetchOptions = {}): Promise<BackendDiskurs[]> {
  if (!IS_LIVE_BACKEND) return [];
  try {
    const resp = await fetchFromBackend<{ data: BackendDiskurs[] }>('/api/v1/diskurse', opts);
    return Array.isArray(resp.data) ? resp.data : [];
  } catch (e: any) {
    console.warn('[live] fetchDiskurse failed:', e.message);
    return [];
  }
}

export async function fetchDiskurs(id: string, opts: FetchOptions = {}): Promise<BackendDiskurs | null> {
  if (!IS_LIVE_BACKEND) return null;
  try {
    const resp = await fetchFromBackend<{ data: BackendDiskurs }>(`/api/v1/diskurse/${encodeURIComponent(id)}`, opts);
    return resp.data;
  } catch (e: any) {
    if (!(e instanceof BackendHttpError) || e.status !== 404) {
      console.warn('[live] fetchDiskurs failed:', e.message);
    }
    return null;
  }
}
