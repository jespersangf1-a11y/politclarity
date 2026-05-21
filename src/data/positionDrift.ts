import type { DriftPoint } from '@/components/actor/PositionDriftChart';

export interface DriftSeries {
  topic: string;
  points: DriftPoint[];
}

export const driftDataByActor: Record<string, DriftSeries[]> = {
  spd: [
    {
      topic: 'Bürgergeld',
      points: [
        { date: 'Q4/24', position: 0.9, note: '' },
        { date: 'Q1/25', position: 0.8, note: '' },
        { date: 'Q3/25', position: 0.6, note: '' },
        { date: 'Q4/25', position: 0.5, note: '' },
        { date: 'Q1/26', position: 0.4, note: 'Kompromiss bei Sanktionen mitgetragen' },
        { date: 'Apr 26', position: 0.5, note: 'Reform mit Verschärfungen verabschiedet' },
      ],
    },
    {
      topic: 'Migration',
      points: [
        { date: 'Q4/24', position: 0.4, note: '' },
        { date: 'Q1/25', position: 0.2, note: '' },
        { date: 'Q3/25', position: 0.0, note: '' },
        { date: 'Q1/26', position: -0.2, note: 'Verteilungsreform-Vorschlag' },
        { date: 'Apr 26', position: -0.1, note: 'pragmatischer Mittelkurs' },
      ],
    },
  ],
  cdu: [
    {
      topic: 'Bürgergeld',
      points: [
        { date: 'Q4/24', position: -0.5, note: '' },
        { date: 'Q1/25', position: -0.7, note: '' },
        { date: 'Q3/25', position: -0.8, note: '' },
        { date: 'Q1/26', position: -0.7, note: '' },
        { date: 'Apr 26', position: -0.6, note: 'Drohung mit Vermittlungsausschuss' },
      ],
    },
    {
      topic: 'Heizungsgesetz',
      points: [
        { date: 'Q3/24', position: -0.9, note: '' },
        { date: 'Q1/25', position: -0.6, note: '' },
        { date: 'Q3/25', position: -0.4, note: '' },
        { date: 'Q1/26', position: -0.2, note: '' },
        { date: 'Apr 26', position: 0.2, note: 'unterstützt Lockerungen' },
      ],
    },
  ],
  gruene: [
    {
      topic: 'Heizungsgesetz',
      points: [
        { date: 'Q3/24', position: 0.9, note: '' },
        { date: 'Q1/25', position: 0.8, note: '' },
        { date: 'Q3/25', position: 0.7, note: '' },
        { date: 'Q1/26', position: 0.5, note: '' },
        { date: 'Apr 26', position: 0.3, note: 'Klimaziele in Gefahr' },
      ],
    },
  ],
};
