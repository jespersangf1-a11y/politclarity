// Primärquellen-RSS — POLITclarity geht direkt zu offiziellen Stellen,
// deutsch wie international. Jede Quelle ist Tier-1 (Regierung, Parlament,
// Verfassungsgericht direkt) — Medien-Sekundärquellen sind hier nicht
// vertreten.

import { safeFetch, readTextCapped } from './safeFetch';

export interface RssItem {
  source: string;
  sourceUrl: string;
  language: 'de' | 'en' | 'fr';
  title: string;
  link: string;
  pubDate: string;
  description: string;
  tier: 'Tier 1' | 'Tier 2';
  category: 'gesetzgebung' | 'urteile' | 'reden' | 'eu' | 'internationales' | 'wirtschaft' | 'soziales' | 'sicherheit';
  jurisdiction: 'bund' | 'land' | 'eu' | 'international';
}

interface Feed {
  url: string;
  source: string;
  sourceUrl: string;
  language: 'de' | 'en' | 'fr';
  tier: 'Tier 1' | 'Tier 2';
  category: RssItem['category'];
  jurisdiction: RssItem['jurisdiction'];
}

const FEEDS: Feed[] = [
  // ============== DEUTSCHLAND BUND ==============
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/news-rss-bundestag.xml',
    source: 'Bundestag', sourceUrl: 'https://www.bundestag.de',
    language: 'de', tier: 'Tier 1', category: 'gesetzgebung', jurisdiction: 'bund' },
  { url: 'https://www.bundesrat.de/SiteGlobals/Functions/RSSFeed/DE/Service/Aktuell/RSSNewsfeed.xml',
    source: 'Bundesrat', sourceUrl: 'https://www.bundesrat.de',
    language: 'de', tier: 'Tier 1', category: 'gesetzgebung', jurisdiction: 'bund' },
  { url: 'https://www.bundesverfassungsgericht.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/RSSNewsfeed.xml',
    source: 'Bundesverfassungsgericht', sourceUrl: 'https://www.bundesverfassungsgericht.de',
    language: 'de', tier: 'Tier 1', category: 'urteile', jurisdiction: 'bund' },
  { url: 'https://www.bundesregierung.de/breg-de/-rss/aktuelles-77550?format=2',
    source: 'Bundesregierung', sourceUrl: 'https://www.bundesregierung.de',
    language: 'de', tier: 'Tier 1', category: 'reden', jurisdiction: 'bund' },
  { url: 'https://www.bmas.de/SiteGlobals/Functions/RSSFeed/DE/Service/RSS/Pressemitteilungen.xml',
    source: 'BMAS (Arbeit & Soziales)', sourceUrl: 'https://www.bmas.de',
    language: 'de', tier: 'Tier 1', category: 'soziales', jurisdiction: 'bund' },
  { url: 'https://www.bmi.bund.de/SiteGlobals/Functions/RSSFeed/DE/News/RSS_News.xml',
    source: 'BMI (Inneres)', sourceUrl: 'https://www.bmi.bund.de',
    language: 'de', tier: 'Tier 1', category: 'sicherheit', jurisdiction: 'bund' },
  { url: 'https://www.bmwk.de/SiteGlobals/Functions/RSSFeed/RSS2/DE/Pressemitteilungen.xml',
    source: 'BMWK (Wirtschaft & Klimaschutz)', sourceUrl: 'https://www.bmwk.de',
    language: 'de', tier: 'Tier 1', category: 'wirtschaft', jurisdiction: 'bund' },
  { url: 'https://www.bundesfinanzministerium.de/SiteGlobals/Functions/RSSFeed/DE/aktuelles/RSS_News.xml',
    source: 'BMF (Finanzen)', sourceUrl: 'https://www.bundesfinanzministerium.de',
    language: 'de', tier: 'Tier 1', category: 'wirtschaft', jurisdiction: 'bund' },
  { url: 'https://www.bmuv.de/api/rss/news.xml',
    source: 'BMUV (Umwelt)', sourceUrl: 'https://www.bmuv.de',
    language: 'de', tier: 'Tier 1', category: 'gesetzgebung', jurisdiction: 'bund' },
  { url: 'https://www.auswaertiges-amt.de/-/SiteGlobals/Functions/RSSFeed/RSSFeed_Pressemitteilungen?nn=361258',
    source: 'Auswärtiges Amt', sourceUrl: 'https://www.auswaertiges-amt.de',
    language: 'de', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },

  // ============== EUROPÄISCHE INSTITUTIONEN ==============
  { url: 'https://ec.europa.eu/commission/presscorner/api/rss?language=de&service=press-release',
    source: 'EU-Kommission', sourceUrl: 'https://ec.europa.eu',
    language: 'de', tier: 'Tier 1', category: 'eu', jurisdiction: 'eu' },
  { url: 'https://www.europarl.europa.eu/rss/doc/top-stories/de.xml',
    source: 'EU-Parlament', sourceUrl: 'https://www.europarl.europa.eu',
    language: 'de', tier: 'Tier 1', category: 'eu', jurisdiction: 'eu' },
  { url: 'https://www.consilium.europa.eu/de/rss/',
    source: 'EU-Rat', sourceUrl: 'https://www.consilium.europa.eu',
    language: 'de', tier: 'Tier 1', category: 'eu', jurisdiction: 'eu' },
  { url: 'https://www.ecb.europa.eu/rss/press.html',
    source: 'EZB (Europäische Zentralbank)', sourceUrl: 'https://www.ecb.europa.eu',
    language: 'en', tier: 'Tier 1', category: 'wirtschaft', jurisdiction: 'eu' },

  // ============== INTERNATIONALE ORGANISATIONEN ==============
  { url: 'https://news.un.org/feed/subscribe/de/news/all/rss.xml',
    source: 'Vereinte Nationen', sourceUrl: 'https://news.un.org',
    language: 'de', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.nato.int/cps/en/natohq/news_rss.htm',
    source: 'NATO', sourceUrl: 'https://www.nato.int',
    language: 'en', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.oecd.org/newsroom/feed/',
    source: 'OECD', sourceUrl: 'https://www.oecd.org',
    language: 'en', tier: 'Tier 1', category: 'wirtschaft', jurisdiction: 'international' },

  // ============== ANDERE STAATEN — REGIERUNGEN ==============
  { url: 'https://www.gov.uk/government/announcements.atom',
    source: 'UK Government', sourceUrl: 'https://www.gov.uk',
    language: 'en', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.whitehouse.gov/feed/',
    source: 'The White House', sourceUrl: 'https://www.whitehouse.gov',
    language: 'en', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.elysee.fr/feed.xml',
    source: 'Élysée (Frankreich)', sourceUrl: 'https://www.elysee.fr',
    language: 'fr', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.bundeskanzleramt.gv.at/aktuelles.rss',
    source: 'Bundeskanzleramt Österreich', sourceUrl: 'https://www.bundeskanzleramt.gv.at',
    language: 'de', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
  { url: 'https://www.admin.ch/gov/de/start/dokumentation/medienmitteilungen.rss.html',
    source: 'Schweizer Bundesrat', sourceUrl: 'https://www.admin.ch',
    language: 'de', tier: 'Tier 1', category: 'internationales', jurisdiction: 'international' },
];

function parseRss(xml: string, feed: Feed, limit: number): RssItem[] {
  const items: RssItem[] = [];
  const itemRe = /<(?:item|entry)[^>]*>([\s\S]*?)<\/(?:item|entry)>/g;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < limit) {
    const block = m[1];
    const pickInner = (tag: string) => {
      const r = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(block);
      return r ? r[1].replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : '';
    };
    const pickAttr = (tag: string, attr: string) => {
      const r = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`).exec(block);
      return r ? r[1] : '';
    };
    const title = pickInner('title');
    const link = pickInner('link') || pickAttr('link', 'href');
    if (!title || !link) continue;
    items.push({
      source: feed.source,
      sourceUrl: feed.sourceUrl,
      language: feed.language,
      title,
      link,
      pubDate: pickInner('pubDate') || pickInner('published') || pickInner('dc:date') || pickInner('updated') || new Date().toISOString(),
      description: (pickInner('description') || pickInner('summary') || pickInner('content')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      tier: feed.tier,
      category: feed.category,
      jurisdiction: feed.jurisdiction,
    });
  }
  return items;
}

async function fetchFeed(feed: Feed, perFeed = 6): Promise<RssItem[]> {
  try {
    // I2: safeFetch statt fetchWithTimeout — validiert die Ziel-URL UND jede Redirect-Location
    // gegen private/interne Adressbereiche (SSRF-Schutz), nicht nur den initialen Host.
    const res = await safeFetch(feed.url, {
      headers: { 'User-Agent': 'politclarity-backend/0.1', 'Accept': 'application/rss+xml, application/xml, application/atom+xml, text/xml, */*' },
      timeoutMs: 10_000,
    });
    if (!res.ok) {
      console.warn(`[RSS] ${feed.source}: HTTP ${res.status}`);
      return [];
    }
    const xml = await readTextCapped(res);
    const items = parseRss(xml, feed, perFeed);
    console.log(`[RSS] ${feed.source} [${feed.language}]: ${items.length} items`);
    return items;
  } catch (e: any) {
    console.warn(`[RSS] ${feed.source} failed:`, e.message);
    return [];
  }
}

export async function fetchAllRssNews(perFeed = 5): Promise<RssItem[]> {
  const results = await Promise.all(FEEDS.map((f) => fetchFeed(f, perFeed)));
  return results.flat();
}
