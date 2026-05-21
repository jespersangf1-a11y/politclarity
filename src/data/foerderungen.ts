export interface Foerderung {
  id: string;
  title: string;
  programLabel: string;
  beneficiary: string;
  amount: string;
  status: 'aktiv' | 'beschlossen' | 'beantragt' | 'auslaufend';
  startDate?: string;
  endDate?: string;
  description: string;
  topicId?: string;
  source: string;
}

export const foerderungen: Foerderung[] = [
  {
    id: 'industriestrombrücke',
    title: 'Industriestrompreis-Brücke',
    programLabel: 'BMWK · Industrie',
    beneficiary: 'Energieintensive Industrie',
    amount: 'bis 2,8 Mrd. €/Jahr',
    status: 'aktiv',
    startDate: '01/2025',
    endDate: '12/2027',
    description: 'Übergangsregelung zur Senkung des Industriestrompreises für stromintensive Branchen mit international vergleichbaren Konkurrenzsituationen.',
    source: 'BMWK-Förderbescheid 11/2024',
  },
  {
    id: 'wasserstoffimport',
    title: 'Wasserstoff-Importförderung',
    programLabel: 'BMWK · Energie',
    beneficiary: 'Stahl-, Chemie-, Glasindustrie',
    amount: '900 Mio. € · 2026',
    status: 'beschlossen',
    startDate: '06/2026',
    description: 'Förderung von langfristigen Bezugsverträgen für grünen Wasserstoff aus Norwegen und den Niederlanden.',
    topicId: 'rede-energiewende',
    source: 'Bundesanzeiger 04/2026',
  },
  {
    id: 'kommunaler-anpassungsfonds',
    title: 'Kommunaler Anpassungsfonds',
    programLabel: 'BMUV · Klimaanpassung',
    beneficiary: 'Kommunen',
    amount: '500 Mio. € · 2026',
    status: 'beantragt',
    description: 'Mittel für Hochwasserschutz, Hitzeaktionspläne und Stadtbegrünung. Verteilung folgt nach Bevölkerungsschlüssel und Risikogebieten.',
    topicId: 'klimaurteil',
    source: 'Eckpunktepapier BMUV 04/2026',
  },
  {
    id: 'job-coaching',
    title: 'Job-Coaching nach Bürgergeld-Reform',
    programLabel: 'BMAS · Arbeit',
    beneficiary: 'Bürgergeld-Empfangende',
    amount: '800 Mio. €/Jahr',
    status: 'beschlossen',
    startDate: '07/2026',
    description: 'Aufstockung der Vermittlungsbudgets in Jobcentern, insbesondere für 1:1-Coaching unter 25-Jähriger.',
    topicId: 'buergergeld',
    source: 'BMAS-Pressemitteilung 17.04.2026',
  },
  {
    id: 'eu-green-deal-de',
    title: 'EU-Green-Deal: deutsche Kofinanzierung',
    programLabel: 'BMWK · EU',
    beneficiary: 'KMU mit Klimaprojekten',
    amount: '1,2 Mrd. € · 2026',
    status: 'auslaufend',
    endDate: '12/2026',
    description: 'Nationale Kofinanzierung von EU-Förderlinien für Klimainvestitionen kleiner und mittlerer Unternehmen. Programm läuft Ende 2026 aus.',
    source: 'Förderdatenbank des Bundes',
  },
];
