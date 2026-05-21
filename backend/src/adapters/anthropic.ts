// Anthropic Messages API. Aktiv nur wenn ANTHROPIC_API_KEY gesetzt ist.

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5-20251001';

export function isAnthropicAvailable(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

interface CompleteOpts {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}

export async function complete({ system, user, maxTokens = 2400, temperature = 0.2 }: CompleteOpts): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not set');

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      temperature,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Anthropic ${res.status}: ${text.slice(0, 240)}`);
  }
  const data: any = await res.json();
  const block = data.content?.[0];
  if (!block || block.type !== 'text') throw new Error('Anthropic: kein Text-Block in der Antwort');
  return block.text as string;
}
