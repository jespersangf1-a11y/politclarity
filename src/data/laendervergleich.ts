export interface LandData {
  code: string;
  flag: string;
  name: string;
  value: string;
  detail: string;
  source: string;
}

export interface CountryComparison {
  topic: string;
  topicId?: string;
  question: string;
  laender: LandData[];
}

export const laendervergleiche: CountryComparison[] = [
  {
    topic: 'Bürgergeld',
    topicId: 'buergergeld',
    question: 'Wie hoch ist die Mindestabsicherung im EU-Vergleich?',
    laender: [
      { code: 'de', flag: 'DE', name: 'Deutschland', value: '563 €/Monat', detail: 'Bürgergeld-Regelsatz 2026 für Alleinstehende, ohne Wohnkosten.', source: 'BMAS, Stand 04/2026' },
      { code: 'fr', flag: 'FR', name: 'Frankreich', value: '635 €/Monat', detail: 'Revenu de Solidarité Active für Alleinstehende, ohne Logementhilfe.', source: 'CAF, Stand 04/2026' },
      { code: 'at', flag: 'AT', name: 'Österreich', value: '1.156 €/Monat', detail: 'Sozialhilfe-Mindestsatz 2026, einschließlich pauschaler Wohnkosten.', source: 'Sozialministerium AT' },
      { code: 'nl', flag: 'NL', name: 'Niederlande', value: '1.371 €/Monat', detail: 'Bijstand für Alleinstehende über 21, einschließlich Wohnkostenzuschuss.', source: 'Rijksoverheid' },
      { code: 'pl', flag: 'PL', name: 'Polen', value: '~180 €/Monat', detail: 'Świadczenie dla osób ubogich, deutlich niedriger, ergänzt durch Familienleistungen.', source: 'MRiPS PL' },
    ],
  },
  {
    topic: 'EU-Lieferkette',
    topicId: 'eu-lieferkette',
    question: 'Wie streng sind nationale Lieferkettengesetze?',
    laender: [
      { code: 'de', flag: 'DE', name: 'Deutschland', value: 'ab 1.000 MA', detail: 'Lieferkettensorgfaltspflichtengesetz seit 2024 für Unternehmen ab 1.000 Mitarbeitenden.', source: 'BMWK' },
      { code: 'fr', flag: 'FR', name: 'Frankreich', value: 'ab 5.000 MA', detail: 'Loi de vigilance, gilt seit 2017, geringere Schwellenwerte als DE.', source: 'Légifrance' },
      { code: 'no', flag: 'NO', name: 'Norwegen', value: 'ab 100 MA', detail: 'Åpenhetsloven, deutlich striktere Schwelle, weniger Sanktionen.', source: 'Forbrukertilsynet' },
      { code: 'eu', flag: 'EU', name: 'EU-Richtlinie', value: 'ab 500 MA', detail: 'Geplante Umsetzung 2027, harmonisiert nationale Vorgaben.', source: 'EU-Kommission' },
    ],
  },
  {
    topic: 'Klimaurteil',
    topicId: 'klimaurteil',
    question: 'Wie haben oberste Gerichte zur Anpassungspflicht entschieden?',
    laender: [
      { code: 'de', flag: 'DE', name: 'Deutschland', value: 'BVerfG 2026', detail: 'Anpassungspflicht aus Art. 20a GG; Frist Q3 2026.', source: 'BVerfG, 1 BvR 234/24' },
      { code: 'nl', flag: 'NL', name: 'Niederlande', value: 'Hoge Raad 2019', detail: 'Urgenda-Urteil verpflichtet Staat zu CO₂-Reduktion.', source: 'HR 19/00135' },
      { code: 'fr', flag: 'FR', name: 'Frankreich', value: 'CE 2021', detail: 'Conseil d\u2019État: Anpassungs- und Mitigationsmaßnahmen erforderlich.', source: 'Affaire du Siècle' },
      { code: 'be', flag: 'BE', name: 'Belgien', value: 'Cour d\u2019Appel 2023', detail: 'Föderalstaat zu konkreten Klimazielen verpflichtet.', source: 'Affaire Climat Belgique' },
    ],
  },
];
