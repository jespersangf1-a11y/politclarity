import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { cache } from './store/cache';
import { refreshAll } from './jobs/refreshAll';
import { analyzeMedia } from './services/mediaAnalysis';
import { isAnthropicAvailable } from './adapters/anthropic';

const PORT = Number(process.env.PORT || 3030);
const REFRESH_MINUTES = Number(process.env.REFRESH_MINUTES || 15);

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/api/v1/health', (_req, res) => {
  const lr = cache.get<{ at: string; errors: string[] }>('lastRefresh');
  res.json({
    ok: true,
    serverTime: new Date().toISOString(),
    lastRefresh: lr?.data || null,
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

app.get('/api/v1/politicians/:id', (req, res) => {
  const entry = cache.get<Record<string, any>>('politicians');
  const p = entry?.data?.[req.params.id];
  if (!p) return res.status(404).json({ error: 'Profil nicht gefunden', id: req.params.id });
  res.json({ data: p, updatedAt: entry?.updatedAt });
});

// Manueller Refresh-Trigger
app.post('/api/v1/refresh', async (_req, res) => {
  try {
    const r = await refreshAll();
    res.json({ ok: true, ...r });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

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

app.post('/api/v1/media/analyze', async (req, res) => {
  try {
    const { url, text, format, depth, focuses, userPrompt } = req.body || {};
    if (!url && !text) {
      return res.status(400).json({ error: 'url oder text muss angegeben werden' });
    }
    if (!format) {
      return res.status(400).json({ error: 'format muss angegeben werden' });
    }
    const analysis = await analyzeMedia({
      url, text, format, depth: depth || 'standard',
      focuses: Array.isArray(focuses) ? focuses : [],
      userPrompt,
    });
    res.json({ data: analysis });
  } catch (e: any) {
    console.error('[analyze] error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/v1/media/status', (_req, res) => {
  res.json({
    llmAvailable: isAnthropicAvailable(),
    mode: isAnthropicAvailable() ? 'llm' : 'heuristic',
  });
});

app.listen(PORT, () => {
  console.log(`POLITclarity backend läuft auf http://localhost:${PORT}`);
  console.log(`Refresh-Intervall: alle ${REFRESH_MINUTES} Minuten`);
  console.log(`Endpoints: /api/v1/health, /api/v1/topics(/:id), /api/v1/politicians(/:id), /api/v1/media/analyze, /api/v1/media/status`);
  console.log(`LLM-Analyse: ${isAnthropicAvailable() ? 'aktiv (Anthropic)' : 'aus — heuristisch'}`);
});
