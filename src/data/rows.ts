import { Row, ActorRow } from './types';

// Die Übersichts-Rows definieren nur noch Layout-Slots pro Typ — keine
// hardcoded Topic-IDs. ThemenView füllt die Slots zur Laufzeit aus den
// Live-Backend-Daten (sortiert nach Aktualität pro Typ). Wenn für einen Typ
// keine Live-Topics verfügbar sind, wird die Row übersprungen.

export const rows: Row[] = [
  { id: 'gesetzgebung', icon: 'doc', label: 'Gesetzgebung', layout: 'feat',
    hero: '', stack: ['', ''] },
  { id: 'reden', icon: 'speech', label: 'Reden & Positionierungen', layout: 'feat-quote',
    hero: '', stack: ['', ''] },
  { id: 'urteile', icon: 'court', label: 'Urteile & Verfahren', layout: 'two',
    items: ['', ''],
    fristMap: {} },
  { id: 'personalien', icon: 'user', label: 'Personalien', layout: 'three',
    items: ['', '', ''] },
  { id: 'wahlen', icon: 'ballot', label: 'Wahlen & Abstimmungen', layout: 'quad',
    items: ['', '', '', ''] },
  { id: 'internationales', icon: 'globe', label: 'Internationales & Diplomatie', layout: 'feat-intl',
    hero: '', stack: ['', ''] },
];

// Akteure: Slot-Typ basiert. Aktuelle Mitglieder werden vom Backend gezogen.
export const actorRows: ActorRow[] = [
  { id: 'parteien', label: 'Parteien', items: [] },
  { id: 'ministerien', label: 'Ministerien', items: [] },
  { id: 'institutionen', label: 'Institutionen', items: [] },
];
