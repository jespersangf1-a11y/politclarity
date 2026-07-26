// BVerfG — wir versuchen mehrere bekannte RSS-/Atom-URLs der Pressemitteilungen.
// Die Domain rotiert ihre Feeds gelegentlich; der erste funktionierende gewinnt.

import { safeFetch, readTextCapped } from './safeFetch';

const FEEDS = [
  'https://www.bundesverfassungsgericht.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/RSSNewsfeed.xml',
  'https://www.bundesverfassungsgericht.de/SharedDocs/Pressemitteilungen/DE/rss/rss.xml',
  'https://www.bundesverfassungsgericht.de/DE/Service/RSS/rss_pressemitteilungen.xml',
  // RSSHub-Spiegel als Notfall-Fallback (öffentlich, aber kein offizieller Endpoint):
  'https://rsshub.app/bundesverfassungsgericht/pressemitteilungen',
];

export interface BverfgItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
}

function parseFeed(xml: string, limit: number): BverfgItem[] {
  const items: BverfgItem[] = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < limit) {
    const block = m[1];
    const pick = (tag: string) => {
      const r = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(block);
      return r ? r[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
    };
    items.push({
      title: pick('title'),
      link: pick('link'),
      pubDate: pick('pubDate'),
      description: pick('description'),
    });
  }
  return items;
}

export async function fetchBverfgFeed(limit = 10): Promise<BverfgItem[]> {
  for (const url of FEEDS) {
    try {
      // I2: safeFetch statt fetchWithTimeout — validiert die Ziel-URL UND jede Redirect-Location
      // gegen private/interne Adressbereiche (SSRF-Schutz). Besonders wichtig hier: der
      // rsshub.app-Fallback ist ein Drittanbieter-Spiegel, kein offizieller Endpoint.
      const res = await safeFetch(url, { headers: { 'User-Agent': 'politclarity-backend/0.1' }, timeoutMs: 10_000 });
      if (!res.ok) {
        console.warn(`[BVerfG] ${url} HTTP ${res.status}`);
        continue;
      }
      const xml = await readTextCapped(res);
      const items = parseFeed(xml, limit);
      if (items.length > 0) {
        console.log(`[BVerfG] loaded ${items.length} items from ${url}`);
        return items;
      }
    } catch (e: any) {
      console.warn(`[BVerfG] ${url} failed:`, e.message);
    }
  }
  console.warn('[BVerfG] all feed URLs failed');
  return [];
}
