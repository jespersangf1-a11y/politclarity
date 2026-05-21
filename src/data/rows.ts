import { Row, ActorRow } from './types';

export const rows: Row[] = [
  {
    id: 'gesetzgebung',
    icon: 'doc',
    label: 'Gesetzgebung',
    layout: 'feat',
    hero: 'buergergeld',
    stack: ['heizungsgesetz', 'eu-lieferkette'],
  },
  {
    id: 'reden',
    icon: 'speech',
    label: 'Reden & Positionierungen',
    layout: 'feat-quote',
    hero: 'rede-energiewende',
    stack: ['rede-migration', 'rede-polizeigesetz'],
  },
  {
    id: 'urteile',
    icon: 'court',
    label: 'Urteile & Verfahren',
    layout: 'two',
    items: ['klimaurteil', 'eugh-vorrat'],
    fristMap: {
      'klimaurteil': { pct: 6, l: 'Urteil April', r: 'Frist Q3 2026', muted: false },
      'eugh-vorrat': { pct: 35, l: 'Verfahren läuft', r: 'Urteil Sommer', muted: true },
    },
  },
  {
    id: 'personalien',
    icon: 'user',
    label: 'Personalien',
    layout: 'three',
    items: ['helena-reuter', 'thomas-berg', 'maria-klein'],
  },
  {
    id: 'wahlen',
    icon: 'ballot',
    label: 'Wahlen & Abstimmungen',
    layout: 'quad',
    items: ['ltw-sh', 'afd-verbot', 'tempelhof', 'eu-direktwahl'],
  },
  {
    id: 'internationales',
    icon: 'globe',
    label: 'Internationales & Diplomatie',
    layout: 'feat-intl',
    hero: 'verteidigungsgipfel',
    stack: ['mercosur', 'cop-vorbereitung'],
  },
];

export const actorRows: ActorRow[] = [
  { id: 'aktivste', label: 'Aktivste heute', items: ['bundesregierung', 'spd', 'cdu', 'eu-kommission'] },
  { id: 'parteien', label: 'Parteien', items: ['spd', 'cdu', 'gruene'] },
  { id: 'ministerien', label: 'Ministerien', items: ['bmas', 'bmwk', 'bmwsb'] },
  { id: 'institutionen', label: 'Institutionen', items: ['bverfg', 'eugh', 'eu-kommission', 'eu-parlament'] },
];
