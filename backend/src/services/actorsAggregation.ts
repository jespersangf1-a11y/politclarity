import { fetchCurrentBundestagMandates } from '../adapters/abgeordnetenwatch';
import { fetchAllRssNews } from '../adapters/rssNews';

export interface AggregatedActor {
  id: string;
  name: string;
  role: string;
  initials: string;
  tint: 'av-purple' | 'av-teal' | 'av-amber' | 'av-coral' | 'av-info';
  description: string;
  stats: { v: string; l: string }[];
  activity: number[];
  activityLabels: string[];
  group: 'parteien' | 'ministerien' | 'institutionen';
  source: { name: string; url?: string };
}

function tintFor(name: string): AggregatedActor['tint'] {
  const t: AggregatedActor['tint'][] = ['av-purple', 'av-teal', 'av-amber', 'av-coral', 'av-info'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return t[h % t.length];
}

function initials(s: string): string {
  return s.split(/\s+/).map((p) => p[0]).filter(Boolean).join('').slice(0, 3).toUpperCase() || '??';
}

const MINISTRY_KEYWORDS: { id: string; name: string; url: string; match: RegExp }[] = [
  { id: 'bmas', name: 'BMAS', url: 'https://www.bmas.de', match: /\bbmas\b/i },
  { id: 'bmi', name: 'BMI', url: 'https://www.bmi.bund.de', match: /\bbmi\b/i },
  { id: 'bmwk', name: 'BMWK', url: 'https://www.bmwk.de', match: /\bbmwk\b/i },
  { id: 'bmf', name: 'BMF', url: 'https://www.bundesfinanzministerium.de', match: /\bbmf\b/i },
  { id: 'bmuv', name: 'BMUV', url: 'https://www.bmuv.de', match: /\bbmuv\b/i },
  { id: 'aa', name: 'Auswärtiges Amt', url: 'https://www.auswaertiges-amt.de', match: /auswärtig/i },
];

const INSTITUTIONS: { id: string; name: string; url: string; match: RegExp }[] = [
  { id: 'bundestag', name: 'Bundestag', url: 'https://www.bundestag.de', match: /^bundestag$/i },
  { id: 'bundesrat', name: 'Bundesrat', url: 'https://www.bundesrat.de', match: /bundesrat/i },
  { id: 'bverfg', name: 'Bundesverfassungsgericht', url: 'https://www.bundesverfassungsgericht.de', match: /verfassungsgericht/i },
  { id: 'bundesregierung', name: 'Bundesregierung', url: 'https://www.bundesregierung.de', match: /bundesregierung/i },
  { id: 'eu-kommission', name: 'EU-Kommission', url: 'https://ec.europa.eu', match: /eu-kommission/i },
  { id: 'eu-parlament', name: 'EU-Parlament', url: 'https://www.europarl.europa.eu', match: /eu-parlament/i },
  { id: 'eu-rat', name: 'EU-Rat', url: 'https://www.consilium.europa.eu', match: /eu-rat/i },
];

export async function buildActors(): Promise<AggregatedActor[]> {
  const mandates = await fetchCurrentBundestagMandates(300).catch(() => []);
  const rssItems = await fetchAllRssNews(20).catch(() => []);

  // Parteien aus Mandaten
  const partyMap = new Map<string, number>();
  mandates.forEach((m) => {
    if (m.party) partyMap.set(m.party, (partyMap.get(m.party) || 0) + 1);
  });

  const parteien: AggregatedActor[] = Array.from(partyMap.entries())
    .filter(([_, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([party, count]) => ({
      id: `partei-${party.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      name: party,
      role: `Bundestagsfraktion · ${count} Mandate`,
      initials: initials(party),
      tint: tintFor(party),
      description: `${count} Abgeordnete der ${party}-Fraktion im aktuellen Bundestag (Quelle: abgeordnetenwatch.de).`,
      stats: [{ v: String(count), l: 'Mandate' }],
      activity: [], activityLabels: [],
      group: 'parteien',
      source: { name: 'abgeordnetenwatch.de', url: 'https://www.abgeordnetenwatch.de' },
    }));

  // Ministerien-Aktivität aus RSS
  const ministryCounts = new Map<string, number>();
  rssItems.forEach((it) => {
    MINISTRY_KEYWORDS.forEach((m) => {
      if (m.match.test(it.source)) ministryCounts.set(m.id, (ministryCounts.get(m.id) || 0) + 1);
    });
  });

  const ministerien: AggregatedActor[] = MINISTRY_KEYWORDS.map((m) => {
    const count = ministryCounts.get(m.id) || 0;
    return {
      id: m.id,
      name: m.name,
      role: 'Bundesministerium',
      initials: initials(m.name),
      tint: tintFor(m.name),
      description: `${count} Pressemitteilungen in den letzten Tagen.`,
      stats: [
        { v: String(count), l: 'PM (7 Tage)' },
        { v: count > 5 ? 'hoch' : count > 2 ? 'mittel' : 'niedrig', l: 'Aktivität' },
      ],
      activity: [], activityLabels: [],
      group: 'ministerien',
      source: { name: m.name, url: m.url },
    };
  });

  // Institutionen-Aktivität
  const instCounts = new Map<string, number>();
  rssItems.forEach((it) => {
    INSTITUTIONS.forEach((i) => {
      if (i.match.test(it.source)) instCounts.set(i.id, (instCounts.get(i.id) || 0) + 1);
    });
  });

  const institutionen: AggregatedActor[] = INSTITUTIONS.map((i) => {
    const count = instCounts.get(i.id) || 0;
    return {
      id: i.id,
      name: i.name,
      role: 'Institution',
      initials: initials(i.name),
      tint: tintFor(i.name),
      description: `${count} Meldungen in den letzten Tagen.`,
      stats: [{ v: String(count), l: 'Meldungen (7T)' }],
      activity: [], activityLabels: [],
      group: 'institutionen',
      source: { name: i.name, url: i.url },
    };
  });

  return [...parteien, ...ministerien, ...institutionen];
}
