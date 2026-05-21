// Aktualitäts-System: nicht jedes Thema muss gleich schnell aktualisiert werden.

export type UrgencyClass = 'realtime' | 'breaking' | 'active' | 'regular' | 'background';

export interface UrgencyConfig {
  label: string;
  short: string;        // 1-Satz-Erklärung
  targetMaxAgeMin: number;  // ab wann gilt es als "alt"
  staleAfterMin: number;    // ab wann als "veraltet" markiert
  checkFreq: string;        // menschlich: "alle 2 Min", "stündlich"
  color: 'red' | 'amber' | 'blue' | 'gray' | 'muted';
  example: string;
}

export const URGENCY: Record<UrgencyClass, UrgencyConfig> = {
  realtime: {
    label: 'Echtzeit',
    short: 'Wird kontinuierlich aktualisiert.',
    targetMaxAgeMin: 5,
    staleAfterMin: 15,
    checkFreq: 'alle 2–5 Min',
    color: 'red',
    example: 'Laufende Plenarabstimmung, Wahltag-Auszählung, BVerfG-Urteilsverkündung.',
  },
  breaking: {
    label: 'Akut',
    short: 'Stündliche Aktualisierung, hohe Priorität.',
    targetMaxAgeMin: 60,
    staleAfterMin: 180,
    checkFreq: 'stündlich',
    color: 'amber',
    example: 'Frische Urteile, Rücktritte, Vermittlungsausschuss-Anrufungen, kurzfristige Gipfel.',
  },
  active: {
    label: 'Aktiv',
    short: 'Mehrmals täglich geprüft, wenn Verfahrensstufen anstehen.',
    targetMaxAgeMin: 6 * 60,
    staleAfterMin: 24 * 60,
    checkFreq: 'alle 4–6 Stunden',
    color: 'blue',
    example: 'Laufende Gesetzgebungsverfahren mit Lesungs-Terminen, EU-Trilog.',
  },
  regular: {
    label: 'Regulär',
    short: 'Tägliche Routine-Prüfung.',
    targetMaxAgeMin: 24 * 60,
    staleAfterMin: 7 * 24 * 60,
    checkFreq: 'einmal täglich',
    color: 'gray',
    example: 'Mittelfristige Vorhaben, Personalien-Verfahren, Wahltermine.',
  },
  background: {
    label: 'Hintergrund',
    short: 'Wöchentliche Prüfung, eher stabil.',
    targetMaxAgeMin: 7 * 24 * 60,
    staleAfterMin: 30 * 24 * 60,
    checkFreq: 'wöchentlich',
    color: 'muted',
    example: 'Historische Einordnungen, langfristige Programme, Reform-Vorbereitungen ohne Termin.',
  },
};

export type SectionKey =
  | 'status'         // statusSentence + statusFull
  | 'nextSteps'      // nächste Termine
  | 'positions'      // Akteurspositionen
  | 'voteResult'     // Abstimmungsergebnis
  | 'factCheck'      // Faktencheck
  | 'perspectives'   // Sichtweisen
  | 'streitpunkte'
  | 'auswirkungen'
  | 'hintergrund'
  | 'verlauf'
  | 'quellen';

export interface SectionFreshnessInfo {
  // ISO-Datetime oder relative Beschreibung
  lastChecked: string;
  // Optional: ab wann die Sektion als veraltet gilt; sonst topic-default
  customStaleAfterMin?: number;
  // Optional: Hinweis ob Sektion gerade neu ist
  changedRecently?: boolean;
}

// Status pro Sektion bewerten
export function getFreshnessStatus(
  lastCheckedISO: string,
  staleAfterMin: number,
): 'fresh' | 'aging' | 'stale' {
  const now = Date.now();
  const last = new Date(lastCheckedISO).getTime();
  if (isNaN(last)) return 'aging';
  const ageMin = (now - last) / 60000;
  if (ageMin < staleAfterMin / 2) return 'fresh';
  if (ageMin < staleAfterMin) return 'aging';
  return 'stale';
}

export function humanizeMinutes(min: number): string {
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${Math.round(min)} Min`;
  const h = min / 60;
  if (h < 24) return `vor ${Math.round(h)} h`;
  const d = h / 24;
  if (d < 14) return `vor ${Math.round(d)} d`;
  const w = d / 7;
  if (w < 8) return `vor ${Math.round(w)} W`;
  const mo = d / 30;
  return `vor ${Math.round(mo)} Mon`;
}

export function ageMinutes(lastCheckedISO: string): number {
  const now = Date.now();
  const last = new Date(lastCheckedISO).getTime();
  if (isNaN(last)) return Infinity;
  return (now - last) / 60000;
}

export function ageHuman(lastCheckedISO: string): string {
  return humanizeMinutes(ageMinutes(lastCheckedISO));
}

// Mock: liefert die nächste geplante Prüfung
export function nextScheduledCheck(urgency: UrgencyClass, lastCheckedISO: string): string {
  const cfg = URGENCY[urgency];
  const next = new Date(new Date(lastCheckedISO).getTime() + cfg.targetMaxAgeMin * 60000);
  return next.toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
