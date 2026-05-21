export interface MediumProfile {
  id: string;
  name: string;
  type: 'tageszeitung' | 'wochenmagazin' | 'oeffentlich-rechtlich' | 'online' | 'private-tv';
  // -1 ... +1 (links–rechts) and reliability 0..1
  axisH: number;
  axisV: number;
  reliability: number;
  description: string;
  ownership: string;
}

export const medienprofile: MediumProfile[] = [
  { id: 'taz', name: 'taz', type: 'tageszeitung', axisH: -0.7, axisV: 0.7, reliability: 0.8, description: 'Linke bis links-libertäre Tageszeitung mit genossenschaftlicher Eigentümerstruktur.', ownership: 'taz Verlagsgenossenschaft eG' },
  { id: 'sz', name: 'Süddeutsche Zeitung', type: 'tageszeitung', axisH: -0.2, axisV: 0.5, reliability: 0.85, description: 'Liberale, links der Mitte einzuordnende überregionale Tageszeitung.', ownership: 'Südwestdeutsche Medienholding' },
  { id: 'zeit', name: 'Die Zeit', type: 'wochenmagazin', axisH: -0.1, axisV: 0.4, reliability: 0.85, description: 'Liberales Wochenmagazin mit weitem Meinungsspektrum.', ownership: 'Holtzbrinck Publishing Group' },
  { id: 'spiegel', name: 'Der Spiegel', type: 'wochenmagazin', axisH: -0.15, axisV: 0.3, reliability: 0.8, description: 'Investigatives Wochenmagazin, Mitte-links einzuordnen.', ownership: 'Mitarbeiter KG · Spiegel-Verlag' },
  { id: 'faz', name: 'FAZ', type: 'tageszeitung', axisH: 0.4, axisV: 0.5, reliability: 0.85, description: 'Konservativ-liberale Tageszeitung mit wirtschaftspolitischem Schwerpunkt.', ownership: 'FAZIT-Stiftung' },
  { id: 'welt', name: 'Welt', type: 'tageszeitung', axisH: 0.5, axisV: 0.2, reliability: 0.7, description: 'Konservative Tageszeitung im Axel-Springer-Konzern.', ownership: 'Axel Springer SE' },
  { id: 'bild', name: 'Bild', type: 'tageszeitung', axisH: 0.4, axisV: -0.4, reliability: 0.45, description: 'Boulevardzeitung mit hoher Reichweite, oft polarisierend.', ownership: 'Axel Springer SE' },
  { id: 'tagesschau', name: 'tagesschau', type: 'oeffentlich-rechtlich', axisH: 0.0, axisV: 0.6, reliability: 0.9, description: 'Öffentlich-rechtliche Hauptnachrichten der ARD.', ownership: 'ARD (öffentlich-rechtlich)' },
  { id: 'deutschlandfunk', name: 'Deutschlandfunk', type: 'oeffentlich-rechtlich', axisH: -0.05, axisV: 0.7, reliability: 0.9, description: 'Öffentlich-rechtliches Informationsradio.', ownership: 'Deutschlandradio' },
  { id: 'rtl-aktuell', name: 'RTL Aktuell', type: 'private-tv', axisH: 0.05, axisV: 0.0, reliability: 0.65, description: 'Private TV-Hauptnachrichten.', ownership: 'RTL Group' },
  { id: 'tichys', name: 'Tichys Einblick', type: 'online', axisH: 0.8, axisV: -0.4, reliability: 0.3, description: 'Stark wirtschaftsliberale bis rechtskonservative Plattform.', ownership: 'Tichys Einblick GmbH' },
  { id: 'jw', name: 'junge Welt', type: 'tageszeitung', axisH: -0.85, axisV: -0.1, reliability: 0.4, description: 'Marxistisch-linke Tageszeitung.', ownership: 'Verlag 8. Mai' },
];
