import type { FactCheckClaim, Quelle } from './types';

export interface DiskursLager {
  id: string;
  label: string;
  beschreibung: string;
  vertretenVon: string[];
  kernArgumente: string[];
}

export interface DiskursBegriff {
  begriff: string;
  bedeutung: string;
  hinweis?: string; // z.B. "im Diskurs oft ungenau verwendet"
}

export interface DiskursPerson {
  name: string;
  rolle: string;
  position: string;
  politicianId?: string;
}

export interface DiskursTalkingPoint {
  punkt: string;
  status: 'bestätigt' | 'bestritten' | 'teilweise' | 'unbelegt';
  einordnung: string;
  quellen?: string[];
}

export interface DiskursMedienOrt {
  medium: string;
  format: string;
  datum: string;
  worumGehtsBei: string;
}

export interface DiskursTopic {
  id: string;
  title: string;
  oneliner: string;            // Worum geht es in einem Satz
  whyHotNow: string;           // Warum gerade jetzt im Diskurs
  hotnessLevel: 'mittel' | 'hoch' | 'sehr-hoch';
  kernfrage: string;           // die zentrale Streitfrage
  dimensionen: string[];       // Welche Aspekte werden vermischt
  begriffe: DiskursBegriff[];
  lager: DiskursLager[];
  schluesselPersonen: DiskursPerson[];
  talkingPoints: DiskursTalkingPoint[];
  faktenStand: FactCheckClaim[];
  historisch: { jahr: string; was: string }[];
  medienOrte: DiskursMedienOrt[];
  rotFlaggen: string[];        // Argumentationsmuster, die häufig täuschen
  fragenZumNachhaken: string[];
  empfohlen: { label: string; url?: string; type: 'artikel' | 'studie' | 'podcast' | 'video' }[];
  verbundeneTopics?: string[]; // related formal topics
  lastUpdate: string;
  quellen: Quelle[];
}

export const diskurse: Record<string, DiskursTopic> = {
  'leistungsgesellschaft': {
    id: 'leistungsgesellschaft',
    title: 'Lohnt sich Arbeit noch?',
    oneliner: 'Debatte um den "Lohnabstand" zwischen Bürgergeld und unteren Lohngruppen.',
    whyHotNow:
      'Mit der Bürgergeld-Reform wird seit Wochen gestritten, ob Arbeit "sich noch lohnt". Verschiedene Berechnungen kursieren in Talkshows, oft mit nicht vergleichbaren Annahmen.',
    hotnessLevel: 'sehr-hoch',
    kernfrage: 'Verdienen Geringverdiener:innen netto mehr oder weniger als Bürgergeld-Empfänger:innen?',
    dimensionen: [
      'Einkommen netto vs. brutto',
      'Mit/ohne Wohngeld, Kinderzuschlag, Kosten der Unterkunft',
      'Mit/ohne Arbeitsweg, Kinderbetreuung',
      'Einzelperson vs. mehrköpfige Haushalte',
      'Mit/ohne Sanktionen',
    ],
    begriffe: [
      { begriff: 'Lohnabstandsgebot', bedeutung: 'Politischer (kein juristischer) Grundsatz: Wer arbeitet, soll mehr Geld haben als wer Sozialleistungen bezieht.', hinweis: 'Wird oft so präsentiert, als wäre es ein Rechtsanspruch — ist es aber nicht.' },
      { begriff: 'Bürgergeld', bedeutung: 'Seit 2023 die Grundsicherung für Erwerbsfähige (Nachfolger des ALG II / Hartz IV). Regelsatz 2026: 563 € + Kosten der Unterkunft.' },
      { begriff: 'Kosten der Unterkunft (KdU)', bedeutung: 'Miete und Heizung werden bei Bürgergeld zusätzlich übernommen, in "angemessener" Höhe.', hinweis: 'Werden in der Lohnabstands-Debatte oft entweder ignoriert oder doppelt gerechnet.' },
      { begriff: 'Aufstocker', bedeutung: 'Erwerbstätige, deren Einkommen so niedrig ist, dass sie ergänzend Bürgergeld beziehen.' },
      { begriff: 'Mindestlohn', bedeutung: 'Gesetzlicher Stundenlohn, ab Januar 2026: 12,82 €. Vollzeit ergibt brutto ca. 2.222 €/Monat.' },
    ],
    lager: [
      {
        id: 'arbeit-lohnt-nicht',
        label: 'Arbeit lohnt sich kaum',
        beschreibung: 'Wer Vollzeit zum Mindestlohn arbeitet, habe netto kaum mehr Geld als ein:e Bürgergeld-Empfänger:in mit Wohnkosten — daher Reform-/Kürzungsdruck.',
        vertretenVon: ['Teile von CDU/CSU', 'INSM', 'BDA', 'Wirtschaftsrat'],
        kernArgumente: [
          'Wer Mindestlohn-Vollzeit arbeitet, hat nach Steuern und Abgaben oft nur 50–150 € mehr als der Bürgergeld-Bedarf für die gleiche Haushaltsgröße.',
          'Bei Familien mit zwei Kindern könnten Bürgergeld-Bezieher in Großstädten netto sogar mehr haben.',
          'Das untergrabe Akzeptanz und Aktivierung.',
        ],
      },
      {
        id: 'arbeit-lohnt',
        label: 'Arbeit lohnt sich klar',
        beschreibung: 'Vollzeit-Mindestlohn liege selbst nach Abzügen erkennbar über Bürgergeld; "Lohnabstandsdebatte" sei statistisch falsch geframed.',
        vertretenVon: ['SPD', 'Grüne', 'DGB', 'Paritätischer', 'IAB', 'DIW'],
        kernArgumente: [
          'Vollzeit-Mindestlohn netto: ca. 1.620 €. Bürgergeld-Regelsatz für Alleinstehende: 563 €. Der Unterschied wird meist erst durch zusätzliche Familien- und Wohnleistungen kleiner.',
          'Studien des IAB zeigen: in 96 % der Fallkonstellationen lohnt Vollzeit-Arbeit finanziell klar.',
          'Frame "lohnt sich nicht" sei politisch motiviert, nicht statistisch belegt.',
        ],
      },
      {
        id: 'falsche-frage',
        label: 'Es ist die falsche Frage',
        beschreibung: 'Die Debatte vermische Existenzsicherung mit Anreizpolitik. Eigentlich seien zu niedrige Löhne, zu hohe Mieten und Kinderarmut die Probleme.',
        vertretenVon: ['Linke', 'Sozialverbände (Diakonie, Caritas)', 'Mietervereine'],
        kernArgumente: [
          'Wenn Vollzeitarbeit nicht zum Leben reicht, ist nicht das Bürgergeld zu hoch, sondern der Lohn zu niedrig.',
          'Die Debatte lenke von Mieten, Kinderarmut, Lohndumping ab.',
          'Existenzminimum ist ein Grundrecht, kein Anreizinstrument (BVerfG 2010, 2019).',
        ],
      },
    ],
    schluesselPersonen: [
      { name: 'Lena Vogt', rolle: 'SPD-Sozialsprecherin', position: 'Verteidigt das Bürgergeld; will Anreize über Coaching, nicht über Kürzungen.', politicianId: 'lena-vogt' },
      { name: 'Martin Keller', rolle: 'Stellv. Fraktionsvorsitzender CDU/CSU', position: 'Fordert Lohnabstand "auch in Zahlen"; treibt Verschärfungen.', politicianId: 'martin-keller' },
      { name: 'IAB-Direktor', rolle: 'Institut für Arbeitsmarkt- und Berufsforschung', position: 'Verweist auf empirische Studien: Arbeit lohnt sich in der weit überwiegenden Mehrzahl der Fälle.' },
      { name: 'Paritätischer-Hauptgeschäftsführer', rolle: 'Wohlfahrtsverband', position: 'Bezeichnet die Debatte als "Stigmatisierung der Ärmsten".' },
    ],
    talkingPoints: [
      {
        punkt: '"Bürgergeld lohnt sich mehr als Arbeit."',
        status: 'teilweise',
        einordnung:
          'In sehr spezifischen Konstellationen (Familie mit Kindern, hohe Mieten in Ballungsräumen, Mindestlohn) kann der Abstand schmal sein. In der Mehrzahl der Fälle hat Vollzeitarbeit aber netto mehr.',
        quellen: ['IAB-Kurzbericht 8/2025', 'DIW Wochenbericht 14/2026'],
      },
      {
        punkt: '"Es gibt ein verfassungsrechtliches Lohnabstandsgebot."',
        status: 'unbelegt',
        einordnung:
          'Das BVerfG hat ein solches Gebot ausdrücklich nicht aufgestellt. Das Lohnabstandsgebot ist ein politischer Begriff aus den 1990ern.',
        quellen: ['BVerfGE 125, 175 (2010)'],
      },
      {
        punkt: '"Sanktionen schrecken faule Bürgergeldempfänger ab."',
        status: 'bestritten',
        einordnung:
          'IAB-Längsschnittstudien finden für Sanktionen nur kurzfristige Effekte; die Wirkung auf nachhaltige Vermittlung ist gering bis null.',
        quellen: ['IAB-Forschungsbericht 4/2024'],
      },
      {
        punkt: '"Bürgergeldempfänger könnten alle arbeiten."',
        status: 'unbelegt',
        einordnung:
          'Etwa 50 % der Bürgergeld-Empfangenden sind nicht erwerbsfähig (Kinder, Pflegende, Kranke). Von den erwerbsfähigen sind viele bereits Aufstocker oder in Ausbildung.',
        quellen: ['BA-Statistik 03/2026'],
      },
    ],
    faktenStand: [
      { claim: 'Mindestlohn-Vollzeit ergibt netto ca. 1.620 €/Monat (Single, Steuerklasse I, 2026).', by: 'gemeinsam BMAS / DGB-Tabellenrechner', status: 'bestätigt', detail: 'Brutto 2.222 €, abzüglich SV und Lohnsteuer.', sources: ['DGB-Lohnrechner 2026'] },
      { claim: 'Bürgergeld-Regelsatz Alleinstehende 2026: 563 €/Monat plus angemessene Kosten der Unterkunft.', by: 'BMAS', status: 'bestätigt', detail: 'Plus Heizung, plus Krankenversicherung, plus Mehrbedarfe (Schwangerschaft etc.).', sources: ['BMAS-Bekanntmachung 12/2025'] },
      { claim: 'In 96 % der vom IAB simulierten Konstellationen verdienen Erwerbstätige netto mehr als Bürgergeld-Bezieher gleicher Haushaltsgröße.', by: 'IAB', status: 'bestätigt', detail: 'Bezieht sich auf Standard-Haushaltskonstellationen.', sources: ['IAB-Kurzbericht 8/2025'] },
    ],
    historisch: [
      { jahr: '1993', was: 'Begriff "Lohnabstandsgebot" wird im Sozialhilfegesetz eingeführt — als politische Leitidee, nicht als Grundrecht.' },
      { jahr: '2003–2005', was: 'Hartz-Reformen: Arbeitslosenhilfe und Sozialhilfe werden zum ALG II zusammengeführt.' },
      { jahr: '2010', was: 'BVerfG-Urteil zur Sicherung des Existenzminimums (BVerfGE 125, 175) — Existenzminimum ist Grundrecht.' },
      { jahr: '2019', was: 'BVerfG-Urteil zu Sanktionen: Kürzungen über 30 % unzulässig.' },
      { jahr: '2023', was: 'Bürgergeld ersetzt ALG II; Vermittlungsfokus statt Sanktionsfokus.' },
      { jahr: '2026', was: 'Reform mit verschärften Sanktionsstufen, Lohnabstands-Debatte erlebt Wiederaufflammen.' },
    ],
    medienOrte: [
      { medium: 'Anne Will', format: 'Talkshow ARD', datum: '20.04.2026', worumGehtsBei: 'Streit zwischen Vogt (SPD) und Keller (CDU) um Lohnabstands-Berechnungen' },
      { medium: 'Markus Lanz', format: 'Talkshow ZDF', datum: '17.04.2026', worumGehtsBei: 'Mit IAB-Direktor und Paritätischem; Faktencheck zu kursierenden Beispielrechnungen' },
      { medium: 'Lage der Nation', format: 'Podcast', datum: '18.04.2026', worumGehtsBei: 'Detaillierte Auseinandersetzung mit Reform-Inhalten und Begrifflichkeiten' },
    ],
    rotFlaggen: [
      'Beispielrechnungen ohne Angabe der Haushaltsgröße — Single vs. Familie ergibt komplett andere Zahlen.',
      'Vergleich brutto-Lohn mit Bürgergeld-netto.',
      'Kosten der Unterkunft beim Bürgergeld doppelt zählen.',
      'Anekdoten ohne Statistik: "Ich kenne jemanden, der…"',
      'Begriff "leistungsfeindlich" ohne Bezug auf konkrete Sanktions- oder Anreizregelungen.',
    ],
    fragenZumNachhaken: [
      'Welche Haushaltsgröße liegt der Beispielrechnung zugrunde?',
      'Sind Wohnkosten, Krankenversicherung und Familienleistungen vergleichbar berücksichtigt?',
      'Beruht die Aussage auf einer Studie — und wenn ja, welcher?',
      'Geht es um den Durchschnitt oder um Extremfälle?',
      'Was wäre der konkrete Vorschlag — bei Bürgergeld kürzen oder bei Löhnen erhöhen?',
    ],
    empfohlen: [
      { label: 'IAB-Kurzbericht 8/2025: Lohnabstand und Anreize', url: 'https://www.iab.de', type: 'studie' },
      { label: 'DIW-Wochenbericht 14/2026', url: 'https://www.diw.de', type: 'studie' },
      { label: 'Lage der Nation #380 — Bürgergeld erklärt', type: 'podcast' },
    ],
    verbundeneTopics: ['buergergeld'],
    lastUpdate: 'vor 6 h',
    quellen: [
      { tier: 'Tier 1', title: 'BMAS-Bekanntmachung Bürgergeld-Regelsatz 2026' },
      { tier: 'Tier 1', title: 'BVerfGE 125, 175 — Existenzminimum-Urteil' },
      { tier: 'Tier 1', title: 'BA-Statistik März 2026' },
      { tier: 'Tier 2', title: 'IAB-Kurzbericht 8/2025' },
      { tier: 'Tier 2', title: 'DIW-Wochenbericht 14/2026' },
      { tier: 'Tier 3', title: 'Anne Will-Sendung 20.04.2026 (ARD-Mediathek)' },
    ],
  },
  'mitte-rand': {
    id: 'mitte-rand',
    title: 'Wo verläuft die "Mitte"?',
    oneliner: 'Streit darüber, was "politische Mitte" heute heißt — und wer sie für sich beansprucht.',
    whyHotNow:
      'Mit dem Vorlauf zur Landtagswahl SH und der AfD-Verbots-Debatte beanspruchen mehrere Parteien gleichzeitig "die Mitte" — der Begriff wird zum Kampfbegriff.',
    hotnessLevel: 'hoch',
    kernfrage: 'Ist "die Mitte" eine politische Position, eine Wählergruppe oder ein rhetorischer Anspruch?',
    dimensionen: [
      'Wähler-Selbstverortung vs. inhaltliche Mitte',
      'Bürgerliche Mitte (Vermögen, Beruf) vs. politische Mitte',
      'Mitte im Parteienspektrum vs. gesellschaftliche Normalität',
      'Verschiebung über Zeit (was 1995 Mitte war, ist heute teils links/rechts gewertet)',
    ],
    begriffe: [
      { begriff: 'Politische Mitte', bedeutung: 'Im engeren Sinne: Position zwischen Links und Rechts auf einer Achse. Im weiteren: Mehrheitsfähige Konsens-Positionen.', hinweis: 'Der Begriff ist politisch umkämpft, nicht analytisch eindeutig.' },
      { begriff: 'Bürgerliche Mitte', bedeutung: 'Sozioökonomisches Konzept: mittlere Einkommen, Bildung, Berufe. Verschmilzt im Diskurs oft mit politischer Mitte.', hinweis: 'Wird gerne mit "schweigender Mehrheit" gleichgesetzt — beides ist messbar verschieden.' },
      { begriff: 'Brandmauer', bedeutung: 'Selbstverpflichtung etablierter Parteien, mit als extrem bewerteten Parteien keine Mehrheiten zu bilden.', hinweis: 'Der Begriff "Brandmauer" wird unterschiedlich definiert (Kommunal/Land/Bund? Welche Anträge?).' },
      { begriff: 'Hufeisen-Theorie', bedeutung: 'These, dass linker und rechter Rand sich strukturell ähneln. Politikwissenschaftlich umstritten.', hinweis: 'Wird oft als Selbstverständlichkeit präsentiert, ist es aber nicht.' },
    ],
    lager: [
      {
        id: 'mitte-konservativ',
        label: 'Mitte = bürgerlich-konservativ',
        beschreibung: 'CDU/CSU verstehen sich traditionell als "die Mitte". Mitte sei wirtschaftliche Vernunft, gesellschaftliche Stabilität, Maß.',
        vertretenVon: ['CDU/CSU', 'FDP-nahe Stimmen'],
        kernArgumente: [
          'Mitte ist mehrheitsfähig — was extreme Linke und AfD ausschließt.',
          'Mitte heißt: arbeiten, vorsorgen, Familie schützen.',
          'Wer Mitte ist, ringt um Kompromisse statt um Symbole.',
        ],
      },
      {
        id: 'mitte-progressiv',
        label: 'Mitte = liberal-progressiv',
        beschreibung: 'SPD und Grüne reklamieren die Mitte als pragmatisch-progressiv: Reformen mit Augenmaß, Klima- und Sozialstaat als Kern.',
        vertretenVon: ['SPD', 'Grüne', 'große Teile der gesellschaftlichen Mitte (Studien)'],
        kernArgumente: [
          'Was 1995 als "links" galt (Frauenquote, Klimaschutz, Antidiskriminierung) ist heute Mitte.',
          'Mitte heißt nicht Stillstand, sondern Reformbereitschaft.',
          'Studien zeigen: bei zentralen Themen (Klima, Familie) liegt der Median links der CDU.',
        ],
      },
      {
        id: 'mitte-rechts',
        label: 'Wir sind die wahre Mitte',
        beschreibung: 'AfD und Teile der Union beanspruchen Mitte als "Volkes Stimme" gegen "Eliten" und "Establishment". Argumentation populistisch geframed.',
        vertretenVon: ['AfD', 'einzelne CDU-Stimmen'],
        kernArgumente: [
          'Wir vertreten die "schweigende Mehrheit", die in Umfragen nicht abgebildet sei.',
          'Etablierte Parteien hätten die Mitte verlassen.',
          'Mitte sei das, was "der gesunde Menschenverstand" sage.',
        ],
      },
      {
        id: 'mitte-skeptisch',
        label: 'Es gibt keine Mitte — nur Verschiebung',
        beschreibung: 'Politikwissenschaftliche Stimmen warnen vor dem Begriff: er sei beliebig, immer subjektiv, oft strategisch.',
        vertretenVon: ['Politikwissenschaft (Richter, Vorländer u. a.)', 'Teile der Demokratieforschung'],
        kernArgumente: [
          'Mitte ist immer das, was die Definition macht.',
          'Der Mitte-Anspruch ist ein rhetorisches Werkzeug, kein analytischer Standort.',
          'Wer "Mitte" sagt, beansprucht Normalität — und schließt damit aus.',
        ],
      },
    ],
    schluesselPersonen: [
      { name: 'Friedrich Merz', rolle: 'Oppositionsführer (CDU)', position: 'Verteidigt aktiv den Mitte-Anspruch der CDU' },
      { name: 'Sahra Wagenknecht', rolle: 'Bündnis Sahra Wagenknecht', position: 'Sozial links, kulturell konservativ — beansprucht Mitte als "vernünftige Mehrheit"' },
      { name: 'Carsten Linnemann', rolle: 'CDU-Generalsekretär', position: 'Programmatischer Verteidiger der bürgerlichen Mitte' },
      { name: 'Andrea Römmele', rolle: 'Politikwissenschaftlerin (Hertie School)', position: 'Verweist auf Mitte als rhetorische Konstruktion' },
    ],
    talkingPoints: [
      {
        punkt: '"Wir vertreten die schweigende Mehrheit."',
        status: 'unbelegt',
        einordnung: 'Das Konzept "schweigende Mehrheit" ist empirisch schwer fassbar; Demoskopie und Wahlergebnisse decken sich oft nicht mit dem behaupteten Umfang.',
      },
      {
        punkt: '"Die Brandmauer ist gefallen."',
        status: 'teilweise',
        einordnung: 'Auf Kommunalebene und in einzelnen Land-Anträgen gab es Abstimmungen mit AfD-Stimmen, ohne formelle Koalitionen. Auf Bundesebene besteht die Brandmauer formal.',
      },
      {
        punkt: '"Was früher links war, ist heute Mitte."',
        status: 'bestätigt',
        einordnung: 'Bei mehreren Themen (Frauenquote, Klimaschutz, Anti-Diskriminierung) zeigen Längsschnittstudien klare Verschiebungen der Bevölkerungsmehrheit.',
        quellen: ['Allbus 2002–2024', 'Mitte-Studien Friedrich-Ebert-Stiftung'],
      },
    ],
    faktenStand: [
      { claim: 'In Selbstverortungs-Umfragen ordnen sich rund 60 % der Befragten der politischen Mitte zu.', by: 'Allbus 2024', status: 'bestätigt', detail: 'Stabile Größe seit 2000.', sources: ['Allbus-Codebook 2024'] },
      { claim: 'Die "Mitte-Studie" der FES zeigt 8–10 % der Bevölkerung mit klar rechtsextremem Weltbild.', by: 'FES Mitte-Studie 2025', status: 'bestätigt', detail: 'Trend leicht steigend.', sources: ['FES Mitte-Studie 2025'] },
    ],
    historisch: [
      { jahr: '1949–1970er', was: 'Bonner Republik: "Mitte" = sozialliberale Volksparteien CDU und SPD.' },
      { jahr: '1990er', was: 'Schröder/Blair "Neue Mitte": Modernisierung der Sozialdemokratie.' },
      { jahr: '2010er', was: 'Begriff "Mitte" wird zunehmend von Union, FDP, AfD beansprucht.' },
      { jahr: '2020er', was: '"Brandmauer"-Debatte ersetzt teilweise die "Mitte"-Debatte.' },
    ],
    medienOrte: [
      { medium: 'Maybrit Illner', format: 'Talkshow ZDF', datum: '24.04.2026', worumGehtsBei: 'AfD-Verbot und die Frage, wer die Mitte vertritt' },
      { medium: 'Phoenix Runde', format: 'Diskussion', datum: '18.04.2026', worumGehtsBei: 'Brandmauer auf kommunaler Ebene' },
    ],
    rotFlaggen: [
      'Anspruch auf "Mitte" ohne Beleg, mit welcher Maßstabsachse gerechnet wird.',
      'Verwechslung "schweigende Mehrheit" und Mehrheit in Umfragen.',
      'Selbstdeklarierte "Mitte" als Ausschluss-Argument gegen abweichende Positionen.',
      'Hufeisen-Theorie als gesetzte Selbstverständlichkeit.',
    ],
    fragenZumNachhaken: [
      'Welche konkrete Position meinen Sie, wenn Sie "Mitte" sagen?',
      'Gibt es eine Studie oder Befragung, die Ihre Mitte-Definition stützt?',
      'Schließt Ihre Mitte-Definition systematisch bestimmte Gruppen aus?',
      'Wie hat sich Ihre eigene Position über die letzten 20 Jahre verändert?',
    ],
    empfohlen: [
      { label: 'FES Mitte-Studie 2025', url: 'https://www.fes.de', type: 'studie' },
      { label: 'Allbus-Datenreport 2024 (GESIS)', type: 'studie' },
      { label: 'Hörsaal-Podcast Folge zur Mitte-Debatte', type: 'podcast' },
    ],
    verbundeneTopics: ['afd-verbot', 'rede-migration'],
    lastUpdate: 'vor 1 d',
    quellen: [
      { tier: 'Tier 1', title: 'Allbus 2024 (GESIS)' },
      { tier: 'Tier 2', title: 'Friedrich-Ebert-Stiftung Mitte-Studie 2025' },
      { tier: 'Tier 2', title: 'Bundeszentrale für politische Bildung — Mitte-Begriff' },
      { tier: 'Tier 3', title: 'Maybrit Illner 24.04.2026 (ZDF-Mediathek)' },
    ],
  },
  'klimaverantwortung': {
    id: 'klimaverantwortung',
    title: 'Klima: Wer trägt die Last?',
    oneliner: 'Diskurs über Verantwortung zwischen Mieter:innen, Eigentümer:innen, Industrie und Staat.',
    whyHotNow:
      'Heizungsgesetz-Novelle und das BVerfG-Klimaurteil treffen aufeinander; in Talkshows wird täglich neu sortiert, wer welche Kosten tragen soll.',
    hotnessLevel: 'hoch',
    kernfrage: 'Wer zahlt für Klimaanpassung — Verursacher, Begünstigte, alle, der Staat?',
    dimensionen: [
      'Klimaminderung (Vermeidung) vs. Klimaanpassung (Vorbereitung)',
      'Eigentümer vs. Mieter',
      'Industrie vs. Privat',
      'Generationen — wer zahlt jetzt, wer profitiert später',
      'EU vs. Bund vs. Länder vs. Kommunen',
    ],
    begriffe: [
      { begriff: 'Klimaminderung (Mitigation)', bedeutung: 'Maßnahmen zur Reduktion von Treibhausgasen.' },
      { begriff: 'Klimaanpassung (Adaptation)', bedeutung: 'Maßnahmen, um mit unvermeidbaren Klimafolgen umzugehen (Hitze, Hochwasser).' },
      { begriff: 'CO₂-Bepreisung', bedeutung: 'Verteuern von Treibhausgasausstoß als ökonomischer Anreiz; in DE seit 2021 für Verkehr und Wärme.', hinweis: 'Wird oft als "CO₂-Steuer" bezeichnet — technisch ist es ein Emissionshandelssystem.' },
      { begriff: 'Klimageld', bedeutung: 'Geplante Rückzahlung der CO₂-Einnahmen pro Kopf — bisher nicht eingeführt.', hinweis: 'Anspruch politisch zugesagt, technisch noch nicht umgesetzt.' },
      { begriff: 'Sanierungskosten', bedeutung: 'Aufwand für energetische Modernisierung. Verursacher: Eigentümer; Verteilung auf Mieter umstritten.' },
    ],
    lager: [
      {
        id: 'verursacher-zahlt',
        label: 'Verursacher zahlt',
        beschreibung: 'Wer CO₂ ausstößt, trägt die Kosten. Sozialer Ausgleich über Klimageld oder Förderung.',
        vertretenVon: ['Grüne', 'Umweltverbände', 'Teile der SPD'],
        kernArgumente: [
          'CO₂-Bepreisung als zentrales Steuerungsinstrument.',
          'Klimageld zurück an Bürger gleicht soziale Härten aus.',
          'Industrie muss umweltexterne Kosten internalisieren.',
        ],
      },
      {
        id: 'staat-zahlt',
        label: 'Staat trägt die Last',
        beschreibung: 'Energie- und Klimakosten dürfen Privathaushalte und Industrie nicht überfordern; staatliche Förderung übernimmt.',
        vertretenVon: ['SPD', 'CDU/CSU (Teile)', 'Mieterbund'],
        kernArgumente: [
          'Steuerfinanzierte Förderung ist sozial gerechter als CO₂-Preis-Druck.',
          'Wirtschaftsstandort Deutschland braucht Planungssicherheit.',
          'Übergang muss zumutbar bleiben.',
        ],
      },
      {
        id: 'gegen-belastung',
        label: 'Wir sind überfordert',
        beschreibung: 'Klimakosten würden vor allem Mieter und Geringverdiener treffen; Politik solle bremsen.',
        vertretenVon: ['CDU/CSU (Teile)', 'AfD', 'einzelne Wirtschaftsverbände'],
        kernArgumente: [
          'Heizungsgesetz und CO₂-Preis erhöhen Lebenshaltungskosten massiv.',
          'Globale Wirkung deutscher Maßnahmen sei marginal.',
          'Klimaschutz nicht auf Kosten der Mittelschicht.',
        ],
      },
      {
        id: 'gerechtigkeit-zentral',
        label: 'Klima ist Verteilungsfrage',
        beschreibung: 'Klimagerechtigkeit ist nicht nachgelagert, sondern zentral: Reiche tragen höhere CO₂-Last und müssen mehr beitragen.',
        vertretenVon: ['Linke', 'Klimagerechtigkeitsbewegungen', 'Kirchen'],
        kernArgumente: [
          'Top 10 % der Einkommen verursachen ein Vielfaches an CO₂ wie das untere Drittel.',
          'Klimapolitik ohne Verteilungspolitik ist unfair.',
          'Mietrechtliche Modernisierungsumlage ist unsozial.',
        ],
      },
    ],
    schluesselPersonen: [
      { name: 'Sahra Amara', rolle: 'Klimasprecherin Grüne', position: 'Verursacherprinzip + Klimageld', politicianId: 'sahra-amara' },
      { name: 'BMWK-Staatssekretär Klima', rolle: 'Bundeswirtschaftsministerium', position: 'Verteidigt Mischsystem aus CO₂-Preis und Förderung' },
      { name: 'Mieterbund-Präsidentin', rolle: 'Deutscher Mieterbund', position: 'Modernisierungsumlage muss begrenzt werden' },
      { name: 'IW-Direktor', rolle: 'Institut der deutschen Wirtschaft', position: 'Kostenberechnungen für Industrie' },
    ],
    talkingPoints: [
      {
        punkt: '"Deutschland kann das Klima nicht alleine retten."',
        status: 'teilweise',
        einordnung: 'Stimmt formal, aber Deutschland ist nach historischen Emissionen und aktueller Wirtschaftskraft sechst- bzw. siebtgrößter Verursacher und damit relevanter Akteur.',
        quellen: ['Our World in Data 2025'],
      },
      {
        punkt: '"Das Heizungsgesetz hat alle in Panik versetzt."',
        status: 'teilweise',
        einordnung: 'Demoskopisch waren Sorgen real, aber durchgehend deutlich kleiner als von Boulevard und Wirtschaftsverbänden behauptet. Deutschlandtrend 2024 zeigt: Mehrheit befürwortete Klimaziele weiter.',
      },
      {
        punkt: '"Die Energiewende vernichtet Arbeitsplätze."',
        status: 'bestritten',
        einordnung: 'Studien des IÖW und der Hans-Böckler-Stiftung zeigen netto positive Beschäftigungswirkung; einzelne Branchen (Kohle) verlieren, andere (PV-Installation, Wärmepumpen) gewinnen.',
        quellen: ['IÖW-Studie 2024', 'Hans-Böckler-Stiftung Forschungsförderung 2025'],
      },
    ],
    faktenStand: [
      { claim: 'Deutschland verursacht ca. 1,8 % der globalen CO₂-Emissionen.', by: 'Our World in Data', status: 'bestätigt', detail: 'Pro-Kopf-Emissionen liegen aber im Spitzenfeld.', sources: ['Our World in Data 2025'] },
      { claim: 'Klimaanpassungs-Maßnahmen kosten laut UBA jährlich 5–10 Mrd. €.', by: 'Umweltbundesamt', status: 'bestätigt', detail: 'Ohne Maßnahmen würden Kosten deutlich höher steigen.', sources: ['UBA-Anpassungsbericht 2025'] },
    ],
    historisch: [
      { jahr: '1992', was: 'UN-Klimarahmenkonvention in Rio.' },
      { jahr: '2015', was: 'Pariser Abkommen — 1,5°C-Ziel.' },
      { jahr: '2021', was: 'BVerfG-Klimabeschluss: Generationengerechtigkeit.' },
      { jahr: '2024', was: 'Reform des GEG (Heizungsgesetz).' },
      { jahr: '2026', was: 'BVerfG-Anpassungspflicht-Urteil; Heizungsgesetz-Novelle.' },
    ],
    medienOrte: [
      { medium: 'Maischberger', format: 'Talkshow ARD', datum: '23.04.2026', worumGehtsBei: 'Heizungsgesetz-Novelle, Mieter-Eigentümer-Debatte' },
      { medium: 'Markus Lanz', format: 'Talkshow ZDF', datum: '20.04.2026', worumGehtsBei: 'Klimaurteil und Bundeshaushalt' },
    ],
    rotFlaggen: [
      'Pro-Kopf vs. Gesamt-Emissionen ohne Kennzeichnung.',
      'Globaler Anteil als Argument gegen lokale Verantwortung.',
      'Anekdoten von "explodierenden" Heizkosten ohne Quellenangabe.',
      '"Verbotspolitik"-Frame ohne Bezug auf konkrete Verbote.',
    ],
    fragenZumNachhaken: [
      'Pro-Kopf oder Gesamt-Emissionen?',
      'Wer trägt die Kosten in Ihrem Vorschlag — und wer nicht?',
      'Gibt es eine konkrete Studie zu den genannten Beträgen?',
      'Was wäre das Alternativ-Szenario, wenn nichts gemacht wird?',
    ],
    empfohlen: [
      { label: 'IPCC AR6 (Bürger-Zusammenfassung)', url: 'https://www.ipcc.ch', type: 'studie' },
      { label: 'UBA-Anpassungsbericht 2025', url: 'https://www.umweltbundesamt.de', type: 'studie' },
    ],
    verbundeneTopics: ['heizungsgesetz', 'klimaurteil', 'rede-energiewende'],
    lastUpdate: 'vor 18 h',
    quellen: [
      { tier: 'Tier 1', title: 'BVerfG-Klimaurteil 1 BvR 234/24' },
      { tier: 'Tier 1', title: 'BMWK-Eckpunktepapier GEG-Novelle' },
      { tier: 'Tier 2', title: 'UBA-Anpassungsbericht 2025' },
      { tier: 'Tier 2', title: 'IÖW Energie-Beschäftigung-Studie 2024' },
    ],
  },
};
