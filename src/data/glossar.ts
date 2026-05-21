import { GlossarEntry } from './types';

export const glossar: GlossarEntry[] = [
  {
    term: 'Vermittlungsausschuss',
    category: 'verfahren',
    definition: 'Gemeinsames Gremium von Bundestag und Bundesrat (je 16 Mitglieder), das bei Streit zwischen den Kammern einen Kompromiss aushandelt. Wird angerufen, wenn der Bundesrat einem Gesetz nicht zustimmt oder Einspruch einlegt.',
    related: ['Bundesrat', 'Einspruchsgesetz'],
  },
  {
    term: 'Trilog',
    category: 'verfahren',
    definition: 'Informelle Verhandlungen zwischen Europäischer Kommission, Europäischem Parlament und Rat der EU, in denen Gesetzesvorschläge zwischen den drei Institutionen abgestimmt werden, bevor sie formal beschlossen werden.',
    related: ['EU-Kommission', 'EU-Parlament', 'EU-Rat'],
  },
  {
    term: 'Tier-1-Quelle',
    category: 'begriff',
    definition: 'Offizielle Primärquellen aus erster Hand: Plenarprotokolle, Pressemitteilungen der Regierung, Gerichtsurteile, EU-Dokumente. POLITclarity gewichtet diese Quellen am höchsten – bei Konflikten gewinnt Tier 1 gegen Tier 2 (Parteien) und Tier 3 (Medien).',
    related: ['Quellenkonsens'],
  },
  {
    term: 'Quellenkonsens',
    category: 'begriff',
    definition: 'Regel der POLITclarity-Pipeline: Eine faktische Aussage erscheint nur, wenn mindestens zwei unabhängige Quellen sie bestätigen oder eine Tier-1-Quelle alleine sie belegt. Widersprüche werden transparent dargestellt, nicht aufgelöst.',
  },
  {
    term: 'Bundesrat',
    category: 'institution',
    definition: 'Verfassungsorgan der Bundesrepublik, in dem die 16 Bundesländer durch ihre Regierungen vertreten sind. Wirkt an der Gesetzgebung mit; bei zustimmungspflichtigen Gesetzen kann er sie blockieren oder den Vermittlungsausschuss anrufen.',
    related: ['Vermittlungsausschuss'],
  },
  {
    term: 'BVerfG',
    category: 'institution',
    definition: 'Bundesverfassungsgericht in Karlsruhe, höchstes deutsches Gericht für Verfassungsfragen. Zwei Senate mit je acht Richtern, gewählt zur Hälfte vom Bundestag, zur Hälfte vom Bundesrat. Urteile sind bindend für alle anderen Gerichte.',
  },
  {
    term: 'EuGH',
    category: 'institution',
    definition: 'Gerichtshof der Europäischen Union in Luxemburg. Zuständig für die Auslegung des EU-Rechts und Streitigkeiten zwischen EU-Institutionen, Mitgliedsstaaten und Bürgerinnen.',
  },
  {
    term: 'Plenarprotokoll',
    category: 'begriff',
    definition: 'Wörtliches Protokoll einer Plenarsitzung des Bundestags oder Bundesrats. Tier-1-Quelle: zitierfähig im Wortlaut, mit Datum und Sitzungsnummer.',
  },
  {
    term: 'Verhältniswahl',
    category: 'begriff',
    definition: 'Wahlsystem, in dem Sitze proportional zum Stimmanteil verteilt werden. Bundestag und die meisten Landtage nutzen ein personalisiertes Verhältniswahlrecht (Erst- und Zweitstimme).',
  },
  {
    term: 'Einspruchsgesetz',
    category: 'recht',
    definition: 'Gesetz, dem der Bundesrat formal nicht zustimmen muss. Er kann Einspruch einlegen, der vom Bundestag mit absoluter Mehrheit zurückgewiesen werden kann.',
    related: ['Bundesrat', 'Vermittlungsausschuss'],
  },
  {
    term: 'Zustimmungsgesetz',
    category: 'recht',
    definition: 'Gesetz, das ohne ausdrückliche Zustimmung des Bundesrats nicht in Kraft treten kann. Betrifft v.a. Gesetze, die Länder-Belange berühren.',
    related: ['Bundesrat'],
  },
  {
    term: 'Lohnabstandsgebot',
    category: 'recht',
    definition: 'Politisch-rechtliches Prinzip, wonach das Einkommen aus Arbeit deutlich höher liegen soll als Sozialleistungen, um Arbeitsanreize zu wahren. Nicht im Grundgesetz verankert, wird aber in Sozialgesetzgebung berücksichtigt.',
  },
  {
    term: 'Existenzminimum',
    category: 'recht',
    definition: 'Vom Staat zu garantierende Mindestversorgung, die ein menschenwürdiges Dasein ermöglicht. Vom BVerfG aus Art. 1 Abs. 1 GG i.V.m. dem Sozialstaatsprinzip abgeleitet (BVerfGE 125, 175 – Hartz IV).',
  },
  {
    term: 'Klimabeschluss',
    category: 'recht',
    definition: 'Beschluss des BVerfG vom März 2021 (BVerfGE 157, 30), der das Bundes-Klimaschutzgesetz teilweise für verfassungswidrig erklärte und konkrete Reduktionspfade verlangt. Grundlage späterer Klima-Urteile.',
  },
  {
    term: 'Bundes-Klimaanpassungsgesetz',
    category: 'recht',
    definition: 'Im Juli 2023 verabschiedetes Bundesgesetz, das einen Rahmen für die Anpassung Deutschlands an die Folgen des Klimawandels schafft. Kommunen sind zur Erstellung von Anpassungskonzepten verpflichtet.',
  },
];

export const glossarMap: Record<string, GlossarEntry> = Object.fromEntries(
  glossar.map((e) => [e.term.toLowerCase(), e])
);
