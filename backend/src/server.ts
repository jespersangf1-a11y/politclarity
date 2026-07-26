import express, { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cron from 'node-cron';
import rateLimit from 'express-rate-limit';
import { cache } from './store/cache';
import { refreshAll } from './jobs/refreshAll';
import { analyzeMedia, MEDIA_FORMATS, DEPTHS, FOCUS_KEYS } from './services/mediaAnalysis';
import { isAnthropicAvailable } from './adapters/anthropic';
import { buildPoliticianProfile } from './services/politicianProfile';
import { readCachedPolitician, storePoliticianProfile } from './store/politicianCache';
import { buildActors } from './services/actorsAggregation';
import { buildDiskurse, DiskursCluster } from './services/diskursAggregation';
import { clampPort, clampRefreshMinutes, clampTrustProxy } from './config';
import { SsrfError } from './adapters/safeFetch';

const PORT = clampPort(process.env.PORT);
const REFRESH_MINUTES = clampRefreshMinutes(process.env.REFRESH_MINUTES);

// Gate für POST /api/v1/refresh: prüft das geteilte Secret im Header x-refresh-token.
function requireRefreshToken(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.REFRESH_TOKEN;
  if (!expected) {
    console.warn('[refresh] REFRESH_TOKEN ist nicht gesetzt — Refresh wird abgelehnt');
    return res.status(401).json({ error: 'Refresh nicht autorisiert', code: 'REFRESH_TOKEN_MISSING' });
  }
  if (req.get('x-refresh-token') !== expected) {
    return res.status(401).json({ error: 'Refresh nicht autorisiert', code: 'REFRESH_UNAUTHORIZED' });
  }
  next();
}

// Duck-typing statt `instanceof ZodError`: zod-Fehler werden ausschließlich anhand von
// Name+Shape erkannt, damit die Prüfung auch über Modul-/Bundle-Grenzen hinweg stabil bleibt.
function isZodError(err: any): boolean {
  return err?.name === 'ZodError' && Array.isArray(err?.issues);
}

// Ermittelt den HTTP-Status für die zentrale Fehler-Middleware:
// - SsrfError (Task 3, safeFetch/contentFetcher) -> 400, NIE 500 (kein Server-Fehler,
//   sondern eine vom Client angeforderte, geblockte Ziel-URL).
// - zod-Validierungsfehler -> 400.
// - alles mit einem numerischen err.status/err.statusCode (u.a. express.json()-
//   Body-Parser-Fehler: 413 entity.too.large, 400 entity.parse.failed) -> dieser Code,
//   aber NUR wenn er in den gültigen 4xx/5xx-Bereich fällt (M6) — ein pathologischer Wert
//   (z.B. 99999 oder -1) würde sonst beim späteren `res.status(status)` selbst crashen.
// - sonst -> 500.
function resolveErrorStatus(err: any): number {
  if (err instanceof SsrfError) return 400;
  if (isZodError(err)) return 400;
  const numeric = err?.status ?? err?.statusCode;
  if (typeof numeric === 'number' && Number.isInteger(numeric) && numeric >= 400 && numeric <= 599) {
    return numeric;
  }
  return 500;
}

// M1: Whitelist der App-eigenen Fehlercodes, die an den Client durchgereicht werden dürfen.
// Alles andere (insb. Node/undici-interne Codes wie ENOTFOUND, ECONNREFUSED, UND_ERR_*) wird
// stillschweigend weggelassen — solche Codes sind Implementierungsdetails der Upstream-Anbindung
// und kein stabiles, für Clients gedachtes API-Vokabular.
const KNOWN_ERROR_CODES = new Set([
  'RATE_LIMITED',
  'ORIGIN_FORBIDDEN',
  'REFRESH_TOKEN_MISSING',
  'REFRESH_UNAUTHORIZED',
]);

function resolvePublicErrorCode(err: any): string | undefined {
  const code = err?.code;
  return typeof code === 'string' && KNOWN_ERROR_CODES.has(code) ? code : undefined;
}

// Zentrale Fehler-Middleware (B5) — MUSS als letzte Middleware registriert werden. Fängt
// sowohl geworfene Route-Fehler (via next(e)) als auch express.json()-Fehler und antwortet
// IMMER mit einer generischen JSON-Hülle. Details (inkl. Stacktrace) werden ausschließlich
// serverseitig geloggt — niemals Upstream-Nachrichten, Stacktraces oder SDK-Interna an den
// Client durchreichen.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const status = resolveErrorStatus(err);
  console.error(
    `[error] ${req.method} ${req.originalUrl} -> ${status}:`,
    err?.stack || err?.message || err,
  );
  if (res.headersSent) return next(err);
  res.status(status).json({ error: 'Interner Fehler', code: resolvePublicErrorCode(err) });
};

export function createApp(): express.Express {
  const app = express();

  // C2: Vertraut genau N Hops von X-Forwarded-For (Default 1, per TRUST_PROXY überschreibbar) —
  // erforderlich, damit req.ip hinter dem Plattform-Edge-Proxy (Render/Fly) die echte Client-IP
  // ist. MUSS vor den Rate-Limitern gesetzt werden, sonst limitiert express-rate-limit effektiv
  // nur die eine Edge-Proxy-Adresse für alle Clients. Bewusst eine konkrete Zahl statt `true` —
  // `true` vertraut der GESAMTEN X-Forwarded-For-Kette und lässt jeden Client seine eigene
  // Absender-IP fälschen (express-rate-limit warnt/blockt das sogar explizit als
  // ERR_ERL_PERMISSIVE_TRUST_PROXY).
  app.set('trust proxy', clampTrustProxy(process.env.TRUST_PROXY));

  // CORS-Allowlist aus ALLOWED_ORIGINS (CSV, ohne Slash am Ende).
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      // Anfragen ohne Origin (curl, native App, Server-zu-Server) sind erlaubt.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      // Unbekannte Browser-Origin: keine CORS-Header setzen (Browser blockt).
      return callback(null, false);
    },
  };
  app.use(cors(corsOptions));
  app.use(express.json());

  // Blockt state-changing Requests aus fremden Browser-Origins serverseitig (403).
  function requireAllowedOrigin(req: Request, res: Response, next: NextFunction) {
    const origin = req.get('origin');
    if (origin && !allowedOrigins.includes(origin)) {
      return res.status(403).json({ error: 'Origin nicht erlaubt', code: 'ORIGIN_FORBIDDEN' });
    }
    next();
  }

  // Lockeres globales Limit für alle Lese-Endpunkte.
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Zu viele Anfragen', code: 'RATE_LIMITED' },
  });
  app.use('/api/v1', apiLimiter);

  // Strenges Limit für teure/schreibende Endpunkte (8 pro 15 Min pro IP).
  const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Zu viele Anfragen', code: 'RATE_LIMITED' },
  });

  // Health
  app.get('/api/v1/health', (_req, res) => {
    const lr = cache.get<{ at: string; errors: string[] }>('lastRefresh');
    // M2: `errors[]` kann bis zu 200 Zeichen rohen Upstream-Body enthalten (siehe z.B.
    // bundestagDip.ts' fetchJson-Fehlermeldung) — das NIE unbearbeitet auf einem öffentlichen
    // Endpoint ausgeben. Stattdessen nur Anzahl + Quellenname (der Teil vor dem ersten ":",
    // z.B. "DIP"/"BVerfG"/"RSS"/"AW", siehe refreshAll.ts) durchreichen.
    const errors = lr?.data?.errors || [];
    res.json({
      ok: true,
      serverTime: new Date().toISOString(),
      lastRefresh: lr?.data
        ? {
            at: lr.data.at,
            errorCount: errors.length,
            errorSources: errors.map((e) => e.split(':')[0].trim()),
          }
        : null,
    });
  });

  // Topics
  app.get('/api/v1/topics', (_req, res) => {
    const entry = cache.get<Record<string, any>>('topics');
    res.json({
      data: entry?.data ? Object.values(entry.data) : [],
      updatedAt: entry?.updatedAt || null,
    });
  });

  app.get('/api/v1/topics/:id', (req, res) => {
    const entry = cache.get<Record<string, any>>('topics');
    const t = entry?.data?.[req.params.id];
    if (!t) return res.status(404).json({ error: 'Topic nicht gefunden', id: req.params.id });
    res.json({ data: t, updatedAt: entry?.updatedAt });
  });

  // Politiker:innen
  app.get('/api/v1/politicians', (_req, res) => {
    const entry = cache.get<Record<string, any>>('politicians');
    res.json({
      data: entry?.data ? Object.values(entry.data) : [],
      updatedAt: entry?.updatedAt || null,
    });
  });

  app.get('/api/v1/politicians/:id', async (req, res, next) => {
    const id = req.params.id;
    // 1) Cache pruefen — angereicherte Profile UND Bulk-Liste aus dem Refresh-Job
    const hit = readCachedPolitician(id);
    if (hit) return res.json({ data: hit.data, updatedAt: hit.updatedAt });

    // 2) Dynamisch aus abgeordnetenwatch + LLM bauen (Point B)
    try {
      const profile = await buildPoliticianProfile(id);
      if (!profile) return res.status(404).json({ error: 'Profil nicht gefunden', id });
      // Unter eigenem Key ablegen; die Map wird IN storePoliticianProfile frisch
      // gelesen -> refreshAll ueberschreibt es nie, kein Lost-Update mit dem Cron.
      storePoliticianProfile(profile);
      res.json({ data: profile, updatedAt: new Date().toISOString() });
    } catch (e) {
      next(e);
    }
  });

  // Akteure (Parteien, Ministerien, Institutionen) — Point C
  app.get('/api/v1/actors', async (_req, res, next) => {
    try {
      const cached = cache.get<{ list: any[]; at: string }>('actors');
      // Cache 30 Min gültig
      if (cached?.data && Date.now() - new Date(cached.data.at).getTime() < 30 * 60_000) {
        return res.json({ data: cached.data.list, updatedAt: cached.data.at });
      }
      const list = await buildActors();
      const at = new Date().toISOString();
      cache.set('actors', { list, at });
      res.json({ data: list, updatedAt: at });
    } catch (e) {
      next(e);
    }
  });

  // Diskurse — Point D
  app.get('/api/v1/diskurse', async (_req, res, next) => {
    try {
      const cached = cache.get<{ list: DiskursCluster[]; at: string }>('diskurse');
      // Cache 60 Min gültig — LLM-Calls sind teuer
      if (cached?.data && Date.now() - new Date(cached.data.at).getTime() < 60 * 60_000) {
        return res.json({ data: cached.data.list, updatedAt: cached.data.at });
      }
      const list = await buildDiskurse();
      const at = new Date().toISOString();
      cache.set('diskurse', { list, at });
      res.json({ data: list, updatedAt: at });
    } catch (e) {
      next(e);
    }
  });

  app.get('/api/v1/diskurse/:id', async (req, res, next) => {
    try {
      const cached = cache.get<{ list: DiskursCluster[]; at: string }>('diskurse');
      let list = cached?.data?.list;
      if (!list) {
        list = await buildDiskurse();
        cache.set('diskurse', { list, at: new Date().toISOString() });
      }
      const d = list.find((x) => x.id === req.params.id);
      if (!d) return res.status(404).json({ error: 'Diskurs nicht gefunden', id: req.params.id });
      res.json({ data: d, updatedAt: cached?.data?.at || new Date().toISOString() });
    } catch (e) {
      next(e);
    }
  });

  // Manueller Refresh-Trigger — Origin-Check, striktes Limit, Token-Auth.
  app.post('/api/v1/refresh', requireAllowedOrigin, strictLimiter, requireRefreshToken, async (_req, res, next) => {
    try {
      const r = await refreshAll();
      res.json({ ok: true, ...r });
    } catch (e) {
      next(e);
    }
  });

  // Medien-Analyse — Origin-Check + striktes Limit (teurer LLM-Call).
  app.post('/api/v1/media/analyze', requireAllowedOrigin, strictLimiter, async (req, res, next) => {
    try {
      const { url, text, format, depth, focuses, userPrompt } = req.body || {};
      if (!url && !text) {
        return res.status(400).json({ error: 'url oder text muss angegeben werden' });
      }
      if (!MEDIA_FORMATS.includes(format)) {
        return res.status(400).json({ error: `format muss einer von: ${MEDIA_FORMATS.join(', ')}` });
      }
      const effectiveDepth = depth ?? 'standard';
      if (!DEPTHS.includes(effectiveDepth)) {
        return res.status(400).json({ error: `depth muss einer von: ${DEPTHS.join(', ')}` });
      }
      const focusArr: unknown[] = Array.isArray(focuses) ? focuses : [];
      const badFocus = focusArr.find((f) => !FOCUS_KEYS.includes(f as any));
      if (badFocus !== undefined) {
        return res.status(400).json({ error: `Ungültiger Fokus: ${String(badFocus)}. Erlaubt: ${FOCUS_KEYS.join(', ')}` });
      }
      if (userPrompt !== undefined && typeof userPrompt !== 'string') {
        return res.status(400).json({ error: 'userPrompt muss ein String sein' });
      }
      const analysis = await analyzeMedia({
        url, text, format, depth: effectiveDepth,
        focuses: focusArr as string[],
        userPrompt,
      });
      res.json({ data: analysis });
    } catch (e) {
      next(e);
    }
  });

  app.get('/api/v1/media/status', (_req, res) => {
    res.json({
      llmAvailable: isAnthropicAvailable(),
      mode: isAnthropicAvailable() ? 'llm' : 'heuristic',
    });
  });

  // Zentrale Fehler-Middleware — MUSS als letzte Middleware registriert werden, damit sie
  // sowohl next(e) aus allen Routen oben als auch express.json()-Body-Parser-Fehler fängt.
  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  const app = createApp();

  // Initial-Refresh beim Start (asynchron, blockiert Server nicht)
  refreshAll().then((r) => {
    console.log(`[boot] initial refresh: ${r.topics} topics, ${r.politicians} politicians`);
  }).catch((e) => console.warn('[boot] initial refresh failed:', e.message));

  // Cron-Job
  cron.schedule(`*/${REFRESH_MINUTES} * * * *`, async () => {
    try {
      const r = await refreshAll();
      console.log(`[cron] refresh: ${r.topics} topics, ${r.politicians} politicians`);
    } catch (e: any) {
      console.warn('[cron] refresh failed:', e.message);
    }
  });

  app.listen(PORT, () => {
    console.log(`POLITclarity backend läuft auf http://localhost:${PORT}`);
    console.log(`Refresh-Intervall: alle ${REFRESH_MINUTES} Minuten`);
    console.log(`Endpoints: /api/v1/health, /api/v1/topics(/:id), /api/v1/politicians(/:id), /api/v1/media/analyze, /api/v1/media/status`);
    console.log(`LLM-Analyse: ${isAnthropicAvailable() ? 'aktiv (Anthropic)' : 'aus — heuristisch'}`);
  });
}
