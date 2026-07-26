// Diskurs-Aggregation — clustert die RSS-Items der letzten 7 Tage in
// inhaltliche Diskursthemen. Mit ANTHROPIC_API_KEY via LLM, sonst
// heuristisch durch einfaches Keyword-Clustering.

import { fetchAllRssNews, RssItem } from '../adapters/rssNews';
import { complete, isAnthropicAvailable } from './../adapters/anthropic';

export interface DiskursCluster {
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

function withinDays(item: RssItem, days: number): boolean {
  const t = Date.parse(item.pubDate);
  if (isNaN(t)) return true; // wenn Datum unparsbar, lieber drin lassen
  const cutoff = Date.now() - days * 86400_000;
  return t >= cutoff;
}

function uniq<T>(arr: T[]): T[] { return Array.from(new Set(arr)); }

function clusterHeuristic(items: RssItem[]): DiskursCluster[] {
  // Sehr einfache Heuristik: Keywords aus Title -> Gruppen
  const buckets: Record<string, { kw: string; items: RssItem[] }> = {
    'wirtschaft-energie':  { kw: 'Energie & Wirtschaft',  items: [] },
    'sozial-arbeit':       { kw: 'Soziales & Arbeit',     items: [] },
    'klima-umwelt':        { kw: 'Klima & Umwelt',        items: [] },
    'sicherheit-aussen':   { kw: 'Sicherheit & Außenpolitik', items: [] },
    'migration':           { kw: 'Migration',             items: [] },
    'digital':             { kw: 'Digitalisierung',       items: [] },
    'recht-justiz':        { kw: 'Recht & Justiz',        items: [] },
  };

  const match = (title: string, re: RegExp) => re.test(title);
  items.forEach((it) => {
    const t = `${it.title} ${it.description}`.toLowerCase();
    if (match(t, /\b(energie|strom|gas|öl|inflation|wirtschaft|industrie|haushalt|steuer|finanz)\b/))
      buckets['wirtschaft-energie'].items.push(it);
    else if (match(t, /\b(rente|bürgergeld|arbeit|tarif|mindestlohn|sozial|pflege)\b/))
      buckets['sozial-arbeit'].items.push(it);
    else if (match(t, /\b(klima|co2|emission|umwelt|nachhaltig|verkehr|fossil|erneuerbar)\b/))
      buckets['klima-umwelt'].items.push(it);
    else if (match(t, /\b(nato|ukraine|russland|china|verteidigung|außenpolitik|sicherheit|sanktion|gipfel)\b/))
      buckets['sicherheit-aussen'].items.push(it);
    else if (match(t, /\b(asyl|migration|flucht|grenze|abschiebung|integration)\b/))
      buckets['migration'].items.push(it);
    else if (match(t, /\b(digital|ki|künstlich(e )?intelligenz|datenschutz|cyber|plattform)\b/))
      buckets['digital'].items.push(it);
    else if (match(t, /\b(urteil|gericht|verfassung|justiz|gesetz|verfahren|klage)\b/))
      buckets['recht-justiz'].items.push(it);
  });

  return Object.entries(buckets)
    .filter(([_, b]) => b.items.length >= 2)
    .map(([id, b]) => ({
      id: `diskurs-${id}`,
      title: b.kw,
      summary: `${b.items.length} Meldungen aus den letzten 7 Tagen zum Themenfeld "${b.kw}". Heuristisch geclustert ohne LLM.`,
      positions: [],
      itemCount: b.items.length,
      jurisdictions: uniq(b.items.map((x) => x.jurisdiction)),
      sources: uniq(b.items.map((x) => x.source)).slice(0, 6),
      links: b.items.slice(0, 8).map((x) => ({ title: x.title, url: x.link, source: x.source })),
      windowDays: 7,
      generatedISO: new Date().toISOString(),
      provenance: { mode: 'heuristic', note: 'Cluster ohne LLM — nur Keyword-Heuristik. Für tiefere Aggregation ANTHROPIC_API_KEY setzen.' },
    }));
}

async function clusterWithLLM(items: RssItem[]): Promise<DiskursCluster[]> {
  // Wir geben dem LLM die Titel & Quellen kompakt und bitten um JSON-Cluster.
  const compact = items.slice(0, 80).map((it, i) => ({
    n: i,
    t: it.title.slice(0, 180),
    s: it.source,
    j: it.jurisdiction,
    d: (it.description || '').slice(0, 220),
  }));

  const system = `Du bist Aggregator für politische Diskurse in POLITclarity.
Du erhältst eine Liste aktueller Meldungen (Tier-1-Quellen aus DE/EU/international).
Bilde 3-6 thematische Cluster, die als "Diskurse" für ein Politik-App-Dashboard taugen.
Antworte nur mit JSON ohne Erklärung.

Schema:
{
  "clusters": [
    {
      "id": "kebab-case-stabile-id",
      "title": "Diskurstitel (max 6 Wörter)",
      "summary": "2-3 Sätze, was politisch passiert, sachlich, ohne Wertung",
      "positions": [{"label": "Position A", "text": "1 Satz"}, ...],   // 2-4 dargestellte Positionen oder Akteursperspektiven
      "itemNumbers": [n, n, n]   // Indizes aus der Liste, die in das Cluster gehören
    }
  ]
}

Wichtig:
- Keine Spekulation; nur was die Quellen hergeben.
- "positions" als Sichtweisen verschiedener Akteure (Regierung, Opposition, EU, Gerichte, etc.), nicht als Pro/Contra-Polemik.
- Cluster nicht zu fein — lieber breite Diskurse als Mini-Themen.`;

  const user = `Liste:
${JSON.stringify(compact, null, 0)}

Erzeuge das JSON.`;

  try {
    const raw = await complete({ system, user, maxTokens: 3000, temperature: 0.3 });
    const json = JSON.parse(raw.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim());
    if (!Array.isArray(json.clusters)) return [];

    return json.clusters.map((c: any): DiskursCluster => {
      const idxs: number[] = Array.isArray(c.itemNumbers) ? c.itemNumbers.filter((n: any) => typeof n === 'number') : [];
      const clusterItems = idxs.map((n) => items[n]).filter(Boolean);
      return {
        id: `diskurs-${(c.id || c.title || 'thema').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
        title: c.title || 'Diskurs',
        summary: c.summary || '',
        positions: Array.isArray(c.positions) ? c.positions.filter((p: any) => p?.label && p?.text) : [],
        itemCount: clusterItems.length,
        jurisdictions: uniq(clusterItems.map((x) => x.jurisdiction)),
        sources: uniq(clusterItems.map((x) => x.source)).slice(0, 8),
        links: clusterItems.slice(0, 10).map((x) => ({ title: x.title, url: x.link, source: x.source })),
        windowDays: 7,
        generatedISO: new Date().toISOString(),
        provenance: { mode: 'llm', note: 'LLM-Cluster über Anthropic. Nur aus Tier-1-RSS, kein zusätzliches Wissen.' },
      };
    });
  } catch (e: any) {
    console.warn('[diskurs] LLM clustering failed, fallback to heuristic:', e.message);
    return clusterHeuristic(items);
  }
}

export async function buildDiskurse(): Promise<DiskursCluster[]> {
  const all = await fetchAllRssNews(8).catch(() => [] as RssItem[]);
  const recent = all.filter((it) => withinDays(it, 7));
  if (recent.length === 0) return [];

  if (isAnthropicAvailable()) {
    return clusterWithLLM(recent);
  }
  return clusterHeuristic(recent);
}
