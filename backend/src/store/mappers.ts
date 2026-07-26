import type { DipVorgang } from '../adapters/bundestagDip';
import type { BverfgItem } from '../adapters/bverfg';
import type { AwPolitician } from '../adapters/abgeordnetenwatch';

// Wir mappen nur das, was wir realistisch aus den externen Daten herauslesen
// können. Die POLITclarity-Detail-Felder (perspectives, talking points etc.)
// kann eine KI-Pipeline später ergänzen — der Backend-Endpoint kennzeichnet
// klar, was aus der Quelle stammt und was noch fehlt.

export interface BackendTopic {
  id: string;
  type: 'gesetzgebung' | 'urteile' | 'personalien' | 'wahlen' | 'reden' | 'internationales';
  juris: string;
  title: string;
  statusSentence: string;
  statusFull: string;
  actorChips: string[];
  activity: 'active' | 'stable';
  lastUpdate: string;
  lastCheckedISO: string;
  urgencyClass: 'realtime' | 'breaking' | 'active' | 'regular' | 'background';
  source: { name: string; url?: string };
  nextSteps: { date: string; text: string }[];
  actorPositions: { actorId: string; actor: string; position: string }[];
  streitpunkte: { headline: string; detail: string }[];
  auswirkungen: { group: string; detail: string }[];
  hintergrund: string;
  verlauf: { date: string; event: string }[];
  quellen: { tier: 'Tier 1' | 'Tier 2' | 'Tier 3'; title: string; url?: string; date?: string; lastVerifiedISO?: string; verificationTargetDays?: number }[];
  jurisdiction: 'bund' | 'land' | 'eu' | 'international';
  trend: 'up' | 'flat' | 'down';
  confidence: 'high' | 'medium' | 'low';
  dataGaps: { topic: string; description: string; attempt?: string }[];
}

function slugify(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
}

export function mapVorgangToTopic(v: DipVorgang): BackendTopic {
  const id = `dip-${v.id}`;
  const nowISO = new Date().toISOString();
  return {
    id,
    type: 'gesetzgebung',
    juris: 'Bund · DIP',
    title: v.titel,
    statusSentence: v.beratungsstand || 'Aktueller Beratungsstand aus DIP.',
    statusFull: `${v.titel}. Vorgangstyp: ${v.vorgangstyp}. Initiative: ${v.initiative.join(', ')}. Beratungsstand: ${v.beratungsstand || 'unbekannt'}.`,
    actorChips: v.initiative.slice(0, 3),
    activity: v.datum && new Date(v.datum).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000 ? 'active' : 'stable',
    lastUpdate: 'gerade aktualisiert',
    lastCheckedISO: nowISO,
    urgencyClass: 'active',
    source: { name: 'Bundestag DIP', url: v.url },
    nextSteps: [],
    actorPositions: [],
    streitpunkte: [],
    auswirkungen: [],
    hintergrund: '',
    verlauf: v.datum ? [{ date: v.datum, event: v.beratungsstand || 'Eingang im DIP' }] : [],
    quellen: v.url ? [{ tier: 'Tier 1', title: 'Bundestag DIP', url: v.url, date: v.datum, lastVerifiedISO: nowISO, verificationTargetDays: 7 }] : [],
    jurisdiction: 'bund',
    trend: 'flat',
    confidence: 'medium',
    dataGaps: [
      { topic: 'Akteurspositionen', description: 'Strukturierte Pro/Contra-Zuordnung pro Fraktion noch nicht erfasst — DIP liefert nur Verfahrensdaten.' },
      { topic: 'Streitpunkte', description: 'Inhaltliche Konfliktlinien werden aktuell nicht automatisch aus den Vorgangs-Metadaten extrahiert.' },
      { topic: 'Faktencheck', description: 'Tatsachenbehauptungen werden nicht automatisch erkannt — dafür braucht es eine LLM-Pipeline.' },
    ],
  };
}

export function mapBverfgToTopic(b: BverfgItem, idx: number): BackendTopic {
  const nowISO = new Date().toISOString();
  return {
    id: `bverfg-${idx}-${slugify(b.title).slice(0, 30)}`,
    type: 'urteile',
    juris: 'BVerfG',
    title: b.title,
    statusSentence: b.description.replace(/<[^>]+>/g, '').slice(0, 200) + '…',
    statusFull: b.description.replace(/<[^>]+>/g, ''),
    actorChips: ['BVerfG'],
    activity: 'active',
    lastUpdate: 'gerade aktualisiert',
    lastCheckedISO: nowISO,
    urgencyClass: 'breaking',
    source: { name: 'BVerfG Pressemitteilungen', url: b.link },
    nextSteps: [],
    actorPositions: [],
    streitpunkte: [],
    auswirkungen: [],
    hintergrund: '',
    verlauf: [{ date: b.pubDate, event: 'BVerfG-Pressemitteilung veröffentlicht' }],
    quellen: [{ tier: 'Tier 1', title: 'BVerfG-Pressemitteilung', url: b.link, date: b.pubDate, lastVerifiedISO: nowISO, verificationTargetDays: 30 }],
    jurisdiction: 'bund',
    trend: 'up',
    confidence: 'high',
    dataGaps: [
      { topic: 'Volltext des Urteils', description: 'Pressemitteilung verlinkt das Urteil, das volle Tenor wird aktuell nicht eingebunden.' },
      { topic: 'Reaktionen', description: 'Reaktionen von Bundesregierung, Verbänden, Fachöffentlichkeit werden noch nicht erfasst.' },
    ],
  };
}

export function mapAwPolitician(p: AwPolitician) {
  return {
    id: `aw-${p.id}`,
    fullName: p.label,
    name: p.label.split(' ').slice(-1)[0] || p.label,
    role: `MdB${p.party ? ` · ${p.party}` : ''}${p.occupation ? ` · ${p.occupation}` : ''}`,
    partyLabel: p.party,
    constituency: p.constituency,
    source: { name: 'abgeordnetenwatch.de', url: p.url },
    fetchedISO: new Date().toISOString(),
  };
}

import type { RssItem } from '../adapters/rssNews';

function categoryToType(c: RssItem['category'], title: string): BackendTopic['type'] {
  const t = title.toLowerCase();
  // Personalien-Heuristik: Berufungen, Wahlen von Personen, Wechsel
  if (/\b(ernennt|ernennung|berufung|berufen|amtsantritt|nachfolg|rücktritt|ruecktritt|wechsel|wehrbeauftragt|bundespräsiden|bundespraesiden|verfassungsricht|generalbundesanwalt|nominiert|nominierung|bestätigt im amt|bestaetigt im amt)\b/.test(t)) {
    return 'personalien';
  }
  // Wahl-Heuristik: Wahltag, Volksentscheid, Verbotsverfahren
  if (/\b(wahl|wahltag|volksentscheid|volksbegehren|wahlperiode|verbotsverfahren|wahlrecht|wahlkreis|landtagswahl|bundestagswahl|europawahl|wahlbeteiligung)\b/.test(t)) {
    return 'wahlen';
  }
  // Reden-Heuristik: Regierungserklärungen, Statements
  if (/\b(regierungserklärung|regierungserklaerung|generaldebatte|rede |ansprache|grundsatzrede|äußert sich|aeussert sich|verteidigt|kommentiert)\b/.test(t)) {
    return 'reden';
  }
  switch (c) {
    case 'urteile': return 'urteile';
    case 'reden': return 'reden';
    case 'eu': return 'internationales';
    case 'internationales': return 'internationales';
    case 'wirtschaft': return 'gesetzgebung';
    case 'soziales': return 'gesetzgebung';
    case 'sicherheit': return 'gesetzgebung';
    case 'gesetzgebung': default: return 'gesetzgebung';
  }
}

function slugifyShort(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
}

export function mapRssToTopic(r: RssItem, idx: number): BackendTopic {
  const nowISO = new Date().toISOString();
  const pubDate = (() => {
    try { return new Date(r.pubDate).toISOString(); } catch { return nowISO; }
  })();
  // Sprache mit anzeigen bei nicht-deutschen Quellen, damit transparent
  const langSuffix = r.language === 'de' ? '' : ` · ${r.language.toUpperCase()}`;
  return {
    id: `rss-${idx}-${slugifyShort(r.title)}`,
    type: categoryToType(r.category, r.title),
    juris: r.source + langSuffix,
    title: r.title,
    statusSentence: r.description.slice(0, 200) + (r.description.length > 200 ? '…' : ''),
    statusFull: r.description || r.title,
    actorChips: [r.source.split(' (')[0]],
    activity: 'active',
    lastUpdate: 'gerade aktualisiert',
    lastCheckedISO: nowISO,
    urgencyClass: r.category === 'urteile' ? 'breaking' : 'active',
    source: { name: r.source, url: r.sourceUrl },
    nextSteps: [],
    actorPositions: [],
    streitpunkte: [],
    auswirkungen: [],
    hintergrund: '',
    verlauf: [{ date: pubDate.slice(0, 10), event: 'Veröffentlicht' }],
    quellen: [{
      tier: r.tier,
      title: r.source,
      url: r.link,
      date: pubDate,
      lastVerifiedISO: nowISO,
      verificationTargetDays: 1
    }],
    jurisdiction: r.jurisdiction,
    trend: 'up',
    confidence: r.tier === 'Tier 1' ? 'high' : 'medium',
    dataGaps: [
      { topic: 'Strukturierte Akteurspositionen', description: 'Primärquelle liefert eine Pressemitteilung oder Vorgangs-Metadaten. Strukturierte Pro/Contra-Positionen anderer Fraktionen werden erst durch LLM-Pipeline ergänzt.' },
      { topic: 'Reaktionen aus anderen Lagern', description: 'Wir haben hier nur den Standpunkt der Originalquelle. Gegenstimmen müssen separat erfasst werden.' },
    ],
  };
}
