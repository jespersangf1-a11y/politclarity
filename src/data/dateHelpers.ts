// Parser für deutsche Datumsformate, wie sie in Topic-Mock-Daten stehen.
// Beispiele: "28. April", "7. Mai", "12. Mai", "Mai (offen)", "Q3 2026",
// "Mai 2026", "Sommer 2026", "1. Juli 2026"

const MONTHS: Record<string, number> = {
  januar: 0, jan: 0,
  februar: 1, feb: 1,
  märz: 2, maerz: 2, mär: 2, mrz: 2,
  april: 3, apr: 3,
  mai: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9,
  november: 10, nov: 10,
  dezember: 11, dez: 11,
};

const SEASONS: Record<string, [number, number]> = {
  frühjahr: [2, 4], fruehjahr: [2, 4], frühling: [2, 4], fruehling: [2, 4],
  sommer: [5, 7],
  herbst: [8, 10],
  winter: [11, 1],
};

export interface ParsedDate {
  date: Date;
  precise: boolean; // true wenn Tag bekannt; sonst nur Monat/Quartal
}

export function parseGermanDate(input: string, defaultYear?: number): ParsedDate | null {
  if (!input) return null;
  const text = input.trim().toLowerCase();
  const year = defaultYear ?? new Date().getFullYear();

  // "Q1 2026", "Q3" → start of quarter
  const qMatch = text.match(/^q([1-4])(?:\s*(\d{4}))?/);
  if (qMatch) {
    const q = parseInt(qMatch[1], 10);
    const y = qMatch[2] ? parseInt(qMatch[2], 10) : year;
    return { date: new Date(y, (q - 1) * 3, 1), precise: false };
  }

  // "TT. Monat JJJJ" oder "TT. Monat"
  const dateWord = text.match(/^(\d{1,2})\.\s*([a-zäöü]+)\s*(\d{4})?/);
  if (dateWord) {
    const day = parseInt(dateWord[1], 10);
    const monKey = dateWord[2];
    const mon = MONTHS[monKey];
    if (mon !== undefined) {
      const y = dateWord[3] ? parseInt(dateWord[3], 10) : year;
      return { date: new Date(y, mon, day), precise: true };
    }
  }

  // "TT.MM.JJJJ" oder "TT.MM."
  const numeric = text.match(/^(\d{1,2})\.(\d{1,2})\.?(\d{4})?/);
  if (numeric) {
    const day = parseInt(numeric[1], 10);
    const mon = parseInt(numeric[2], 10) - 1;
    const y = numeric[3] ? parseInt(numeric[3], 10) : year;
    return { date: new Date(y, mon, day), precise: true };
  }

  // "Monat JJJJ" oder "Monat (offen)" oder "Monat"
  const monthOnly = text.match(/^([a-zäöü]+)(?:\s*\(.*\))?(?:\s*(\d{4}))?/);
  if (monthOnly) {
    const monKey = monthOnly[1];
    if (MONTHS[monKey] !== undefined) {
      const y = monthOnly[2] ? parseInt(monthOnly[2], 10) : year;
      return { date: new Date(y, MONTHS[monKey], 15), precise: false };
    }
    if (SEASONS[monKey]) {
      const [m] = SEASONS[monKey];
      const y = monthOnly[2] ? parseInt(monthOnly[2], 10) : year;
      return { date: new Date(y, m, 15), precise: false };
    }
  }

  // "JJJJ" alleine
  const yearOnly = text.match(/^(\d{4})$/);
  if (yearOnly) {
    return { date: new Date(parseInt(yearOnly[1], 10), 0, 1), precise: false };
  }

  return null;
}

// Tage zwischen heute und einem Datum (positiv = Zukunft, negativ = Vergangenheit).
export function daysFromToday(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const t = new Date(date.getTime());
  t.setHours(0, 0, 0, 0);
  return Math.round((t.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export function humanizeRelativeDate(input: string, defaultYear?: number): string | null {
  const parsed = parseGermanDate(input, defaultYear);
  if (!parsed) return null;
  const days = daysFromToday(parsed.date);
  if (days === 0) return 'heute';
  if (days === 1) return 'morgen';
  if (days === -1) return 'gestern';
  if (days > 0 && days <= 14) return `in ${days} Tagen`;
  if (days < 0 && days >= -14) return `vor ${-days} Tagen`;
  if (days > 14 && days < 60) return `in ${Math.round(days / 7)} Wochen`;
  if (days < -14 && days > -60) return `vor ${Math.round(-days / 7)} Wochen`;
  if (days >= 60) return `in ${Math.round(days / 30)} Monaten`;
  return `vor ${Math.round(-days / 30)} Monaten`;
}

// "vor X Min/h/d" aus ISO-Timestamp
export function relativeFromISO(iso: string | undefined): string {
  if (!iso) return '—';
  const t = new Date(iso).getTime();
  if (isNaN(t)) return '—';
  const diff = Date.now() - t;
  const min = diff / 60000;
  if (min < 1) return 'gerade aktualisiert';
  if (min < 60) return `vor ${Math.round(min)} Min`;
  const h = min / 60;
  if (h < 24) return `vor ${Math.round(h)} h`;
  const d = h / 24;
  if (d < 14) return `vor ${Math.round(d)} d`;
  return `vor ${Math.round(d / 7)} W`;
}

export interface DatedStep {
  date: string;
  text: string;
  isPast?: boolean;
  daysOffset?: number;
}

// Annotiert nextSteps mit relativer Zeit-Info
export function annotateSteps(steps: { date: string; text: string }[], topicYear?: number): DatedStep[] {
  return steps.map((s) => {
    const parsed = parseGermanDate(s.date, topicYear);
    if (!parsed) return { ...s };
    const days = daysFromToday(parsed.date);
    return { ...s, isPast: days < 0, daysOffset: days };
  });
}
