// SSRF-Schutz + Timeout-Wrapper fuer alle ausgehenden HTTP-Requests des Backends.
import * as dns from "node:dns/promises";
import { isIP } from "node:net";
import { fetch as undiciFetch, Agent } from "undici";

export class SsrfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfError";
  }
}

function isBlockedIPv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true; // nicht parsebar -> fail closed
  }
  const [a, b, c, d] = parts;
  if (a === 0) return true; // 0.0.0.0/8 (unspecified / "this host")
  if (a === 127) return true; // loopback 127.0.0.0/8
  if (a === 10) return true; // private 10.0.0.0/8
  if (a === 172 && b >= 16 && b <= 31) return true; // private 172.16.0.0/12
  if (a === 192 && b === 168) return true; // private 192.168.0.0/16
  if (a === 169 && b === 254) return true; // link-local 169.254.0.0/16
  if (a >= 224 && a <= 239) return true; // multicast 224.0.0.0/4
  if (a === 255 && b === 255 && c === 255 && d === 255) return true; // broadcast
  return false;
}

// Parst eine IPv6-Adresse (inkl. eingebetteter IPv4) zu 16 Bytes. null bei Fehler.
function parseIPv6ToBytes(input: string): number[] | null {
  let addr = input.split("%")[0]; // Zone-ID entfernen
  let v4Suffix: number[] | null = null;
  if (addr.includes(".")) {
    const idx = addr.lastIndexOf(":");
    if (idx === -1) return null;
    const v4 = addr.slice(idx + 1).split(".").map((p) => Number(p));
    if (v4.length !== 4 || v4.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    v4Suffix = v4;
    addr = addr.slice(0, idx + 1) + "0:0";
  }

  const halves = addr.split("::");
  if (halves.length > 2) return null;

  const parseGroups = (s: string): number[] | null => {
    if (s === "") return [];
    const bytes: number[] = [];
    for (const g of s.split(":")) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
      const val = parseInt(g, 16);
      bytes.push((val >> 8) & 0xff, val & 0xff);
    }
    return bytes;
  };

  const head = parseGroups(halves[0]);
  if (head === null) return null;

  let bytes: number[];
  if (halves.length === 2) {
    const tail = parseGroups(halves[1]);
    if (tail === null) return null;
    const missing = 16 - head.length - tail.length;
    if (missing < 0) return null;
    bytes = [...head, ...new Array(missing).fill(0), ...tail];
  } else {
    bytes = head;
  }
  if (bytes.length !== 16) return null;
  if (v4Suffix) {
    bytes[12] = v4Suffix[0];
    bytes[13] = v4Suffix[1];
    bytes[14] = v4Suffix[2];
    bytes[15] = v4Suffix[3];
  }
  return bytes;
}

function isBlockedIPv6(ip: string): boolean {
  const b = parseIPv6ToBytes(ip);
  if (b === null) return true; // fail closed
  // IPv4-mapped ::ffff:a.b.c.d -> als IPv4 pruefen
  const first10Zero = b.slice(0, 10).every((x) => x === 0);
  if (first10Zero && b[10] === 0xff && b[11] === 0xff) {
    return isBlockedIPv4(`${b[12]}.${b[13]}.${b[14]}.${b[15]}`);
  }
  const allZero = b.every((x) => x === 0);
  if (allZero) return true; // :: unspecified
  if (b.slice(0, 15).every((x) => x === 0) && b[15] === 1) return true; // ::1 loopback
  // IPv4-kompatibel (veraltet) ::a.b.c.d: Bytes 0-11 alle 0, aber weder :: noch ::1
  // (beide oben bereits behandelt) -> letzte 4 Bytes als IPv4 pruefen. Deckt z.B.
  // ::127.0.0.1, ::10.0.0.1, ::169.254.169.254 ab, die sonst durchrutschen wuerden.
  const first12Zero = b.slice(0, 12).every((x) => x === 0);
  if (first12Zero) {
    return isBlockedIPv4(`${b[12]}.${b[13]}.${b[14]}.${b[15]}`);
  }
  if ((b[0] & 0xfe) === 0xfc) return true; // fc00::/7 unique-local
  if (b[0] === 0xfe && (b[1] & 0xc0) === 0x80) return true; // fe80::/10 link-local
  if (b[0] === 0xff) return true; // ff00::/8 multicast
  return false;
}

function isBlockedIp(ip: string): boolean {
  const fam = isIP(ip);
  if (fam === 4) return isBlockedIPv4(ip);
  if (fam === 6) return isBlockedIPv6(ip);
  return true; // unbekanntes Format -> fail closed
}

export interface PinnedAddress {
  address: string;
  family: 4 | 6;
}

// Loest den Host einer URL EINMAL auf, validiert alle Records gegen die Blockliste und
// gibt genau die validierte Adresse zurueck, auf die spaeter die tatsaechliche Verbindung
// gepinnt wird. Wirft SsrfError bei jedem Verstoss (Schema, Parsing, interne Adresse).
//
// Wichtig fuer DNS-Rebinding-Schutz: der Aufrufer MUSS die hier zurueckgegebene Adresse
// fuer die eigentliche Verbindung verwenden (statt den Hostnamen erneut aufzuloesen) -
// sonst kann ein Angreifer, der die DNS-Zone kontrolliert, diese Validierungs-Anfrage mit
// einer oeffentlichen IP beantworten und eine spaetere, unabhaengige Aufloesung (z.B. durch
// `fetch` selbst) mit einer internen IP (127.0.0.1 / 169.254.169.254 / 10.x) - klassisches
// DNS-Rebinding, ganz ohne Race-Condition.
async function resolveValidatedAddress(rawUrl: string): Promise<PinnedAddress> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SsrfError(`Ungueltige URL: ${rawUrl}`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new SsrfError(`Unerlaubtes Schema: ${parsed.protocol}`);
  }
  let hostname = parsed.hostname;
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1); // IPv6-Literal-Klammern entfernen
  }
  const literalFamily = isIP(hostname);
  if (literalFamily !== 0) {
    if (isBlockedIp(hostname)) {
      throw new SsrfError(`Interne Adresse blockiert: ${hostname}`);
    }
    return { address: hostname, family: literalFamily === 6 ? 6 : 4 };
  }
  let records: { address: string; family: number }[];
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw new SsrfError(`DNS-Aufloesung fehlgeschlagen: ${hostname}`);
  }
  if (records.length === 0) {
    throw new SsrfError(`Keine Adressen fuer Host: ${hostname}`);
  }
  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new SsrfError(`Host ${hostname} loest auf interne Adresse ${rec.address} auf`);
    }
  }
  // Alle Records wurden als oeffentlich validiert -> deterministisch auf den ersten pinnen.
  // Das ist genau die Adresse, die spaeter fuer die Verbindung erzwungen wird - ein zweiter,
  // unabhaengiger DNS-Lookup durch `fetch` findet nicht mehr statt.
  const chosen = records[0];
  return { address: chosen.address, family: chosen.family === 6 ? 6 : 4 };
}

export async function assertPublicHttpUrl(rawUrl: string): Promise<void> {
  await resolveValidatedAddress(rawUrl);
}

// Baut eine `net`/`dns`-kompatible Lookup-Funktion, die JEDE Anfrage (unabhaengig vom
// uebergebenen Hostnamen) mit der einen, vorab validierten Adresse beantwortet. Exportiert
// fuer direkte Unit-Tests (siehe safeFetch.test.ts) unabhaengig vom undici-Dispatcher.
export function buildPinnedLookup(pinned: PinnedAddress) {
  return (
    _hostname: string,
    _options: unknown,
    callback: (
      err: NodeJS.ErrnoException | null,
      addresses: Array<{ address: string; family: number }>
    ) => void
  ): void => {
    callback(null, [{ address: pinned.address, family: pinned.family }]);
  };
}

// Erstellt einen einmaligen (nicht globalen) undici-Agent, dessen Socket-Verbindung fest auf
// `pinned` gepinnt ist. Hostname/Host-Header und TLS-SNI bleiben unveraendert (nur der
// `connect.lookup` wird ueberschrieben) - HTTPS-Zertifikatspruefung laeuft also weiterhin
// gegen den echten Hostnamen, nur der tatsaechliche Socket geht garantiert an `pinned`.
// Exportiert fuer direkte Integrations-Tests (siehe safeFetch.test.ts).
export function buildPinnedDispatcher(pinned: PinnedAddress): Agent {
  return new Agent({
    connect: {
      lookup: buildPinnedLookup(pinned),
    },
  });
}

export async function fetchWithTimeout(
  url: string,
  opts: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // Route through undici's OWN `fetch` (not Node's global `fetch`), so the pinned
    // `dispatcher` built by `buildPinnedDispatcher` is always consumed by the exact same
    // undici instance that constructed it. Node's global `fetch` is powered by whatever
    // undici version Node happens to vendor internally (`process.versions.undici`); passing a
    // dispatcher built from the userland `undici` package into it only works when that
    // installed version exactly matches Node's internal one, otherwise it throws
    // `InvalidArgumentError` and takes down every outbound fetch. Using undici's own `fetch`
    // end-to-end removes that coupling entirely - registry drift within the `undici` major is
    // now harmless. undici's `Response`/`RequestInit` are structurally compatible with the
    // global fetch types (.ok/.status/.headers.get()/.body/.text()/.json() all present) but are
    // distinct TS declarations, hence the casts at this boundary.
    const res = await undiciFetch(url, {
      ...opts,
      signal: controller.signal,
    } as unknown as Parameters<typeof undiciFetch>[1]);
    return res as unknown as Response;
  } finally {
    clearTimeout(timer);
  }
}

export async function safeFetch(
  url: string,
  // M5: kein `maxBytes` hier — das würde eine Garantie vortäuschen, die safeFetch nicht
  // einlöst. Der Byte-Cap wird ausschließlich von `readTextCapped` (bzw. dem jeweiligen
  // Aufrufer, siehe contentFetcher.ts) beim Body-Lesen durchgesetzt, nicht beim Fetch selbst.
  opts: RequestInit & { timeoutMs?: number; maxRedirects?: number } = {}
): Promise<Response> {
  const { timeoutMs = 12_000, maxRedirects = 3, ...rest } = opts;
  let currentUrl = url;
  let redirects = 0;
  while (true) {
    // Pin EVERY hop: resolve+validate+pin fresh for the initial URL and for every redirect
    // Location, so an attacker cannot rebind DNS between validation and connection on any hop.
    const pinned = await resolveValidatedAddress(currentUrl);
    const dispatcher = buildPinnedDispatcher(pinned);
    // No explicit `RequestInit & { dispatcher?: Agent }` annotation here (on purpose): the
    // global `RequestInit` already declares an optional `dispatcher` field typed against Node's
    // bundled `undici-types` package, so intersecting it with `{ dispatcher?: Agent }` (the
    // `undici` package's own class) forces TS to merge the two into `Dispatcher & Agent` - two
    // separate type declarations for the same runtime shape that don't structurally line up
    // (their installed versions differ slightly). Leaving this literal un-annotated lets TS
    // infer `dispatcher`'s type fresh (as `Agent`, since it's assigned last) instead of merging.
    const initWithDispatcher = {
      ...rest,
      redirect: "manual" as const,
      dispatcher,
    };
    let res: Response;
    try {
      res = await fetchWithTimeout(
        currentUrl,
        // Cast: `fetchWithTimeout`'s public signature intentionally keeps the global
        // `RequestInit` type (see comment there), whose `dispatcher` is typed against Node's
        // `undici-types`. The object above carries the `undici` package's own `Agent` instead -
        // functionally identical at runtime (undici's `fetch` reads `dispatcher` structurally),
        // just a different TS declaration, hence the cast at this call boundary.
        initWithDispatcher as unknown as RequestInit,
        timeoutMs
      );
    } catch (err) {
      await dispatcher.close().catch(() => {});
      throw err;
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return res;
      if (redirects >= maxRedirects) {
        await dispatcher.close().catch(() => {});
        throw new SsrfError(`Zu viele Redirects (>${maxRedirects})`);
      }
      redirects += 1;
      currentUrl = new URL(location, currentUrl).toString();
      try {
        await res.body?.cancel();
      } catch {
        // Body-Cancel-Fehler ignorieren
      } finally {
        await dispatcher.close().catch(() => {});
      }
      continue;
    }
    // Final response: do NOT close the dispatcher here - the caller (e.g. contentFetcher's
    // streaming body-cap reader) may still be reading `res.body`. This Agent is a one-off,
    // per-hop instance (not the global dispatcher), so it holds at most one idle connection;
    // undici closes it on its own once idle past `keepAliveTimeout` (default 4s).
    return res;
  }
}

// Body-Größen-Cap für Text/JSON-Reads — spiegelt contentFetcher.ts.
export const MAX_BODY_BYTES = 2_000_000; // 2 MB

export async function readTextCapped(res: Response, maxBytes: number = MAX_BODY_BYTES): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return res.text();
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (bytes < maxBytes) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) { chunks.push(value); bytes += value.length; }
  }
  try { await reader.cancel(); } catch {}
  const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  return new TextDecoder('utf-8', { fatal: false }).decode(buffer);
}
