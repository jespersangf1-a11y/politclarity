import { fetchPolitician, AwPolitician } from '../adapters/abgeordnetenwatch';
import { complete, isAnthropicAvailable } from '../adapters/anthropic';

export interface PoliticianProfile {
  id: string;
  name: string;
  fullName: string;
  initials: string;
  tint: 'av-purple' | 'av-teal' | 'av-amber' | 'av-coral' | 'av-info';
  role: string;
  partyId?: string;
  partyLabel?: string;
  constituency?: string;
  shortDescription: string;
  longDescription: string;
  schwerpunkte: string[];
  bio: { born: string; background: string; inPoliticsSince: string; education?: string };
  contact?: { email?: string; web?: string };
  source: { name: string; url: string };
  generatedISO: string;
  provenance: { mode: 'llm' | 'basic'; note: string };
}

const TINTS: PoliticianProfile['tint'][] = ['av-purple', 'av-teal', 'av-amber', 'av-coral', 'av-info'];
function tintForName(name: string): PoliticianProfile['tint'] {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}

function initials(label: string): string {
  return label.split(/\s+/).map((p) => p[0]).filter(Boolean).join('').slice(0, 2).toUpperCase() || '??';
}

async function generateBio(aw: AwPolitician): Promise<{
  shortDescription: string;
  longDescription: string;
  schwerpunkte: string[];
  bio: PoliticianProfile['bio'];
}> {
  if (!isAnthropicAvailable()) {
    return {
      shortDescription: `${aw.label}${aw.party ? ` (${aw.party})` : ''}${aw.constituency ? ` — ${aw.constituency}` : ''}`,
      longDescription: `Profil aus abgeordnetenwatch.de. Eine erweiterte Bio-Generierung ist verfügbar, wenn das Backend mit einem Anthropic-API-Key konfiguriert ist.`,
      schwerpunkte: [],
      bio: { born: '—', background: '—', inPoliticsSince: '—' },
    };
  }

  const system = `Du erstellst Kurzporträts von Bundestagsabgeordneten für POLITclarity.
Ausschließlich JSON, keine Erklärungen. Nur Fakten, die du öffentlich kennst.
Bei Unsicherheit "—" eintragen, nicht spekulieren.

Schema:
{
  "shortDescription": "1 Satz",
  "longDescription": "3-4 Sätze Werdegang und politische Verortung",
  "schwerpunkte": ["string", ...],
  "bio": {
    "born": "JJJJ oder TT.MM.JJJJ",
    "background": "beruflicher Werdegang vor Mandat",
    "inPoliticsSince": "Jahr",
    "education": "optional"
  }
}`;

  const user = `Abgeordnete:r:
Name: ${aw.label}
Partei: ${aw.party || 'unbekannt'}
Wahlkreis: ${aw.constituency || 'unbekannt'}
Quelle: abgeordnetenwatch.de — ${aw.url}

Erzeuge das JSON-Profil.`;

  try {
    const raw = await complete({ system, user, maxTokens: 1200, temperature: 0.2 });
    const parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim());
    return {
      shortDescription: parsed.shortDescription || aw.label,
      longDescription: parsed.longDescription || '',
      schwerpunkte: Array.isArray(parsed.schwerpunkte) ? parsed.schwerpunkte : [],
      bio: parsed.bio || { born: '—', background: '—', inPoliticsSince: '—' },
    };
  } catch (e: any) {
    console.warn('[politician] LLM bio failed:', e.message);
    return {
      shortDescription: `${aw.label}${aw.party ? ` (${aw.party})` : ''}`,
      longDescription: 'Profilgenerierung schlug fehl. Basis-Daten aus abgeordnetenwatch.de.',
      schwerpunkte: [],
      bio: { born: '—', background: '—', inPoliticsSince: '—' },
    };
  }
}

export async function buildPoliticianProfile(idStr: string): Promise<PoliticianProfile | null> {
  const numId = parseInt(idStr.replace(/^aw-/, ''), 10);
  if (isNaN(numId)) return null;
  const aw = await fetchPolitician(numId);
  if (!aw) return null;

  const bioData = await generateBio(aw);
  return {
    id: `aw-${aw.id}`,
    name: aw.label.split(' ').slice(-1)[0] || aw.label,
    fullName: aw.label,
    initials: initials(aw.label),
    tint: tintForName(aw.label),
    role: `MdB${aw.party ? ` · ${aw.party}` : ''}`,
    partyLabel: aw.party || undefined,
    constituency: aw.constituency || undefined,
    ...bioData,
    contact: { web: aw.url },
    source: { name: 'abgeordnetenwatch.de', url: aw.url },
    generatedISO: new Date().toISOString(),
    provenance: {
      mode: isAnthropicAvailable() ? 'llm' : 'basic',
      note: isAnthropicAvailable()
        ? 'Bio dynamisch erzeugt aus abgeordnetenwatch.de + Anthropic. Bei Unsicherheit "—".'
        : 'Nur Basis-Daten aus abgeordnetenwatch.de. Für LLM-Bio ANTHROPIC_API_KEY setzen.',
    },
  };
}
