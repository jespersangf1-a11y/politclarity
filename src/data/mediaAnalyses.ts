import type { FactCheckClaim, Quelle } from './types';

export type MediaFormat = 'talkshow' | 'podcast' | 'artikel' | 'video' | 'social' | 'rede';

export interface MediaParticipant {
  name: string;
  rolle: string;
  politicianId?: string;
  actorId?: string;
  // Wenn keine ID: einfach Text
  haltung: string; // Welche Haltung vertreten?
  zugewieseneAussagen: number; // wie viele claims dieser Person
}

export interface MediaTheme {
  title: string;
  summary: string;
  relatedTopicIds?: string[];
  relatedDiskursIds?: string[];
  zeitMarker?: string; // 02:14–14:30
}

export interface SpottedTalkingPoint {
  phrase: string;
  frame: string;          // wie wurde es geframed
  einordnung: string;
  diskursId?: string;
}

export interface NextAction {
  label: string;
  type: 'topic' | 'diskurs' | 'politician' | 'url' | 'glossar';
  refId?: string;
  url?: string;
}

export interface MediaAnalysis {
  id: string;
  format: MediaFormat;
  source: string;          // ARD, ZDF, Spiegel, ...
  title: string;
  date: string;
  duration?: string;       // 54 Min, 12 Min Lesezeit, ...
  url?: string;
  oneSentence: string;
  worumGehtsBei: string;   // 2-4 Sätze
  bigPicture: string;      // Was war der politische Rahmen
  participants: MediaParticipant[];
  themes: MediaTheme[];
  factClaims: FactCheckClaim[];
  talkingPointsSpotted: SpottedTalkingPoint[];
  rotFlaggenSpotted: string[];
  takeaways: string[];     // 3-5 zum Mitnehmen
  nextActions: NextAction[];
  empfehlung: 'hoertenswert' | 'mit-vorsicht' | 'oberflaechlich' | 'gut-recherchiert';
  empfehlungBegruendung: string;
  zeitErsparnis?: string;   // "Diese 40 Sekunden ersparen dir 54 Min"
  quellen: Quelle[];
}

export const SAMPLE_MEDIA_ANALYSES: Record<string, MediaAnalysis> = {
  'anne-will-buergergeld': {
    id: 'anne-will-buergergeld',
    format: 'talkshow',
    source: 'Anne Will, ARD',
    title: 'Bürgergeld-Reform: Belohnung oder Bremse?',
    date: '20.04.2026',
    duration: '54 Min',
    url: 'https://www.ardmediathek.de/anne-will/2026-04-20',
    oneSentence:
      'Eine 54-minütige Streit-Talkshow um Sanktionsverschärfungen, in der Lohnabstands-Mythen und das BVerfG-Urteil von 2019 wiederholt missverstanden werden.',
    worumGehtsBei:
      'Drei Tage nach dem Bundestags-Beschluss zur Bürgergeld-Reform diskutieren Vertreter:innen von SPD, CDU/CSU, Paritätischem und Wissenschaft, ob die Reform "Aktivierung" oder "soziale Härte" bewirkt. Der Fokus liegt auf Sanktionsstufen für unter 25-Jährige und der Lohnabstands-Frage.',
    bigPicture:
      'Die Sendung läuft im Vorfeld der Bundesrats-Beratung am 28. April. CDU-geführte Länder haben den Vermittlungsausschuss angekündigt; daher wird die Sendung zur ersten großen öffentlichen Mobilisierung beider Seiten.',
    participants: [
      { name: 'Lena Vogt', rolle: 'SPD-Sozialsprecherin', politicianId: 'lena-vogt', haltung: 'Verteidigt Reform-Kompromiss; lehnt weitere Sanktionen ab', zugewieseneAussagen: 4 },
      { name: 'Martin Keller', rolle: 'Stellv. Fraktionsvorsitzender CDU/CSU', politicianId: 'martin-keller', haltung: 'Kritisiert Reform als zu weich; fordert härtere Sanktionen + Lohnabstand', zugewieseneAussagen: 5 },
      { name: 'Joachim Rock', rolle: 'Hauptgeschäftsführer Paritätischer', haltung: 'Bezeichnet Sanktionsverschärfungen als verfassungsrechtlich problematisch', zugewieseneAussagen: 3 },
      { name: 'Prof. Anke Hassel', rolle: 'Hertie School, Sozialpolitik', haltung: 'Liefert Studien-Einordnung; warnt vor "Mythos Lohnabstand"', zugewieseneAussagen: 2 },
    ],
    themes: [
      {
        title: 'Sanktionsstufen und unter-25-Regelung',
        summary: 'Die neue Reform sieht für unter 25-Jährige verschärfte Stufen vor. Vogt verteidigt; Keller fordert stärkere Konsequenzen; Rock und Hassel verweisen auf BVerfG-Urteil 2019.',
        relatedTopicIds: ['buergergeld'],
        relatedDiskursIds: ['leistungsgesellschaft'],
        zeitMarker: '02:14–18:40',
      },
      {
        title: 'Lohnabstands-Berechnungen',
        summary: 'Keller präsentiert Beispielrechnung, in der Familie mit zwei Kindern angeblich mehr Bürgergeld als Mindestlohn-Vollzeit hätte. Hassel widerlegt mit IAB-Daten.',
        relatedDiskursIds: ['leistungsgesellschaft'],
        zeitMarker: '18:40–34:20',
      },
      {
        title: 'Verfassungsrechtliche Spielräume',
        summary: 'Diskussion über das BVerfG-Urteil von 2019 zu Sanktionen über 30 % des Regelsatzes — formale Einhaltung vs. Geist des Urteils.',
        relatedTopicIds: ['buergergeld'],
        zeitMarker: '34:20–48:00',
      },
      {
        title: 'Vermittlungsausschuss-Drohung',
        summary: 'Welche Spielräume hat der Bundesrat? Keller deutet Anrufung an, Vogt warnt vor Verzögerung.',
        relatedTopicIds: ['buergergeld'],
        zeitMarker: '48:00–53:30',
      },
    ],
    factClaims: [
      {
        claim: 'Die Reform spart dem Staat 4 Milliarden Euro jährlich.',
        by: 'Martin Keller (CDU)',
        status: 'teilweise',
        detail: 'BMF-Finanzplan rechnet mit 1,8 Mrd. €/Jahr. Die 4 Mrd. € beziehen sich auf einen weitergehenden CDU-Vorschlag, nicht auf den verabschiedeten Beschluss.',
        sources: ['Finanzplan des Bundes 2026, S. 142'],
      },
      {
        claim: 'Über 70 Prozent der Bürgergeld-Empfänger arbeiten bereits.',
        by: 'Joachim Rock (Paritätischer)',
        status: 'bestritten',
        detail: 'Laut BA-Statistik 2025 sind 23,5 % der erwerbsfähigen Bürgergeld-Empfänger sozialversicherungspflichtig beschäftigt. Die 70 % entstehen, wenn man Geringverdiener, Selbstständige und Hilfsbeschäftigte zusammenfasst — anderer Bezugsrahmen.',
        sources: ['BA-Statistik 2025, Tab. 6.2'],
      },
      {
        claim: 'Das BVerfG hat schärfere Sanktionen für unzulässig erklärt.',
        by: 'Joachim Rock (Paritätischer)',
        status: 'unbelegt',
        detail: 'BVerfGE 152, 68 (2019) erklärt Sanktionen über 30 % des Regelsatzes für unzulässig. Eine generelle Unzulässigkeit weiterer Verschärfungen lässt sich daraus nicht ableiten — die Reform bleibt formal innerhalb der 30 %-Grenze.',
        sources: ['BVerfGE 152, 68'],
      },
      {
        claim: 'Mindestlohn-Vollzeit liegt netto unter Bürgergeld-Familienbedarf.',
        by: 'Martin Keller (CDU)',
        status: 'teilweise',
        detail: 'In sehr spezifischen Konstellationen (Paar + 2 Kinder, hohe Mieten in Ballungsräumen) kann der Abstand schmal sein. In 96 % der vom IAB simulierten Fälle ist Vollzeit-Arbeit aber netto klar lukrativer.',
        sources: ['IAB-Kurzbericht 8/2025', 'DGB-Lohnrechner 2026'],
      },
      {
        claim: 'Die Bundesregierung hat seit Februar an einer Verteilungsreform gearbeitet.',
        by: 'Lena Vogt (SPD)',
        status: 'bestätigt',
        detail: 'Im Februar 2026 wurde im BMI eine ressortübergreifende AG eingerichtet. Eckpunkte sind im Kabinettsentwurf vom 14. April enthalten.',
        sources: ['Kabinettsdokument 14.04.2026', 'BMI-Pressemitteilung 12.02.'],
      },
    ],
    talkingPointsSpotted: [
      {
        phrase: '"Wer arbeitet, muss am Ende mehr haben."',
        frame: 'Lohnabstandsgebot als verfassungsrechtlich gebotene Selbstverständlichkeit präsentiert.',
        einordnung: 'Politisches Prinzip, kein juristisch erzwingbares Recht. BVerfG hat Lohnabstand nicht als Vorgabe gesetzt.',
        diskursId: 'leistungsgesellschaft',
      },
      {
        phrase: '"Die Bürger erwarten von uns Konsequenzen."',
        frame: 'Berufung auf eine vermeintlich einheitliche Bevölkerungsmeinung.',
        einordnung: 'Umfragen zeigen heterogene Bilder; verlässliche Mehrheiten existieren nur für punktuelle Maßnahmen, nicht für Pauschal-Verschärfungen.',
        diskursId: 'mitte-rand',
      },
      {
        phrase: '"Wer nicht will, dem muss man Beine machen."',
        frame: 'Abwertende Personalisierung der Sanktionsdebatte.',
        einordnung: 'IAB-Studien zeigen: nachhaltige Vermittlung gelingt durch Coaching, nicht durch Druck.',
        diskursId: 'leistungsgesellschaft',
      },
    ],
    rotFlaggenSpotted: [
      'Beispielrechnung "Familie mit 2 Kindern" ohne Angabe der konkreten Stadt, Wohnkosten, Steuerkonstellation.',
      'Anekdote eines anonymen "Jobcenter-Mitarbeiters" als Beleg für ein strukturelles Problem.',
      '"Studie zeigt…" ohne Nennung der Studie oder ihrer Methodik.',
      'Zitat aus dem BVerfG-Urteil aus dem Kontext gerissen.',
    ],
    takeaways: [
      'Die genannten Einsparungen von 4 Mrd. € beziehen sich nicht auf den verabschiedeten Beschluss.',
      'In den allermeisten Fällen lohnt Vollzeit-Arbeit auch netto deutlich gegenüber Bürgergeld.',
      'Das BVerfG-Urteil von 2019 begrenzt Sanktionen, verbietet sie aber nicht generell.',
      'Lohnabstand ist ein politischer Kampfbegriff, kein verfassungsrechtliches Gebot.',
      'Die nächste relevante Etappe ist die Bundesrats-Beratung am 28. April.',
    ],
    nextActions: [
      { label: 'Bürgergeld-Reform — formaler Status, Akteure, Verfahren', type: 'topic', refId: 'buergergeld' },
      { label: 'Diskurs: Lohnt sich Arbeit noch?', type: 'diskurs', refId: 'leistungsgesellschaft' },
      { label: 'Lena Vogt — Profil und Abstimmungsverhalten', type: 'politician', refId: 'lena-vogt' },
      { label: 'Martin Keller — Profil und Abstimmungsverhalten', type: 'politician', refId: 'martin-keller' },
      { label: 'Glossar: Lohnabstandsgebot', type: 'glossar' },
    ],
    empfehlung: 'mit-vorsicht',
    empfehlungBegruendung:
      'Die Sendung deckt die zentralen Streitpunkte ab, lässt aber mehrere Falschbehauptungen unwidersprochen stehen. Wer mitdiskutieren will, sollte diese Einordnung daneben legen.',
    zeitErsparnis: '4 Min Lesezeit ersparen dir 54 Min Talkshow plus 30 Min Faktencheck',
    quellen: [
      { tier: 'Tier 1', title: 'BVerfGE 152, 68 — Sanktionen-Urteil 2019' },
      { tier: 'Tier 1', title: 'BMAS-Pressemitteilung 17.04.2026' },
      { tier: 'Tier 1', title: 'BA-Statistik 2025' },
      { tier: 'Tier 2', title: 'IAB-Kurzbericht 8/2025' },
      { tier: 'Tier 2', title: 'DGB-Lohnrechner 2026' },
      { tier: 'Tier 3', title: 'Sendungsmitschnitt ARD-Mediathek 20.04.2026' },
    ],
  },
  'lage-der-nation-380': {
    id: 'lage-der-nation-380',
    format: 'podcast',
    source: 'Lage der Nation #380',
    title: 'Bürgergeld erklärt — was die Reform wirklich ändert',
    date: '18.04.2026',
    duration: '1h 12 Min',
    url: 'https://lagedernation.org/380',
    oneSentence:
      'Detaillierte Aufarbeitung der Bürgergeld-Reform mit Schwerpunkt auf Sanktionsstufen, Berichten aus Jobcentern und einem ausführlichen Faktencheck der Lohnabstands-Behauptungen.',
    worumGehtsBei:
      'Philip Banse und Ulf Buermeyer ordnen den Bundestags-Beschluss ein, sprechen mit einem Jobcenter-Beschäftigten und einer Sozialrichterin, und gehen die wichtigsten kursierenden Behauptungen Stück für Stück durch.',
    bigPicture:
      'Der Podcast bewegt sich nicht zwischen Politiker-Positionen, sondern zwischen rechtlicher Substanz und sozialer Praxis. Damit erlaubt er eine ruhigere Einordnung, die in Talkshows oft fehlt.',
    participants: [
      { name: 'Philip Banse', rolle: 'Journalist, Moderator', haltung: 'Differenzierter Beobachter', zugewieseneAussagen: 0 },
      { name: 'Ulf Buermeyer', rolle: 'Jurist, Vorsitzender GFF', haltung: 'Verfassungsrechtliche Einordnung', zugewieseneAussagen: 3 },
      { name: 'Sozialrichterin (anonym)', rolle: 'Landessozialgericht', haltung: 'Sieht praktische Probleme bei Sanktionsverschärfung', zugewieseneAussagen: 2 },
      { name: 'Jobcenter-Mitarbeiter (anonym)', rolle: 'Sachbearbeitung', haltung: 'Berichtet aus dem Vermittlungsalltag', zugewieseneAussagen: 2 },
    ],
    themes: [
      {
        title: 'Was ändert sich konkret?',
        summary: 'Strukturierte Auflistung der neuen Sanktionsstufen, der Coaching-Aufstockung und der Übergangsregeln.',
        relatedTopicIds: ['buergergeld'],
        zeitMarker: '04:30–22:10',
      },
      {
        title: 'Verfassungsrechtliche Schranken',
        summary: 'Buermeyer erklärt das BVerfG-Urteil von 2019 und warum die 30 %-Grenze ein harter Anker ist.',
        relatedTopicIds: ['buergergeld'],
        relatedDiskursIds: ['leistungsgesellschaft'],
        zeitMarker: '22:10–41:00',
      },
      {
        title: 'Lohnabstand: Mythos und Realität',
        summary: 'Strukturierter Faktencheck der drei meistzitierten Beispielrechnungen, mit Verweis auf IAB und DGB.',
        relatedDiskursIds: ['leistungsgesellschaft'],
        zeitMarker: '41:00–58:30',
      },
      {
        title: 'Stimmen aus der Praxis',
        summary: 'Anonyme Gespräche aus Jobcenter und Sozialgerichtsbarkeit zu Anwendung und Wirkung.',
        zeitMarker: '58:30–1:08:00',
      },
    ],
    factClaims: [
      {
        claim: 'Die 30 %-Grenze des BVerfG ist verbindlich für jede künftige Verschärfung.',
        by: 'Ulf Buermeyer',
        status: 'bestätigt',
        detail: 'BVerfGE 152, 68 hat Sanktionen über 30 % des Regelsatzes für verfassungswidrig erklärt. Diese Grenze gilt unabhängig von der politischen Mehrheit.',
        sources: ['BVerfGE 152, 68'],
      },
      {
        claim: 'Coaching für unter 25-Jährige wird mit 800 Mio. €/Jahr aufgestockt.',
        by: 'Philip Banse',
        status: 'bestätigt',
        detail: 'BMAS-Pressemitteilung vom 17.04.2026 weist diesen Betrag explizit aus.',
        sources: ['BMAS-Pressemitteilung 17.04.2026'],
      },
      {
        claim: 'In der Mehrzahl der Konstellationen lohnt Mindestlohn-Vollzeit netto klar gegenüber Bürgergeld.',
        by: 'Philip Banse mit IAB-Bezug',
        status: 'bestätigt',
        detail: 'IAB-Kurzbericht 8/2025: in 96 % der simulierten Standardkonstellationen.',
        sources: ['IAB-Kurzbericht 8/2025'],
      },
    ],
    talkingPointsSpotted: [
      {
        phrase: '"Die Reform ist verfassungskonform."',
        frame: 'Politische Aussage als Tatsachenfeststellung präsentiert.',
        einordnung: 'Bewertung steht erst nach Verfahren fest. Verfassungsrechtler:innen sehen die Reform formal innerhalb der Schranken; die Verfassungskonformität in der Anwendung wird erst die Rechtsprechung zeigen.',
        diskursId: 'leistungsgesellschaft',
      },
    ],
    rotFlaggenSpotted: [],
    takeaways: [
      'Die 30 %-Sanktionsgrenze des BVerfG ist eine harte Schranke — nicht verhandelbar.',
      'Die Reform stockt Coaching deutlich auf, nicht nur Sanktionen.',
      'Anonymes Material aus Jobcentern weist auf Vollzugsprobleme hin, die in Talkshows selten vorkommen.',
      'Beide Moderatoren bemühen sich um Quellen-Belege, was den Podcast zu einer guten Vorbereitungsquelle macht.',
    ],
    nextActions: [
      { label: 'Bürgergeld-Reform — formaler Status', type: 'topic', refId: 'buergergeld' },
      { label: 'Diskurs: Lohnt sich Arbeit noch?', type: 'diskurs', refId: 'leistungsgesellschaft' },
      { label: 'Glossar: BVerfG-Sanktionen-Urteil', type: 'glossar' },
    ],
    empfehlung: 'gut-recherchiert',
    empfehlungBegruendung:
      'Quellen werden konsequent benannt, mehrere Perspektiven kommen zu Wort, und die juristische Einordnung ist verlässlich.',
    zeitErsparnis: '5 Min Lesezeit ersparen dir 1h 12 Min Podcast — die Originalsendung lohnt aber für Detailfreund:innen.',
    quellen: [
      { tier: 'Tier 1', title: 'BVerfGE 152, 68' },
      { tier: 'Tier 1', title: 'BMAS-Pressemitteilung 17.04.2026' },
      { tier: 'Tier 2', title: 'IAB-Kurzbericht 8/2025' },
      { tier: 'Tier 3', title: 'Lage der Nation Folge 380' },
    ],
  },
  'spiegel-mitte': {
    id: 'spiegel-mitte',
    format: 'artikel',
    source: 'Der Spiegel',
    title: 'Wer hat Anspruch auf die Mitte?',
    date: '24.04.2026',
    duration: '8 Min Lesezeit',
    url: 'https://www.spiegel.de/politik/mitte-debatte-2026',
    oneSentence:
      'Reportage über die parteipolitische Inanspruchnahme des Begriffs "Mitte" — mit Schlagseite zugunsten der CDU, aber gut recherchierten Daten.',
    worumGehtsBei:
      'Der Artikel begleitet den CDU-Generalsekretär bei einem Wahlkampftermin in Heilbronn und ordnet die Mitte-Debatte mit Zitaten aus Politikwissenschaft und Demoskopie ein.',
    bigPicture:
      'Im Vorfeld der Landtagswahl in Schleswig-Holstein nutzen mehrere Parteien die "Mitte"-Rhetorik. Der Artikel ist Teil einer Serie zu Wahlkampf-Begriffen.',
    participants: [
      { name: 'Carsten Linnemann', rolle: 'CDU-Generalsekretär', haltung: 'Beansprucht Mitte für die CDU', zugewieseneAussagen: 3 },
      { name: 'Andrea Römmele', rolle: 'Politikwissenschaftlerin Hertie School', haltung: 'Mitte als rhetorische Konstruktion', zugewieseneAussagen: 2 },
      { name: 'Robert Vehrkamp', rolle: 'Demoskop, Bertelsmann-Stiftung', haltung: 'Liefert Daten zur Selbstverortung', zugewieseneAussagen: 1 },
    ],
    themes: [
      {
        title: 'CDU-Wahlkampftermin in Heilbronn',
        summary: 'Reportage-Teil mit Zitaten zur "bürgerlichen Mitte" und Reaktionen aus dem Saal.',
        zeitMarker: 'Abschnitt 1',
      },
      {
        title: 'Politikwissenschaftliche Einordnung',
        summary: 'Römmele kritisiert die Beanspruchung des Begriffs als strategisches Werkzeug.',
        relatedDiskursIds: ['mitte-rand'],
      },
      {
        title: 'Demoskopische Daten',
        summary: 'Vehrkamp verweist auf Selbstverortungs-Studien (Allbus, Mitte-Studien) und sieht stabile 60 %.',
        relatedDiskursIds: ['mitte-rand'],
      },
    ],
    factClaims: [
      {
        claim: 'Rund 60 % der Bevölkerung verorten sich politisch in der Mitte.',
        by: 'Robert Vehrkamp (Bertelsmann)',
        status: 'bestätigt',
        detail: 'Allbus 2024: stabile Größe seit 2000.',
        sources: ['Allbus 2024'],
      },
      {
        claim: 'Die CDU sei seit 70 Jahren das politische Zentrum Deutschlands.',
        by: 'Carsten Linnemann',
        status: 'teilweise',
        detail: 'Historisch hatten auch SPD-geführte Mehrheiten zentrale Reformen geprägt (z.B. Ostpolitik, Hartz-Reformen). "Politisches Zentrum" ist deutungsabhängig.',
      },
    ],
    talkingPointsSpotted: [
      {
        phrase: '"Wir sind die letzten der Mitte."',
        frame: 'Bedrohungs-Narrativ — als wäre die Mitte gefährdet.',
        einordnung: 'Selbstverortungsdaten zeigen keine signifikante Verschiebung.',
        diskursId: 'mitte-rand',
      },
    ],
    rotFlaggenSpotted: [
      'Begriff "Mitte" durchgehend ohne Definition verwendet.',
      'Reportage-Teil widerspricht den Daten-Teilen, ohne diesen Konflikt zu adressieren.',
    ],
    takeaways: [
      'Mitte ist ein politisch umkämpfter Begriff, kein analytischer Standort.',
      'Demoskopische Selbstverortung (~60 %) ist stabil, nicht "in Bewegung".',
      'Wer "Mitte" sagt, beansprucht implizit Mehrheitsfähigkeit.',
    ],
    nextActions: [
      { label: 'Diskurs: Wo verläuft die Mitte?', type: 'diskurs', refId: 'mitte-rand' },
      { label: 'Allbus 2024 (GESIS)', type: 'url', url: 'https://www.gesis.org/allbus' },
    ],
    empfehlung: 'mit-vorsicht',
    empfehlungBegruendung:
      'Gut recherchierte Daten, aber Reportage-Teil framet die Wahlkampf-Position als beobachtbare Realität. Lesenswert, wenn man den Frame mitliest.',
    zeitErsparnis: '3 Min Einordnung ersparen den 8-Min-Artikel.',
    quellen: [
      { tier: 'Tier 1', title: 'Allbus 2024 (GESIS)' },
      { tier: 'Tier 2', title: 'Mitte-Studie der Friedrich-Ebert-Stiftung 2025' },
      { tier: 'Tier 3', title: 'Spiegel-Artikel 24.04.2026' },
    ],
  },
};
