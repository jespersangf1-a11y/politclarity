import { GlossarEntry } from './types';

export interface Erklaerstueck {
  id: string;
  title: string;
  category: 'verfahren' | 'institution' | 'recht';
  duration: string;
  steps: { headline: string; text: string }[];
  related?: string[];
}

export const erklaerstuecke: Erklaerstueck[] = [
  {
    id: 'gesetzgebung-bund',
    title: 'Wie ein Bundesgesetz entsteht',
    category: 'verfahren',
    duration: '2 Min',
    steps: [
      { headline: 'Initiative', text: 'Ein Gesetzentwurf kann von der Bundesregierung, dem Bundestag (mind. 5 Prozent der Abgeordneten oder eine Fraktion) oder dem Bundesrat eingebracht werden. Etwa 70 Prozent der Entwürfe kommen von der Regierung.' },
      { headline: '1. Lesung', text: 'Im Bundestag wird der Entwurf vorgestellt. Es gibt eine kurze Debatte, dann wird er an die zuständigen Ausschüsse überwiesen.' },
      { headline: 'Ausschussberatung', text: 'Die Ausschüsse beraten im Detail, holen Sachverständige in Anhörungen, schlagen Änderungen vor. Hier passiert die eigentliche Detailarbeit.' },
      { headline: '2. und 3. Lesung', text: 'Das Plenum debattiert die Ausschuss-Empfehlung. Änderungsanträge werden einzeln abgestimmt. Am Ende stimmt der Bundestag über den Gesamtentwurf ab.' },
      { headline: 'Bundesrat', text: 'Bei zustimmungspflichtigen Gesetzen muss der Bundesrat zustimmen. Bei Einspruchsgesetzen kann er Einspruch einlegen, der vom Bundestag überstimmt werden kann.' },
      { headline: 'Verkündung', text: 'Bundespräsident prüft formal und unterzeichnet. Veröffentlichung im Bundesgesetzblatt. Inkrafttreten meist nach festgelegter Frist.' },
    ],
    related: ['Vermittlungsausschuss', 'Bundesrat'],
  },
  {
    id: 'eu-trilog',
    title: 'Wie ein EU-Trilog funktioniert',
    category: 'verfahren',
    duration: '2 Min',
    steps: [
      { headline: 'Drei Verhandlungspartner', text: 'EU-Kommission (schlägt Gesetz vor), EU-Parlament (gewählte Abgeordnete) und Rat der EU (Mitgliedsstaaten) müssen sich auf einen Text einigen.' },
      { headline: 'Drei Lesungen, ein Trilog', text: 'Bevor formell drei Lesungen durchlaufen werden, treffen sich die drei Institutionen informell. Ziel: einen Kompromiss in der ersten Lesung erreichen.' },
      { headline: 'Wer sitzt am Tisch', text: 'Vom EP: Berichterstatter und Schattenberichterstatter aller Fraktionen. Vom Rat: Vertretung des Vorsitzlands. Von der Kommission: Beamte der zuständigen Generaldirektion.' },
      { headline: 'Was rauskommt', text: 'Ein Kompromisstext. Wenn er angenommen wird, ist das Gesetz beschlossen – ohne dass formal mehrere Lesungen nötig sind. Etwa 80 Prozent der EU-Gesetze entstehen so.' },
      { headline: 'Kritik', text: 'Trilog-Verhandlungen sind nicht öffentlich. Kritiker:innen sehen darin ein Demokratiedefizit. Befürworter argumentieren mit Effizienz.' },
    ],
    related: ['EU-Kommission', 'EU-Parlament'],
  },
  {
    id: 'vermittlungsausschuss',
    title: 'Wie der Vermittlungsausschuss arbeitet',
    category: 'verfahren',
    duration: '90 Sek',
    steps: [
      { headline: 'Wann er angerufen wird', text: 'Wenn der Bundesrat einem zustimmungspflichtigen Gesetz die Zustimmung verweigert oder Einspruch einlegt, kann der Bundestag, der Bundesrat oder die Bundesregierung den Vermittlungsausschuss anrufen.' },
      { headline: 'Wer drin sitzt', text: '32 Mitglieder: 16 vom Bundestag (proportional zu den Fraktionen), 16 vom Bundesrat (je ein Mitglied pro Bundesland). Vorsitz wechselt.' },
      { headline: 'Wie verhandelt wird', text: 'Nicht-öffentlich. Teilnehmer:innen sind nicht weisungsgebunden, sondern verhandeln frei. Kompromiss-Vorschlag wird per Mehrheitsbeschluss formuliert.' },
      { headline: 'Was rauskommt', text: 'Ein Kompromiss-Vorschlag, über den Bundestag und Bundesrat erneut abstimmen. Bundesrat kann den Kompromiss annehmen oder ablehnen. Im Falle des Zustimmungsgesetzes braucht es immer noch die Mehrheit.' },
    ],
    related: ['Bundesrat', 'Zustimmungsgesetz'],
  },
  {
    id: 'bverfg-verfahren',
    title: 'Wie das BVerfG entscheidet',
    category: 'institution',
    duration: '2 Min',
    steps: [
      { headline: 'Zwei Senate', text: 'Erster Senat (Grundrechte) und Zweiter Senat (Staatsrecht). Je 8 Richter:innen, gewählt zur Hälfte vom Bundestag, zur Hälfte vom Bundesrat. Amtszeit: 12 Jahre, einmalig.' },
      { headline: 'Verfahrensarten', text: 'Wichtigste: Verfassungsbeschwerde von Bürgern, abstrakte Normenkontrolle (auf Antrag), konkrete Normenkontrolle (Vorlage durch Fachgericht), Organstreit, Bund-Länder-Streit.' },
      { headline: 'Entscheidung', text: 'Mehrheitsentscheid. Bei Verfassungswidrigkeit: 2/3-Mehrheit nötig. Sondervoten möglich – einzelne Richter:innen können ihre abweichende Meinung veröffentlichen.' },
      { headline: 'Bindung', text: 'Entscheidungen sind bindend für alle Verfassungsorgane, Behörden, Gerichte. Wirkung wie ein Gesetz (§ 31 BVerfGG).' },
    ],
    related: ['BVerfG', 'Klimabeschluss'],
  },
  {
    id: 'bundesrats-mehrheit',
    title: 'Mehrheiten im Bundesrat verstehen',
    category: 'verfahren',
    duration: '90 Sek',
    steps: [
      { headline: 'Wer sitzt drin', text: '16 Bundesländer, vertreten durch Mitglieder der Landesregierungen. 69 Stimmen insgesamt, je nach Bundesland 3-6 Stimmen, einheitlich abzugeben pro Land.' },
      { headline: 'Wie wird abgestimmt', text: 'Jedes Bundesland muss seine Stimmen geschlossen abgeben. Wenn Koalitionspartner:innen sich nicht einigen, enthält sich das Land – was wie ein Nein wirkt.' },
      { headline: 'Mehrheiten', text: 'Einfache Mehrheit: 35 Stimmen. Bei verfassungsändernden Gesetzen: 2/3 (46 Stimmen). Bei Eilfällen: 2/3.' },
      { headline: 'Was strategisch zählt', text: 'Die Farbe der Landesregierungen ändert sich laufend, also auch die Mehrheiten. Die Bundesregierung verhandelt deshalb oft schon vor der Bundestags-Lesung mit den Ländern.' },
    ],
    related: ['Bundesrat', 'Zustimmungsgesetz'],
  },
];
