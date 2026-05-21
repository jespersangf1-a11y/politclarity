import type { AvatarTint, Stance, Statement, Quelle } from './types';

export interface PoliticianPositionOnTopic {
  topicId: string;
  topicTitle: string;
  stance: Stance;
  position: string;
  evolution?: string; // wie sich die Position verändert hat
}

export interface PoliticianVote {
  date: string;
  topicId?: string;
  topicLabel: string;
  outcome: 'ja' | 'nein' | 'enthaltung' | 'nicht-da';
  context?: string;
}

export interface PoliticianBio {
  born: string;
  birthplace?: string;
  background: string; // beruflicher Werdegang
  inPoliticsSince: string;
  education?: string;
  family?: string;
}

export interface NebenEinkunft {
  source: string;
  amountRange: string;
  type: 'rede' | 'beratung' | 'aufsichtsrat' | 'autoren' | 'sonstige';
  declared: string; // datum
}

export interface CampaignDonation {
  donor: string;
  amount: string;
  date: string;
  type: 'parteinah' | 'unternehmen' | 'verband' | 'privat';
}

export interface PoliticianAffiliation {
  type: 'partei' | 'fraktion' | 'ausschuss' | 'verband' | 'verein';
  label: string;
  role?: string;
  since?: string;
}

export interface Politician {
  id: string;
  name: string;
  fullName: string;
  initials: string;
  tint: AvatarTint;
  role: string;
  partyId?: string;
  partyLabel?: string;
  constituency?: string;
  constituencyVote?: string; // z.B. "47,2 % Direktmandat"
  listPlace?: string;
  bio: PoliticianBio;
  shortDescription: string;
  longDescription: string;
  schwerpunkte: string[];
  affiliations: PoliticianAffiliation[];
  positions: PoliticianPositionOnTopic[];
  recentStatements: Statement[];
  recentVotes: PoliticianVote[];
  attendance?: { plenary: string; ausschuss: string };
  nebenEinkuenfte?: NebenEinkunft[];
  donations?: CampaignDonation[];
  contact?: { email?: string; office?: string; web?: string };
  controversies?: { date: string; summary: string; status: 'offen' | 'beigelegt' | 'gerichtlich' }[];
  quellen: Quelle[];
}

export const politicians: Record<string, Politician> = {
  'lena-vogt': {
    id: 'lena-vogt',
    name: 'Lena Vogt',
    fullName: 'Dr. Lena Vogt',
    initials: 'LV',
    tint: 'av-coral',
    role: 'MdB · SPD · Sprecherin Soziales',
    partyId: 'spd',
    partyLabel: 'SPD',
    constituency: 'Wahlkreis 047 — Hannover-Stadt II',
    constituencyVote: '38,1 % Direktmandat',
    listPlace: 'Niedersachsen, Listenplatz 7',
    shortDescription: 'Sozialpolitische Sprecherin der SPD-Fraktion, Berichterstatterin für die Bürgergeld-Reform.',
    longDescription:
      'Lena Vogt sitzt seit 2021 für den Wahlkreis Hannover-Stadt II im Bundestag. Promovierte Sozialwissenschaftlerin, vor dem Mandat Geschäftsführerin eines Wohlfahrtsträgers in Hannover. Innerhalb der SPD-Fraktion gehört sie zum sozialpolitisch linken Flügel und ist Berichterstatterin für die Bürgergeld-Reform.',
    bio: {
      born: '14.03.1979',
      birthplace: 'Göttingen',
      background:
        'Promotion in Sozialwissenschaft an der Universität Göttingen (2010), 2011–2017 wissenschaftliche Mitarbeiterin am DIW Berlin, 2017–2021 Geschäftsführerin des Paritätischen Wohlfahrtsverbands Niedersachsen.',
      inPoliticsSince: '2003 (SPD-Mitglied), seit 2021 MdB',
      education: 'Diplom Sozialwissenschaften (Göttingen), Promotion Soziologie',
      family: 'verheiratet, zwei Kinder',
    },
    schwerpunkte: ['Bürgergeld & Grundsicherung', 'Pflege', 'Kinderarmut', 'Mietrecht'],
    affiliations: [
      { type: 'partei', label: 'SPD', role: 'Mitglied seit 2003', since: '2003' },
      { type: 'fraktion', label: 'SPD-Bundestagsfraktion', role: 'Sprecherin Arbeit & Soziales', since: '2024' },
      { type: 'ausschuss', label: 'Ausschuss Arbeit und Soziales', role: 'ordentliches Mitglied' },
      { type: 'ausschuss', label: 'Petitionsausschuss', role: 'stellv. Mitglied' },
      { type: 'verband', label: 'Paritätischer Wohlfahrtsverband', role: 'Ehrenmitglied' },
    ],
    positions: [
      {
        topicId: 'buergergeld',
        topicTitle: 'Bürgergeld-Reform',
        stance: 'pro',
        position: 'Trägt die Reform mit, lehnt aber weitergehende Sanktionsverschärfungen der Union ab. Verteidigt den Kern als Vermittlungsinstrument.',
        evolution: 'Anfangs zurückhaltend gegenüber Verschärfungen, im Verlauf der Verhandlungen pragmatischer.',
      },
      {
        topicId: 'heizungsgesetz',
        topicTitle: 'Heizungsgesetz-Novelle',
        stance: 'mixed',
        position: 'Unterstützt sozial flankierte Übergangsfristen, kritisiert das Gesamtkonzept als zu unverbindlich für Mieterinnen und Mieter.',
      },
      {
        topicId: 'rede-migration',
        topicTitle: 'Migrationsdebatte',
        stance: 'contra',
        position: 'Wendet sich gegen die Lesart einer "kippenden" Lage, betont funktionierende kommunale Strukturen.',
      },
    ],
    recentStatements: [
      { meta: 'Bürgergeld · 17. April 2026', quote: 'Wir wahren den Kern. Sanktionen sind Mittel zum Zweck, nicht Selbstzweck.' },
      { meta: 'Pressemitteilung · 14. April 2026', quote: 'Die Behauptung, das Gesetz spare 4 Milliarden, ist nicht durch den Finanzplan gedeckt.' },
      { meta: 'Plenum · 11. März 2026', quote: 'Wer Aktivierung will, muss in Coaching investieren — nicht in Drohungen.' },
    ],
    recentVotes: [
      { date: '17. April 2026', topicId: 'buergergeld', topicLabel: 'Bürgergeld-Reform · 3. Lesung', outcome: 'ja', context: 'Beschluss 372:285:12' },
      { date: '24. Februar 2026', topicLabel: 'Bundeshaushalt 2026 · Einzelplan BMAS', outcome: 'ja' },
      { date: '12. Februar 2026', topicLabel: 'Mindestlohnkommission · Antrag der Union', outcome: 'nein' },
      { date: '23. Januar 2026', topicLabel: 'Wohngeld-Reform Beschleunigung', outcome: 'ja' },
      { date: '14. November 2025', topicLabel: 'Kindergrundsicherung · Eckpunkte', outcome: 'enthaltung', context: 'protokollierte Begründung' },
    ],
    attendance: { plenary: '94 % (158 von 168)', ausschuss: '88 % (52 von 59)' },
    nebenEinkuenfte: [
      { source: 'Vortragshonorar Volkshochschule Hannover', amountRange: 'Stufe 1 (1–3.500 €)', type: 'rede', declared: '03.02.2026' },
      { source: 'Buchautorin · Sozialstaat im Umbruch (Suhrkamp)', amountRange: 'Stufe 2 (3.501–7.000 €)', type: 'autoren', declared: '11.10.2025' },
    ],
    donations: [],
    contact: { email: 'lena.vogt@bundestag.de', office: 'Hannover · Lange Laube 14', web: 'https://www.lena-vogt.de' },
    controversies: [],
    quellen: [
      { tier: 'Tier 1', title: 'Bundestags-Stammdatensatz: Vogt, Lena', url: 'https://www.bundestag.de' },
      { tier: 'Tier 1', title: 'Plenarprotokoll 20/159 — Rede Vogt', date: '17.04.2026' },
      { tier: 'Tier 1', title: 'Verhaltensregeln-Verzeichnis (Nebeneinkünfte)', date: '04/2026' },
      { tier: 'Tier 2', title: 'SPD-Fraktion: Vogt-Berichterstattung', date: '14.04.2026' },
    ],
  },
  'martin-keller': {
    id: 'martin-keller',
    name: 'Martin Keller',
    fullName: 'Martin Keller',
    initials: 'MK',
    tint: 'av-info',
    role: 'MdB · CDU · Stellv. Fraktionsvorsitzender',
    partyId: 'cdu',
    partyLabel: 'CDU/CSU',
    constituency: 'Wahlkreis 215 — Heilbronn',
    constituencyVote: '41,3 % Direktmandat',
    shortDescription: 'Stellvertretender Fraktionsvorsitzender der CDU/CSU für Wirtschaft und Soziales, Hardliner in der Bürgergeld-Debatte.',
    longDescription:
      'Martin Keller war vor seinem Mandat 14 Jahre Geschäftsführer eines mittelständischen Werkzeugmaschinenbauers in Baden-Württemberg. Seit 2017 im Bundestag, profilierte er sich vor allem in wirtschafts- und sozialpolitischen Debatten. Gilt als unionsinterner Wortführer für striktere Sozialgesetze.',
    bio: {
      born: '02.09.1966',
      birthplace: 'Heilbronn',
      background:
        'Maschinenbau-Studium TU Karlsruhe, 1992–2003 Entwicklungsingenieur bei Bosch, 2003–2017 Geschäftsführer Keller Werkzeugbau GmbH (Familienbetrieb).',
      inPoliticsSince: '1991 (CDU-Mitglied), seit 2017 MdB',
      education: 'Diplom-Ingenieur Maschinenbau (KIT)',
      family: 'verheiratet, drei Kinder',
    },
    schwerpunkte: ['Wirtschaft & Mittelstand', 'Sozialgesetzgebung', 'Energiepolitik', 'Innere Sicherheit'],
    affiliations: [
      { type: 'partei', label: 'CDU', role: 'Mitglied seit 1991', since: '1991' },
      { type: 'fraktion', label: 'CDU/CSU-Bundestagsfraktion', role: 'Stellv. Fraktionsvorsitzender (Wirtschaft & Soziales)', since: '2024' },
      { type: 'ausschuss', label: 'Ausschuss Arbeit und Soziales', role: 'ordentliches Mitglied' },
      { type: 'ausschuss', label: 'Wirtschaftsausschuss', role: 'stellv. Mitglied' },
      { type: 'verband', label: 'Wirtschaftsrat der CDU', role: 'Beirat', since: '2018' },
    ],
    positions: [
      {
        topicId: 'buergergeld',
        topicTitle: 'Bürgergeld-Reform',
        stance: 'contra',
        position: 'Hält die Reform für unzureichend, fordert deutlich härtere Sanktionen und niedrigere Regelsätze. Hat die Anrufung des Vermittlungsausschusses öffentlich angekündigt.',
        evolution: 'Position ist seit 2024 konstant verschärft worden.',
      },
      {
        topicId: 'rede-migration',
        topicTitle: 'Migrationsdebatte',
        stance: 'pro',
        position: 'Trägt die unionsinterne Linie: Schutz für Schutzbedürftige, konsequente Rückführung Abgelehnter.',
      },
      {
        topicId: 'heizungsgesetz',
        topicTitle: 'Heizungsgesetz-Novelle',
        stance: 'pro',
        position: 'Begrüßt die geplanten Lockerungen und längere Übergangsfristen; fordert Aussetzung weiterer Verschärfungen.',
      },
    ],
    recentStatements: [
      { meta: 'Plenum · 17. April 2026', quote: 'Diese Reform ist ein Kompromiss auf dem kleinsten gemeinsamen Nenner.' },
      { meta: 'Wirtschaftsforum Heilbronn · 22. März 2026', quote: 'Lohnabstand ist kein Kampfbegriff, sondern eine Voraussetzung für Akzeptanz.' },
      { meta: 'Pressestatement · 8. März 2026', quote: 'Wer arbeiten kann und nicht will, muss härtere Konsequenzen spüren.' },
    ],
    recentVotes: [
      { date: '17. April 2026', topicId: 'buergergeld', topicLabel: 'Bürgergeld-Reform · 3. Lesung', outcome: 'nein' },
      { date: '14. April 2026', topicLabel: 'Sanktionsverschärfung · Antrag der Union', outcome: 'ja' },
      { date: '24. Februar 2026', topicLabel: 'Bundeshaushalt 2026 · Einzelplan BMAS', outcome: 'nein' },
      { date: '23. Januar 2026', topicLabel: 'Wohngeld-Reform Beschleunigung', outcome: 'enthaltung' },
      { date: '14. November 2025', topicLabel: 'Kindergrundsicherung · Eckpunkte', outcome: 'nein' },
    ],
    attendance: { plenary: '91 % (153 von 168)', ausschuss: '83 % (49 von 59)' },
    nebenEinkuenfte: [
      { source: 'Aufsichtsratsmandat Keller Werkzeugbau GmbH', amountRange: 'Stufe 7 (75.001–150.000 €)', type: 'aufsichtsrat', declared: '01.03.2026' },
      { source: 'Vortrag Wirtschaftsrat NRW', amountRange: 'Stufe 1 (1–3.500 €)', type: 'rede', declared: '14.10.2025' },
    ],
    donations: [
      { donor: 'Verband Deutscher Maschinenbau (VDMA)', amount: '5.000 €', date: '2025', type: 'verband' },
    ],
    contact: { email: 'martin.keller@bundestag.de', office: 'Heilbronn · Sülmerstraße 21' },
    controversies: [
      { date: 'Mai 2024', summary: 'Diskussion um Vereinbarkeit Aufsichtsratsmandat mit Wirtschaftsausschuss-Sitz; Bundestagspräsidium sah keinen Konflikt.', status: 'beigelegt' },
    ],
    quellen: [
      { tier: 'Tier 1', title: 'Bundestags-Stammdatensatz: Keller, Martin', url: 'https://www.bundestag.de' },
      { tier: 'Tier 1', title: 'Plenarprotokoll 20/159 — Rede Keller', date: '17.04.2026' },
      { tier: 'Tier 1', title: 'Verhaltensregeln-Verzeichnis (Nebeneinkünfte)', date: '04/2026' },
      { tier: 'Tier 2', title: 'CDU/CSU-Fraktion: Pressemitteilungen Keller', date: '04/2026' },
      { tier: 'Tier 2', title: 'Lobbyregister-Eintrag VDMA-Spende', date: '03/2025' },
    ],
  },
  'sahra-amara': {
    id: 'sahra-amara',
    name: 'Sahra Amara',
    fullName: 'Sahra Amara',
    initials: 'SA',
    tint: 'av-teal',
    role: 'MdB · Grüne · Klimasprecherin',
    partyId: 'gruene',
    partyLabel: 'Grüne',
    constituency: 'Wahlkreis 075 — Berlin-Friedrichshain-Kreuzberg',
    constituencyVote: '32,4 % Direktmandat',
    listPlace: 'Berlin, Listenplatz 3',
    shortDescription: 'Klima- und energiepolitische Sprecherin der Grünen, Berichterstatterin Heizungsgesetz.',
    longDescription:
      'Sahra Amara wurde 2021 erstmals in den Bundestag gewählt. Vor dem Mandat war sie Referentin für Klimapolitik bei einer Umwelt-NGO. Sie verhandelt für die Grünen federführend zur Novelle des Gebäudeenergiegesetzes.',
    bio: {
      born: '07.12.1988',
      birthplace: 'Hamburg',
      background:
        'Studium Umweltwissenschaften und Politik (Lüneburg, Stockholm), 2014–2018 Referentin für Energiepolitik bei der Klima-Allianz Deutschland, 2018–2021 Abteilungsleiterin Politik beim BUND.',
      inPoliticsSince: '2010 (Grüne-Mitglied), seit 2021 MdB',
      education: 'M.Sc. Umweltwissenschaften (Lüneburg)',
    },
    schwerpunkte: ['Klimaanpassung', 'Energiewende', 'Gebäudesanierung', 'Verkehrswende'],
    affiliations: [
      { type: 'partei', label: 'Bündnis 90/Die Grünen', role: 'Mitglied seit 2010', since: '2010' },
      { type: 'fraktion', label: 'Grünen-Fraktion', role: 'Sprecherin Klima & Energie', since: '2023' },
      { type: 'ausschuss', label: 'Ausschuss Klimaschutz und Energie', role: 'ordentliches Mitglied' },
      { type: 'ausschuss', label: 'Bauausschuss', role: 'stellv. Mitglied' },
    ],
    positions: [
      {
        topicId: 'heizungsgesetz',
        topicTitle: 'Heizungsgesetz-Novelle',
        stance: 'contra',
        position: 'Lehnt die geplanten Lockerungen als Aufweichung der Klimaziele ab. Fordert sozialen Ausgleich statt Verzögerung.',
        evolution: 'Hat sich von "kritischer Begleitung" 2024 zur klaren Ablehnung 2026 entwickelt.',
      },
      {
        topicId: 'klimaurteil',
        topicTitle: 'Klimaurteil',
        stance: 'pro',
        position: 'Begrüßt das BVerfG-Urteil und drängt auf rasche Umsetzung der Anpassungsmaßnahmen.',
      },
      {
        topicId: 'rede-energiewende',
        topicTitle: 'Energiewende',
        stance: 'pro',
        position: 'Unterstützt die Beschleunigungspakete, fordert mehr Investitionen in Übertragungsnetze.',
      },
    ],
    recentStatements: [
      { meta: 'Plenum · 20. April 2026', quote: 'Klimaschutz ist nicht verhandelbar. Wer Fristen verlängert, verlängert auch unsere Abhängigkeit.' },
      { meta: 'BUND-Kongress · 10. April 2026', quote: 'Das Heizungsgesetz muss sozial werden — aber nicht weichgespült.' },
      { meta: 'Pressestatement · 18. April 2026', quote: 'Das Klimaurteil ist ein Auftrag an uns alle. Wir liefern.' },
    ],
    recentVotes: [
      { date: '17. April 2026', topicId: 'buergergeld', topicLabel: 'Bürgergeld-Reform · 3. Lesung', outcome: 'ja' },
      { date: '14. April 2026', topicLabel: 'Sanktionsverschärfung · Antrag der Union', outcome: 'nein' },
      { date: '21. März 2026', topicLabel: 'Beschleunigungspaket II Energie', outcome: 'ja' },
      { date: '23. Januar 2026', topicLabel: 'Wohngeld-Reform Beschleunigung', outcome: 'ja' },
    ],
    attendance: { plenary: '96 % (162 von 168)', ausschuss: '92 % (54 von 59)' },
    nebenEinkuenfte: [],
    donations: [],
    contact: { email: 'sahra.amara@bundestag.de', office: 'Berlin · Wrangelstraße 88' },
    controversies: [],
    quellen: [
      { tier: 'Tier 1', title: 'Bundestags-Stammdatensatz: Amara, Sahra', url: 'https://www.bundestag.de' },
      { tier: 'Tier 1', title: 'Plenarprotokoll 20/160 — Rede Amara', date: '20.04.2026' },
    ],
  },
};
