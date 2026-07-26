// Anthropic Messages API. Aktiv nur wenn ANTHROPIC_API_KEY gesetzt ist.
import { fetchWithTimeout, readTextCapped } from './safeFetch';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5-20251001';
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;
const REQUEST_TIMEOUT_MS = 60_000;

export function isAnthropicAvailable(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

interface CompleteOpts {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}

// Wartezeit vor dem nächsten Versuch: Retry-After (Sekunden) hat Vorrang,
// sonst exponentiell mit Jitter, in beiden Fällen bei 30s gedeckelt.
export function backoffDelayMs(attempt: number, retryAfter: string | null, baseMs = BASE_DELAY_MS): number {
  if (retryAfter != null && retryAfter.trim() !== '') {
    const secs = Number(retryAfter);
    if (Number.isFinite(secs) && secs >= 0) return Math.min(secs * 1000, 30_000);
  }
  const expo = baseMs * Math.pow(2, attempt);
  const jitter = Math.random() * baseMs;
  return Math.min(expo + jitter, 30_000);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function complete({ system, user, maxTokens = 2400, temperature = 0.2 }: CompleteOpts): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not set');

  const body = JSON.stringify({
    model: MODEL,
    max_tokens: maxTokens,
    temperature,
    system,
    messages: [{ role: 'user', content: user }],
  });

  let lastErr = '';
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body,
    }, REQUEST_TIMEOUT_MS);

    if (res.ok) {
      const data: any = JSON.parse(await readTextCapped(res));
      const block = data.content?.[0];
      if (!block || block.type !== 'text') throw new Error('Anthropic: kein Text-Block in der Antwort');
      return block.text as string;
    }

    const text = await res.text().catch(() => '');
    lastErr = `Anthropic ${res.status}: ${text.slice(0, 240)}`;
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt === MAX_RETRIES) {
      throw new Error(lastErr);
    }
    await sleep(backoffDelayMs(attempt, res.headers.get('retry-after')));
  }
  throw new Error(lastErr || 'Anthropic: unbekannter Fehler');
}
