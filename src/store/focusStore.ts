import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@politclarity:focus';

export type ThemenBereich =
  | 'soziales' | 'klima' | 'wirtschaft' | 'innen' | 'aussen'
  | 'justiz' | 'bildung' | 'digital' | 'verkehr' | 'gesundheit';

export type QuellenTyp =
  | 'parlament' | 'regierung' | 'gericht' | 'eu' | 'international' | 'ministerium';

export interface FocusState {
  themen: ThemenBereich[];
  quellen: QuellenTyp[];
  hydrated: boolean;
  toggleThema: (t: ThemenBereich) => void;
  toggleQuelle: (q: QuellenTyp) => void;
  reset: () => void;
  hydrate: () => Promise<void>;
}

async function persist(s: { themen: ThemenBereich[]; quellen: QuellenTyp[] }) {
  try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

export const useFocusStore = create<FocusState>((set, get) => ({
  themen: [],
  quellen: [],
  hydrated: false,
  toggleThema: (t) => {
    const cur = get().themen;
    const next = cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t];
    set({ themen: next });
    persist({ themen: next, quellen: get().quellen });
  },
  toggleQuelle: (q) => {
    const cur = get().quellen;
    const next = cur.includes(q) ? cur.filter((x) => x !== q) : [...cur, q];
    set({ quellen: next });
    persist({ themen: get().themen, quellen: next });
  },
  reset: () => {
    set({ themen: [], quellen: [] });
    persist({ themen: [], quellen: [] });
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        set({ themen: p.themen || [], quellen: p.quellen || [], hydrated: true });
        return;
      }
    } catch {}
    set({ hydrated: true });
  },
}));

// Heuristik: matched ein Topic einen Themen-Bereich?
export function topicMatchesThema(title: string, source: string, t: ThemenBereich): boolean {
  const text = `${title} ${source}`.toLowerCase();
  const tests: Record<ThemenBereich, RegExp> = {
    soziales: /\b(bürgergeld|sozial|rente|pflege|familie|grundsicherung|wohngeld|kindergrund|armut|arbeitslos|bmas|tarif|mindestlohn|gewerkschaft|sgb|alg|hartz)\b/,
    klima: /\b(klima|umwelt|energie|erneuerbar|co2|kohle|atom|wasserstoff|emissionen|heizung|geg|bundesumwelt|bmuv|naturschutz|biodivers|nachhaltigkeit)\b/,
    wirtschaft: /\b(wirtschaft|industrie|handel|export|gewerbe|mittelstand|kmu|haushalt|steuer|finanz|bundesfinanz|bmf|bmwk|inflation|zoll|subvention|förder|industrie|standort|investition)\b/,
    innen: /\b(migration|asyl|polizei|sicherheit|verfassungsschutz|terror|cyber|extrem|bmi|inneres|bürgerrecht|datenschutz)\b/,
    aussen: /\b(außenpolitik|auswärtig|nato|un-|usa|china|russland|ukraine|israel|naher osten|sanktion|botschaft|diplomat|gipfel|brüssel)\b/,
    justiz: /\b(justiz|verfassung|gericht|urteil|gesetz|recht|strafverfahren|bgh|bverfg|bverwg|generalbundesanwalt|rechtsstaat)\b/,
    bildung: /\b(bildung|schule|hochschule|universität|forschung|wissenschaft|bmbf|ausbildung|studium|lehrer|kita)\b/,
    digital: /\b(digital|ki|künstliche intelligenz|netz|breitband|datenschutz|cybersicherheit|chip|tech|software|plattform|dsa|dma)\b/,
    verkehr: /\b(verkehr|bahn|auto|lkw|mobilität|bmdv|infrastruktur|brücke|autobahn|deutschlandticket|nahverkehr|öpnv|flug|luftverkehr|schifffahrt)\b/,
    gesundheit: /\b(gesundheit|krankenkasse|bmg|pflege|covid|arznei|medikament|krankenhaus|pflegekraft|hospital|impf|epidemiologie)\b/,
  };
  return tests[t].test(text);
}

export function topicMatchesQuelle(juris: string, q: QuellenTyp): boolean {
  const j = juris.toLowerCase();
  const tests: Record<QuellenTyp, (s: string) => boolean> = {
    parlament: (s) => s.includes('bundestag') || s.includes('bundesrat') || s.includes('eu-parlament') || s.includes('parlament'),
    regierung: (s) => s.includes('bundesregierung') || s.includes('élysée') || s.includes('white house') || s.includes('kanzleramt') || s.includes('schweizer bundesrat'),
    gericht: (s) => s.includes('bverfg') || s.includes('verfassungsgericht') || s.includes('eugh'),
    eu: (s) => s.includes('eu-') || s.includes('europ') || s.includes('brüssel') || s.includes('ezb'),
    international: (s) => s.includes('nato') || s.includes('un') || s.includes('oecd') || s.includes('uk gov') || s.includes('white house') || s.includes('élysée'),
    ministerium: (s) => /\b(bma|bmi|bmwk|bmf|bmuv|bmg|bmbf|bmdv|bmwsb|auswärtig|ministerium)\b/.test(s),
  };
  return tests[q](j);
}
