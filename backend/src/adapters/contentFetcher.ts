// Holt eine URL und extrahiert daraus lesbaren Text.
// Unterstützt: HTML-Seiten (article extraction), RSS/Atom-Feeds, plain text.

import { safeFetch, SsrfError } from './safeFetch';

const MAX_BYTES = 2_000_000; // 2 MB Limit
const FETCH_TIMEOUT_MS = 12_000;

export interface FetchedContent {
  url: string;
  title: string;
  text: string;
  publisher: string;
  publishedAt?: string;
  contentType: string;
  bytesRead: number;
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(html: string): string {
  const ogTitle = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html);
  if (ogTitle) return ogTitle[1].trim();
  const twTitle = /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["']/i.exec(html);
  if (twTitle) return twTitle[1].trim();
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return t ? t[1].replace(/\s+/g, ' ').trim() : 'Ohne Titel';
}

function extractPublisher(html: string, url: string): string {
  const ogSite = /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i.exec(html);
  if (ogSite) return ogSite[1].trim();
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '');
  } catch {
    return '—';
  }
}

function extractPublishedAt(html: string): string | undefined {
  const meta = /<meta[^>]+property=["']article:published_time["'][^>]+content=["']([^"']+)["']/i.exec(html);
  if (meta) return meta[1].trim();
  const date = /<meta[^>]+name=["']date["'][^>]+content=["']([^"']+)["']/i.exec(html);
  if (date) return date[1].trim();
  const time = /<time[^>]+datetime=["']([^"']+)["']/i.exec(html);
  if (time) return time[1].trim();
  return undefined;
}

function extractArticleBody(html: string): string {
  // Heuristik: <article>, <main>, oder größter <div> mit <p>-Tags
  const articleMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  if (articleMatch) return stripHtml(articleMatch[1]);

  const mainMatch = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  if (mainMatch) return stripHtml(mainMatch[1]);

  // Fallback: alle <p>-Tags zusammenfügen
  const paragraphs = html.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (paragraphs && paragraphs.length > 3) {
    return paragraphs.map((p) => stripHtml(p)).filter((s) => s.length > 40).join('\n\n');
  }

  return stripHtml(html);
}

export async function fetchContent(
  url: string,
  fetcher: typeof safeFetch = safeFetch,
): Promise<FetchedContent> {
  let res: Response;
  try {
    // safeFetch validiert die Ziel-URL (und jede Redirect-Location) gegen private/interne
    // Adressbereiche und übernimmt Timeout + Redirect-Handling.
    res = await fetcher(url, {
      timeoutMs: FETCH_TIMEOUT_MS,
      // M5: safeFetch nimmt kein maxBytes mehr entgegen — der Byte-Cap wird unten beim
      // Body-Lesen (bis MAX_BYTES) selbst durchgesetzt, nicht beim Fetch-Aufruf.
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; politclarity-bot/0.1; +https://politclarity.de)',
        'Accept': 'text/html,application/xhtml+xml,application/xml,*/*',
        'Accept-Language': 'de-DE,de;q=0.9,en;q=0.5',
      },
    });
  } catch (e) {
    if (e instanceof SsrfError) {
      throw new SsrfError('nicht erlaubte Ziel-URL');
    }
    throw e;
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  const contentType = res.headers.get('content-type') || '';
  const reader = res.body?.getReader();
  if (!reader) throw new Error('Antwort ohne Body');

  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (bytes < MAX_BYTES) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) { chunks.push(value); bytes += value.length; }
    if (bytes >= MAX_BYTES) break;
  }
  try { await reader.cancel(); } catch {}

  const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const raw = decoder.decode(buffer);

  const title = extractTitle(raw);
  const publisher = extractPublisher(raw, url);
  const publishedAt = extractPublishedAt(raw);
  const text = extractArticleBody(raw);

  return {
    url,
    title,
    text,
    publisher,
    publishedAt,
    contentType,
    bytesRead: bytes,
  };
}
