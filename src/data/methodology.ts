export interface MethodologyEntry {
  title: string;
  short: string;          // kurze Erklärung
  long: string;           // ausführliche Erklärung
  criteria?: string[];    // konkrete Bewertungskriterien
  limits?: string[];      // ehrliche Einschränkungen
  example?: string;       // Beispiel
}

export const methodology: Record<string, MethodologyEntry> = {
  'trend-up': {
    title: 'Trend „in Bewegung"',
    short: 'Das Thema verändert sich in den letzten 7 Tagen messbar.',
    long: 'Wir markieren Themen als „in Bewegung", wenn in den vergangenen 7 Tagen substantielle Statusveränderungen stattfanden — neue Verfahrensstufen, frische Tier-1-Quellen, oder signifikante Berichterstattungs-Spitzen.',
    criteria: [
      'Mindestens eine neue Tier-1-Quelle in den letzten 7 Tagen',
      'oder neue Verfahrensstufe (Lesung, Beschluss, Urteil, Pressemitteilung)',
      'oder mindestens 4 unabhängige Tier-3-Quellen mit substantiell neuen Aussagen',
    ],
    limits: [
      'Die Klassifizierung erfolgt automatisch — sie ist kein redaktionelles Urteil',
      'Themen können „still bewegt" sein, wenn keine Quellen erfassbar sind',
    ],
  },
  'trend-flat': {
    title: 'Trend „stabil"',
    short: 'Das Thema läuft, aber ohne neue Statusveränderungen.',
    long: 'Stabil bedeutet: Das Thema ist aktiv, aber in den letzten 7 Tagen gab es keine substantielle Statusveränderung. Es kann jederzeit wieder „in Bewegung" geraten.',
  },
  'trend-down': {
    title: 'Trend „beruhigt"',
    short: 'Aktivität hat in letzter Zeit deutlich nachgelassen.',
    long: 'Wir markieren ein Thema als „beruhigt", wenn die Frequenz neuer Quellen und Statusveränderungen in den letzten 14 Tagen deutlich gesunken ist im Vergleich zum vorigen Zeitfenster.',
  },
  'confidence-high': {
    title: 'Hohe Konfidenz',
    short: 'Status durch mehrere Tier-1-Quellen abgesichert.',
    long: 'Eine hohe Konfidenz bekommen Topics, deren zentrale Aussagen durch mindestens zwei unabhängige Tier-1-Quellen belegt sind und für die kein bedeutender Quellenkonflikt vorliegt.',
    criteria: [
      'Mindestens 2 unabhängige Tier-1-Quellen für die Kernaussagen',
      'Keine widersprechenden Tier-1-Quellen',
      'Beleg-Reichweite deckt mindestens 80% der inhaltlichen Aussagen ab',
    ],
  },
  'confidence-medium': {
    title: 'Mittlere Konfidenz',
    short: 'Eine Tier-1-Quelle plus Tier-2-Stützung.',
    long: 'Mittlere Konfidenz heißt: Die wichtigsten Aussagen sind belegt, aber nicht alle Details durch zwei unabhängige Primärquellen. Wir markieren das, damit du weißt, dass hier noch Unsicherheiten bestehen.',
  },
  'confidence-low': {
    title: 'Niedrige Konfidenz',
    short: 'Vor allem Sekundärquellen, Lücken bei Primärbelegen.',
    long: 'Niedrige Konfidenz bedeutet: Die Berichterstattung ist da, aber unmittelbare Primärquellen fehlen oder sind widersprüchlich. Behandle solche Einträge mit Vorsicht.',
  },
  'hotness-sehr-hoch': {
    title: 'Diskurs „dominant"',
    short: 'Bestimmt aktuell die öffentliche Debatte.',
    long: 'Diskurse erhalten „dominant", wenn sie in mehreren großen Formaten parallel verhandelt werden und in den letzten 7 Tagen kontinuierlich beobachtbar waren.',
    criteria: [
      'Mindestens 3 große Talkshows / Podcasts / Leitartikel in den letzten 7 Tagen',
      'Wiederkehrende Talking Points werden über verschiedene Sprecher hinweg verwendet',
      'Verbindung zu mindestens einem aktiv laufenden formellen Vorhaben',
    ],
  },
  'hotness-hoch': {
    title: 'Diskurs „stark"',
    short: 'Klar präsent, aber nicht dominant.',
    long: 'Ein „starker" Diskurs taucht in mehreren Formaten auf, ohne andere Themen zu verdrängen.',
  },
  'hotness-mittel': {
    title: 'Diskurs „mittel"',
    short: 'Konstant vertreten, ohne Spitzen.',
    long: 'Der Diskurs existiert, wird aber gerade nicht besonders zugespitzt.',
  },
  'tier-1': {
    title: 'Tier 1 — Primärquelle',
    short: 'Drucksachen, Protokolle, Urteile, offizielle Pressemitteilungen.',
    long: 'Tier 1 sind direkte Originalquellen ohne Vermittlung. Bei Konflikten gewinnt diese Stufe immer.',
    example: 'Bundestags-Drucksache, BVerfG-Urteil, BMAS-Pressemitteilung, Plenarprotokoll, EU-Ratsdokument.',
  },
  'tier-2': {
    title: 'Tier 2 — Parteien & Verbände',
    short: 'Stellungnahmen organisierter Akteure.',
    long: 'Tier 2 enthält Positionierungen, die wir als solche kennzeichnen — keine Tatsachen-Belege, sondern verlautbarte Haltungen.',
    example: 'SPD-Pressemitteilung, BDI-Positionspapier, DGB-Stellungnahme.',
  },
  'tier-3': {
    title: 'Tier 3 — Medien',
    short: 'Berichterstattung als Kontext, nicht als Beleg.',
    long: 'Tier-3-Quellen liefern Hintergrund und Reportage. Wir nutzen sie für Kontextualisierung, aber Tatsachen-Belege ziehen wir nicht aus Tier 3.',
    example: 'dpa-Bericht, Tagesschau, FAZ, Spiegel.',
  },
  'tier-4': {
    title: 'Tier 4 — Direktkommunikation',
    short: 'Offizielle Social-Media-Accounts.',
    long: 'Direkt-Kommunikation von Politiker:innen und Institutionen über soziale Medien — relevant, aber nicht als Primärbeleg.',
  },
  'position-pro': {
    title: 'Position „Pro"',
    short: 'Trägt das Vorhaben aktiv mit.',
    long: 'Wir setzen „Pro", wenn ein Akteur das Vorhaben in mindestens zwei dokumentierten Statements ausdrücklich unterstützt — direkt oder durch Abstimmungsverhalten.',
  },
  'position-contra': {
    title: 'Position „Contra"',
    short: 'Lehnt das Vorhaben ausdrücklich ab.',
    long: 'Akteure, die in mindestens zwei dokumentierten Statements gegen das Vorhaben gestimmt oder argumentiert haben.',
  },
  'position-mixed': {
    title: 'Position „Mixed"',
    short: 'Trägt mit Vorbehalten oder mit Kompromiss-Forderungen.',
    long: 'Mixed steht für: Akteur unterstützt grundsätzlich, fordert aber substantielle Änderungen, oder die Position hat sich im Verfahren geändert.',
  },
  'position-neutral': {
    title: 'Position „Neutral"',
    short: 'Keine ausdrückliche Positionierung.',
    long: 'Akteur hat sich bisher nicht öffentlich festgelegt oder vermeidet aktiv eine Stellungnahme.',
  },
  'aktivitaet-hoch': {
    title: 'Aktivität „hoch"',
    short: 'Mehr als 5 öffentliche Auftritte/Statements in den letzten 7 Tagen.',
    long: 'Wir messen Aktivität an dokumentierten öffentlichen Aussagen, Plenar-Wortmeldungen, Pressemitteilungen und Statements in den letzten 7 Tagen.',
  },
  'aktivitaet-mittel': {
    title: 'Aktivität „mittel"',
    short: '2–5 öffentliche Auftritte in den letzten 7 Tagen.',
    long: 'Normalniveau für Akteure, die in mehreren Themen aktiv sind.',
  },
  'empfehlung-gut-recherchiert': {
    title: 'Empfehlung „Gut recherchiert"',
    short: 'Quellen werden konsequent benannt, mehrere Perspektiven vertreten.',
    long: 'Diese Einstufung vergeben wir, wenn die analysierte Quelle Belege durchgehend nennt, mehrere Lager zu Wort kommen lässt und keine groben Sachfehler enthält.',
    criteria: [
      'Quellenangabe bei mindestens 80% der Tatsachenbehauptungen',
      'Mindestens zwei substantiell verschiedene Perspektiven vertreten',
      'Keine als „bestritten" oder „unbelegt" markierten Aussagen über 1/3 der Behauptungen',
    ],
  },
  'empfehlung-hoertenswert': {
    title: 'Empfehlung „Hörens-/Lesenswert"',
    short: 'Gute Aufbereitung, aber mit erkennbarem Schwerpunkt.',
    long: 'Lohnt sich, kann aber eine bestimmte Perspektive in den Vordergrund rücken. Wer den Frame kennt, profitiert.',
  },
  'empfehlung-oberflaechlich': {
    title: 'Empfehlung „Oberflächlich"',
    short: 'Themen werden gestreift, ohne Tiefe.',
    long: 'Die Quelle nennt Begriffe, geht aber selten unter die Oberfläche. Zum Schnellüberblick nutzbar, nicht zum Verstehen.',
  },
  'empfehlung-mit-vorsicht': {
    title: 'Empfehlung „Mit Vorsicht"',
    short: 'Mehrere Falschbehauptungen bleiben unwidersprochen.',
    long: 'Wir vergeben das, wenn substantielle Behauptungen als „bestritten" oder „unbelegt" zu markieren waren und in der Sendung/im Artikel nicht widersprochen wurde.',
    limits: [
      'Diese Einstufung bezieht sich auf die konkrete Quelle, nicht auf einen ganzen Sender oder ein Format',
      'Eine als „mit Vorsicht" markierte Quelle kann andere Themen gut behandelt haben',
    ],
  },
  'auswahl-topics': {
    title: 'Wie wir Topics auswählen',
    short: 'Aktive Verfahren, dokumentierte Quellen, breite Wirkung.',
    long: 'Ein Vorhaben wird Topic, wenn es eine offizielle Verfahrensstufe erreicht hat (Eckpunkte, Kabinett, Lesung, Urteil) und Tier-1-Quellen bietet. Wir bilden bewusst nicht jeden Antrag ab.',
    criteria: [
      'Existierende oder verbindliche Verfahrensstufe',
      'Mindestens eine Tier-1-Quelle zugänglich',
      'Direkte Auswirkungen auf erkennbare Bevölkerungsgruppen oder Institutionen',
    ],
    limits: [
      'Themen mit hoher gesellschaftlicher Relevanz, aber ohne formelles Verfahren landen unter „Diskurs", nicht hier',
      'Wir können nicht alle Bundesländer und Kommunalebenen abdecken — unser Fokus ist Bund + EU + ausgewählte Länder-Schwerpunkte',
    ],
  },
  'auswahl-diskurse': {
    title: 'Wie wir Diskurse auswählen',
    short: 'Themen, die in Medien debattiert, aber nicht durch ein Verfahren strukturiert sind.',
    long: 'Diskurse erfassen wir, wenn sie in mindestens zwei großen Formaten (Talkshow, Podcast, Leitartikel) in einer Woche behandelt werden und kein eindeutiges formelles Vorhaben dahintersteht.',
    limits: [
      'Diskurs-Themen sind redaktioneller — wir wählen Lager und Begriffe aus',
      'Wir bemühen uns um mindestens drei Lager pro Diskurs, manchmal gibt es mehr',
    ],
  },
  'auswahl-politiker': {
    title: 'Wie wir Politiker:innen-Profile auswählen',
    short: 'Personen mit messbarem Einfluss auf aktive Vorhaben.',
    long: 'Profile gibt es vorrangig für Berichterstatter:innen, Fraktionsspitzen und Personen, die in unseren Topics direkt vorkommen. Wir bauen Profile nicht für alle Abgeordneten.',
    limits: [
      'Aktuell ~3 Profile als Beispiel; in einer Vollversion automatisch alle 736 Abgeordnete',
      'Bei Personen-Beschreibungen markieren wir Selbstbeschreibung und Fremdbeschreibung getrennt',
    ],
  },
  'pipeline': {
    title: 'Wer schreibt das hier?',
    short: 'Eine KI-Pipeline. Keine Redaktion.',
    long: 'Status-Sätze, Zusammenfassungen, Talking-Point-Klassifikationen werden automatisch erzeugt. Eine Aussage erscheint nur, wenn sie auf eine konkrete Quelle zurückführbar ist. Auswahl- und Strukturentscheidungen treffen Algorithmen — wir machen sie hier sichtbar.',
    limits: [
      'KI-Pipelines machen Fehler — bitte melde sie über „Fehler oder Lücke melden"',
      'Auswahl-Kriterien sind algorithmisch und können einen blinden Fleck haben',
      'Wir veröffentlichen keine Pipeline-Quellcode, aber dokumentieren Kriterien hier',
    ],
  },
  'bias': {
    title: 'Wo wir Schlagseite haben können',
    short: 'Auswahl ist nie neutral — hier was wir wissen.',
    long: 'POLITclarity hat strukturelle Tendenzen, die wir offenlegen, statt zu leugnen:',
    criteria: [
      'Tier-Hierarchie bevorzugt institutionalisierte Stimmen über Bewegungen/Initiativen',
      'Schnellere Erfassung deutscher Bundestags-Vorgänge als kommunaler Politik',
      'EU-Themen sind weniger granular abgedeckt als Bund',
      'Sprachfokus Deutsch — Originalquellen in anderen Sprachen werden verzögert erfasst',
      'Auswahl von Diskurs-Lagern ist redaktioneller als formale Topics',
    ],
  },
  'urgency-realtime': {
    title: 'Echtzeit-Klasse',
    short: 'Wird alle 2–5 Minuten geprüft.',
    long: 'Die schnellste Aktualitätsklasse — für Plenarabstimmungen, Wahlauszählungen, Urteilsverkündungen.',
    example: 'Laufende Bundestags-Abstimmung, Wahltag-Auszählung, BVerfG-Urteilsverkündung.',
  },
  'urgency-breaking': {
    title: 'Akut-Klasse',
    short: 'Stündliche Aktualisierung, hohe Priorität.',
    long: 'Vorhaben in schneller Bewegung — frische Urteile, Rücktritte, Vermittlungsausschuss-Anrufungen.',
  },
  'urgency-active': {
    title: 'Aktive Vorhaben',
    short: 'Alle 4–6 Stunden geprüft.',
    long: 'Laufende Gesetzgebungsverfahren, EU-Trilog, Themen mit konkreten Verfahrensstufen in der nächsten Woche.',
  },
  'urgency-regular': {
    title: 'Regulär',
    short: 'Tägliche Routine-Prüfung.',
    long: 'Mittelfristige Vorhaben, Personalien-Verfahren ohne unmittelbare Termine.',
  },
  'urgency-background': {
    title: 'Hintergrund',
    short: 'Wöchentliche Prüfung.',
    long: 'Stabile Themen — Reden die bereits gehalten wurden, langfristige Programme, historische Einordnungen.',
  },
  'freshness-section': {
    title: 'Frische pro Sektion',
    short: 'Jede Sektion kann unterschiedlich aktuell sein.',
    long: 'Status-Sätze sind in „aktiven" Themen meist sehr frisch, Hintergrund kann älter sein — er ändert sich seltener. Wir markieren das pro Sektion mit einem Farbpunkt: grün = frisch, gelb = alternd, rot = veraltet.',
    criteria: [
      'Grün: jünger als die Hälfte des Prüfintervalls',
      'Gelb: zwischen Hälfte und vollem Intervall',
      'Rot: älter als das Prüfintervall — hier könnten neue Informationen fehlen',
    ],
  },
  'freshness-source': {
    title: 'Quellen-Verifikation',
    short: 'Wann wir die Quelle zuletzt gegen das Original geprüft haben.',
    long: 'Quellen wie Pressemitteilungen oder Drucksachen werden in unterschiedlichen Intervallen erneut gegen das Original abgeglichen, um Edits, Korrekturen oder Rückzüge zu erkennen. Wir zeigen, wann das zuletzt passiert ist und was das Ziel-Intervall ist.',
  },
  'datagaps': {
    title: 'Was wir nicht wissen',
    short: 'Lücken machen wir sichtbar.',
    long: 'Wenn wir Fragen offen lassen müssen, weil Quellen fehlen, sehen wir das nicht als Makel, sondern markieren es. So weißt du, wo noch Unsicherheit besteht.',
  },
};
