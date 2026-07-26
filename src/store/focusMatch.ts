import type { ThemenBereich, QuellenTyp } from './focusStore';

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

// Kombinierter Fokus-Matcher: UND über Dimensionen, ODER innerhalb einer Dimension.
// Leere Dimension = kein Filter aktiv (alles passt).
export function matchesFocus(
  title: string,
  juris: string,
  themen: ThemenBereich[],
  quellen: QuellenTyp[]
): boolean {
  const themenOk = themen.length === 0 || themen.some((t) => topicMatchesThema(title, juris, t));
  const quellenOk = quellen.length === 0 || quellen.some((q) => topicMatchesQuelle(juris, q));
  return themenOk && quellenOk;
}
