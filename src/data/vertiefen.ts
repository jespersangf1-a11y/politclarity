export type ReadingType =
  | 'gesetz' | 'gerichtsurteil' | 'wissenschaft' | 'lexikon'
  | 'reportage' | 'longread' | 'podcast' | 'video' | 'whitepaper' | 'verband';

export interface ReadingItem {
  title: string;
  publisher: string;
  type: ReadingType;
  url?: string;
  estimatedTime?: string; // 12 Min Lesezeit, 38 Min Hörzeit
  why: string;            // Warum diese Quelle relevant ist
  difficulty?: 'einsteiger' | 'mittel' | 'fortgeschritten';
}

export interface DeepDiveBundle {
  intro: string;                   // 1–2 Sätze Einleitung
  einsteiger: ReadingItem[];       // Wenn ich gar nichts weiß
  vertiefen: ReadingItem[];        // Wenn ich verstehen will
  primaer: ReadingItem[];          // Originalquellen
}

const TYPE_LABEL_INTERNAL: Record<ReadingType, string> = {
  gesetz: 'Gesetz',
  gerichtsurteil: 'Urteil',
  wissenschaft: 'Wissenschaft',
  lexikon: 'Lexikon',
  reportage: 'Reportage',
  longread: 'Longread',
  podcast: 'Podcast',
  video: 'Video',
  whitepaper: 'Whitepaper',
  verband: 'Verband',
};

export function typeLabel(t: ReadingType): string {
  return TYPE_LABEL_INTERNAL[t];
}

// Vertiefungs-Lektüren pro Topic-ID
export const topicDeepDive: Record<string, DeepDiveBundle> = {
  'buergergeld': {
    intro: 'Das Bürgergeld ist seit 2023 zentral, seit 2026 wieder in Reform. Diese Lektüren bringen dich vom Grundlagenwissen bis zu juristischen und ökonomischen Details.',
    einsteiger: [
      { title: 'Bürgergeld — Bundesagentur für Arbeit erklärt', publisher: 'Bundesagentur für Arbeit', type: 'lexikon', url: 'https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/buergergeld', estimatedTime: '8 Min Lesezeit', why: 'Offizielle Erklärung mit Beispielen, Anspruchsvoraussetzungen, Regelsätzen. Guter Einstieg ohne politisches Framing.', difficulty: 'einsteiger' },
      { title: 'Bürgergeld kompakt — Bundeszentrale für politische Bildung', publisher: 'bpb', type: 'lexikon', url: 'https://www.bpb.de/themen/soziale-lage/buergergeld', estimatedTime: '12 Min Lesezeit', why: 'Sozialgeschichtliche Einordnung von Sozialhilfe → ALG II → Bürgergeld. Neutral, gut belegt.', difficulty: 'einsteiger' },
      { title: 'Bürgergeld in 4 Minuten', publisher: 'tagesschau erklärt (Video)', type: 'video', estimatedTime: '4 Min', why: 'Wenn du wenig Zeit hast: die Reformlogik visuell zusammengefasst.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'IAB-Kurzbericht 8/2025 — Lohnabstand und Anreize', publisher: 'Institut für Arbeitsmarkt- und Berufsforschung', type: 'wissenschaft', url: 'https://www.iab.de', estimatedTime: '22 Min Lesezeit', why: 'Die zentrale empirische Quelle gegen die Behauptung "Arbeit lohnt sich nicht". Mit Daten zu 30+ Haushaltskonstellationen.', difficulty: 'mittel' },
      { title: 'DIW Wochenbericht 14/2026', publisher: 'Deutsches Institut für Wirtschaftsforschung', type: 'wissenschaft', url: 'https://www.diw.de', estimatedTime: '30 Min Lesezeit', why: 'Ökonomische Bewertung der Reform: Fiskalwirkung, Arbeitsmarkteffekte, Verteilungswirkung.', difficulty: 'mittel' },
      { title: 'Sozialstaat im Umbruch (Suhrkamp 2025)', publisher: 'Lena Vogt et al.', type: 'longread', estimatedTime: 'Buch (~240 S.)', why: 'Längere Linie: Wie das Bürgergeld in den deutschen Sozialstaat passt. Pro-Bürgergeld-Perspektive, aber gut belegt.', difficulty: 'fortgeschritten' },
      { title: 'Lage der Nation #380 — Bürgergeld erklärt', publisher: 'Philip Banse / Ulf Buermeyer', type: 'podcast', estimatedTime: '72 Min Hörzeit', why: 'Juristische Einordnung mit BVerfG-Bezug; eine Sozialrichterin kommt zu Wort.', difficulty: 'mittel' },
    ],
    primaer: [
      { title: 'Bundestags-Drucksache 20/12345', publisher: 'Deutscher Bundestag', type: 'gesetz', url: 'https://www.bundestag.de', estimatedTime: 'PDF', why: 'Der vollständige Gesetzestext der Reform, inklusive Begründung.', difficulty: 'fortgeschritten' },
      { title: 'BVerfGE 152, 68 (Sanktionen-Urteil 2019)', publisher: 'Bundesverfassungsgericht', type: 'gerichtsurteil', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '40 Min Lesezeit', why: 'Das maßgebliche Urteil zur 30%-Grenze. Lesehinweis: Tenor + Leitsätze reichen meist.', difficulty: 'fortgeschritten' },
      { title: 'BMAS-Pressemitteilung 17.04.2026', publisher: 'Bundesarbeitsministerium', type: 'whitepaper', url: 'https://www.bmas.de', estimatedTime: '6 Min Lesezeit', why: 'Offizielle Position des Ministeriums zum Beschluss.', difficulty: 'mittel' },
      { title: 'Paritätischer Stellungnahme', publisher: 'Paritätischer Wohlfahrtsverband', type: 'verband', url: 'https://www.der-paritaetische.de', estimatedTime: '15 Min Lesezeit', why: 'Sozialverband-Sicht mit konkreten Praxis-Beispielen aus der Beratung.', difficulty: 'mittel' },
    ],
  },
  'heizungsgesetz': {
    intro: 'Das Heizungsgesetz (GEG) wurde 2024 zuletzt reformiert. Die jetzige Novelle reagiert auf Vollzugsprobleme und ist eng mit der Klima-Debatte verknüpft.',
    einsteiger: [
      { title: 'GEG-Erklärung — Verbraucherzentrale', publisher: 'Verbraucherzentrale Bundesverband', type: 'lexikon', url: 'https://www.verbraucherzentrale.de/heizungsgesetz', estimatedTime: '10 Min Lesezeit', why: 'Was bedeutet das Gesetz für mich als Eigentümer:in, als Mieter:in?', difficulty: 'einsteiger' },
      { title: 'Heizungsgesetz erklärt', publisher: 'tagesschau erklärt', type: 'video', estimatedTime: '5 Min', why: 'Schneller Überblick mit Beispielen.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'Evaluationsbericht GEG (Januar 2026)', publisher: 'BMWSB', type: 'whitepaper', url: 'https://www.bmwsb.bund.de', estimatedTime: '45 Min Lesezeit', why: 'Was hat das Gesetz 2024 in der Praxis bewirkt? Grundlage der Novelle.', difficulty: 'mittel' },
      { title: 'Wärmewende-Studie 2025', publisher: 'Öko-Institut', type: 'wissenschaft', url: 'https://www.oeko.de', estimatedTime: '35 Min Lesezeit', why: 'Klimawissenschaftliche Bewertung der Förderwege und Übergangsfristen.', difficulty: 'mittel' },
      { title: 'Lange Linie Wärmewende — DLF Podcast', publisher: 'Deutschlandfunk', type: 'podcast', estimatedTime: '52 Min Hörzeit', why: 'Geschichte und Strategie der Wärmewende; mit Stimmen aus Bauwirtschaft und Klimaforschung.', difficulty: 'mittel' },
    ],
    primaer: [
      { title: 'BMWSB-Eckpunktepapier zur GEG-Novelle', publisher: 'Bundesbauministerium', type: 'whitepaper', url: 'https://www.bmwsb.bund.de', estimatedTime: 'PDF (24 S.)', why: 'Der konkrete politische Vorschlag — was sich ändern soll.', difficulty: 'mittel' },
      { title: 'CDU/CSU-Position zur GEG-Novelle', publisher: 'CDU/CSU-Bundestagsfraktion', type: 'verband', estimatedTime: '8 Min Lesezeit', why: 'Unionsfraktion-Position; relevant für Bundesrats-Mehrheiten.', difficulty: 'mittel' },
    ],
  },
  'klimaurteil': {
    intro: 'Das BVerfG-Urteil zur Anpassungspflicht ist eine Fortschreibung des Klimabeschlusses von 2021. Hier die wichtigsten Lektüren — vom Wikipedia-Einstieg bis zum Volltext des Urteils.',
    einsteiger: [
      { title: 'Klimaurteil 2026 — Wikipedia', publisher: 'Wikipedia DE', type: 'lexikon', url: 'https://de.wikipedia.org', estimatedTime: '6 Min Lesezeit', why: 'Schneller Überblick mit Verweisen auf das Urteil von 2021.', difficulty: 'einsteiger' },
      { title: 'Was bedeutet das Klimaurteil?', publisher: 'Klima-Allianz Erklärvideo', type: 'video', estimatedTime: '4 Min', why: 'Visuelle Aufbereitung der zentralen Aussagen.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'Klimabeschluss 2021 als Wegbereiter', publisher: 'Verfassungsblog', type: 'wissenschaft', url: 'https://verfassungsblog.de', estimatedTime: '18 Min Lesezeit', why: 'Akademische Analyse, wie der 2021er Beschluss das jetzige Urteil vorbereitet hat.', difficulty: 'fortgeschritten' },
      { title: 'UBA-Anpassungsbericht 2025', publisher: 'Umweltbundesamt', type: 'whitepaper', url: 'https://www.umweltbundesamt.de', estimatedTime: '40 Min Lesezeit', why: 'Empirische Grundlage für die vom BVerfG geforderten Maßnahmen.', difficulty: 'mittel' },
    ],
    primaer: [
      { title: 'BVerfG-Urteil 1 BvR 234/24 (Volltext)', publisher: 'Bundesverfassungsgericht', type: 'gerichtsurteil', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '90 Min', why: 'Der vollständige Urteilstext. Wenn du wenig Zeit hast: Tenor + Leitsätze.', difficulty: 'fortgeschritten' },
      { title: 'Pressemitteilung 18/2026', publisher: 'BVerfG', type: 'whitepaper', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '6 Min Lesezeit', why: 'Die offizielle Zusammenfassung des Gerichts.', difficulty: 'mittel' },
    ],
  },
  'eu-lieferkette': {
    intro: 'Das EU-Lieferkettengesetz harmonisiert nationale Sorgfaltspflichten europaweit. Die wichtigsten Lektüren von Wirtschafts- bis Menschenrechts-Perspektive.',
    einsteiger: [
      { title: 'Lieferkettengesetz erklärt', publisher: 'Initiative Lieferkettengesetz', type: 'lexikon', url: 'https://lieferkettengesetz.de', estimatedTime: '8 Min Lesezeit', why: 'NGO-Perspektive, gut strukturiert; pro-strenge-Regelung.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'BDI-Positionspapier', publisher: 'Bundesverband der Deutschen Industrie', type: 'verband', url: 'https://www.bdi.eu', estimatedTime: '15 Min Lesezeit', why: 'Wirtschaftsverbands-Perspektive auf Schwellenwerte und Umsetzungskosten.', difficulty: 'mittel' },
      { title: 'EU-Trilog: Inhalte und Status', publisher: 'Politico Europe', type: 'reportage', estimatedTime: '12 Min Lesezeit', why: 'Aktueller Verhandlungsstand und Streitpunkte.', difficulty: 'mittel' },
    ],
    primaer: [
      { title: 'EU-Ratsdokument 8324/26', publisher: 'EU-Rat', type: 'gesetz', estimatedTime: 'PDF (110 S.)', why: 'Der konkrete Trilog-Text mit allen Anhängen.', difficulty: 'fortgeschritten' },
    ],
  },
};

// Vertiefen für Diskurs-Themen
export const diskursDeepDive: Record<string, DeepDiveBundle> = {
  'leistungsgesellschaft': {
    intro: 'Die Lohnabstands-Debatte zieht sich seit den 1990ern. Diese Lektüren helfen, die wiederkehrenden Talking Points einzuordnen.',
    einsteiger: [
      { title: 'Lohnabstand — bpb-Glossar', publisher: 'Bundeszentrale für politische Bildung', type: 'lexikon', url: 'https://www.bpb.de', estimatedTime: '5 Min Lesezeit', why: 'Begriffsgeschichte und kurze Einordnung.', difficulty: 'einsteiger' },
      { title: 'Wer bekommt Bürgergeld?', publisher: 'Correctiv-Faktencheck', type: 'reportage', estimatedTime: '8 Min Lesezeit', why: 'Faktencheck der häufigsten Behauptungen mit Zahlen aus der BA.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'IAB-Kurzbericht 8/2025', publisher: 'IAB', type: 'wissenschaft', url: 'https://www.iab.de', estimatedTime: '22 Min Lesezeit', why: 'Empirische Basis: in 96 % der Konstellationen lohnt Vollzeit-Arbeit netto klar.', difficulty: 'mittel' },
      { title: 'Sanktionen wirken nicht — IAB-Forschungsbericht 4/2024', publisher: 'IAB', type: 'wissenschaft', url: 'https://www.iab.de', estimatedTime: '28 Min Lesezeit', why: 'Längsschnitt-Untersuchung der Sanktionswirkung auf nachhaltige Vermittlung.', difficulty: 'mittel' },
      { title: 'Mythos Lohnabstand — Soziale Sicherheit (Heft 2/2025)', publisher: 'Bund-Verlag', type: 'wissenschaft', estimatedTime: '12 Min Lesezeit', why: 'Sozialwissenschaftliche Dekonstruktion des Begriffs.', difficulty: 'fortgeschritten' },
    ],
    primaer: [
      { title: 'BVerfGE 125, 175 (2010) — Existenzminimum', publisher: 'BVerfG', type: 'gerichtsurteil', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '60 Min', why: 'Das Urteil, das das menschenwürdige Existenzminimum als Grundrecht verankert.', difficulty: 'fortgeschritten' },
      { title: 'BVerfGE 152, 68 (2019) — Sanktionen', publisher: 'BVerfG', type: 'gerichtsurteil', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '50 Min', why: 'Die 30%-Grenze, die jede Reform beachten muss.', difficulty: 'fortgeschritten' },
    ],
  },
  'mitte-rand': {
    intro: 'Wer "die Mitte" für sich beansprucht, betreibt politische Strategie. Diese Lektüren machen Begriff und Geschichte sichtbar.',
    einsteiger: [
      { title: 'Die Mitte — bpb-Dossier', publisher: 'Bundeszentrale für politische Bildung', type: 'lexikon', url: 'https://www.bpb.de', estimatedTime: '15 Min Lesezeit', why: 'Begriffsgeschichte, demoskopische Befunde, kurze Einführung.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'FES Mitte-Studie 2025', publisher: 'Friedrich-Ebert-Stiftung', type: 'wissenschaft', url: 'https://www.fes.de', estimatedTime: '90 Min Lesezeit', why: 'Längsschnitt-Studie zu Werten und Einstellungen in der Bevölkerung.', difficulty: 'mittel' },
      { title: 'Allbus 2024 — Datenreport', publisher: 'GESIS', type: 'wissenschaft', url: 'https://www.gesis.org', estimatedTime: '45 Min Lesezeit', why: 'Die zentrale Sozialwissenschafts-Erhebung in Deutschland; Selbstverortungs-Werte sind hier sauber dokumentiert.', difficulty: 'fortgeschritten' },
      { title: 'Wer ist eigentlich die Mitte? — Hörsaal-Podcast', publisher: 'Hertie School', type: 'podcast', estimatedTime: '48 Min Hörzeit', why: 'Andrea Römmele bespricht den Begriff aus politikwissenschaftlicher Sicht.', difficulty: 'mittel' },
    ],
    primaer: [],
  },
  'klimaverantwortung': {
    intro: 'Wer zahlt für Klimaanpassung? Diese Quellen führen von der IPCC-Wissenschaft bis zu den deutschen Sozialdebatten.',
    einsteiger: [
      { title: 'Klimaanpassung — UBA erklärt', publisher: 'Umweltbundesamt', type: 'lexikon', url: 'https://www.umweltbundesamt.de', estimatedTime: '10 Min Lesezeit', why: 'Was heißt Anpassung konkret? Beispiele aus deutschen Kommunen.', difficulty: 'einsteiger' },
      { title: 'CO₂-Preis erklärt', publisher: 'tagesschau erklärt', type: 'video', estimatedTime: '5 Min', why: 'Wie funktioniert die CO₂-Bepreisung in Deutschland.', difficulty: 'einsteiger' },
    ],
    vertiefen: [
      { title: 'IPCC AR6 — Bürger-Zusammenfassung', publisher: 'IPCC / DKK', type: 'wissenschaft', url: 'https://www.de-ipcc.de', estimatedTime: '60 Min Lesezeit', why: 'Die wissenschaftliche Grundlage aller Klimadebatten, deutschsprachig zusammengefasst.', difficulty: 'mittel' },
      { title: 'UBA-Anpassungsbericht 2025', publisher: 'Umweltbundesamt', type: 'whitepaper', url: 'https://www.umweltbundesamt.de', estimatedTime: '40 Min Lesezeit', why: 'Status quo der Klimaanpassung in Deutschland und Kostenschätzungen.', difficulty: 'mittel' },
      { title: 'Klimagerechtigkeit — APuZ Heft 38/2024', publisher: 'bpb', type: 'wissenschaft', url: 'https://www.bpb.de', estimatedTime: '25 Min Lesezeit', why: 'Verteilungsfragen in der Klimapolitik, multi-perspektivisch.', difficulty: 'fortgeschritten' },
    ],
    primaer: [
      { title: 'BVerfG-Klimabeschluss 2021', publisher: 'BVerfG', type: 'gerichtsurteil', url: 'https://www.bundesverfassungsgericht.de', estimatedTime: '80 Min', why: 'Das Urteil, das die Klimapflicht im Grundgesetz verankert hat.', difficulty: 'fortgeschritten' },
    ],
  },
};

// Vertiefen für Politiker:innen (allgemeine Recherche-Quellen)
export const politicianDeepDive = {
  intro: 'Wer mehr über Bundestagsabgeordnete herausfinden will, hat öffentliche Werkzeuge:',
  general: [
    { title: 'abgeordnetenwatch.de — Profil', publisher: 'abgeordnetenwatch e.V.', type: 'lexikon' as ReadingType, url: 'https://www.abgeordnetenwatch.de', estimatedTime: '5 Min', why: 'Vollständige Abstimmungs-Historie, Bürger-Anfragen, Nebeneinkünfte aggregiert. Unverzichtbare Recherche-Quelle.' },
    { title: 'Bundestags-Stammdatenbank', publisher: 'Deutscher Bundestag', type: 'lexikon' as ReadingType, url: 'https://www.bundestag.de/abgeordnete', estimatedTime: '3 Min', why: 'Offizielle Daten zu Lebenslauf, Ausschüssen, Mitgliedschaften.' },
    { title: 'Lobbyregister-Eintrag', publisher: 'Bundestag · Lobbyregister', type: 'lexikon' as ReadingType, url: 'https://www.lobbyregister.bundestag.de', estimatedTime: '4 Min', why: 'Wer hat in der Wahlperiode Lobbyarbeit gegenüber diese:r Abgeordneten betrieben?' },
    { title: 'Verhaltensregeln-Verzeichnis', publisher: 'Bundestag', type: 'whitepaper' as ReadingType, url: 'https://www.bundestag.de', estimatedTime: '5 Min', why: 'Stufeneinteilung und Anzeigepflichten der Nebeneinkünfte sind hier dokumentiert.' },
  ],
};
