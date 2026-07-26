import type { Row, Topic } from './types';

// Reine, RN-freie Slot-Fill-Logik für die Themen-Übersicht. Nimmt das
// Layout-Template (rows) und die flachen Live-Topics und füllt die Slots pro
// Typ, nach Aktualität (lastCheckedISO, neuestes zuerst) sortiert. Kurze Slots
// werden NIE mit "" aufgefüllt; Rows ohne passendes Live-Topic entfallen ganz.

export function pickByType(
  topics: Topic[],
  type: Topic['type'],
  n: number,
  exclude: Set<string>,
  jurisFilter: string
): string[] {
  const matching = topics
    .filter((t) => t.type === type && !exclude.has(t.id))
    .filter((t) => jurisFilter === 'alle' || t.jurisdiction === jurisFilter)
    .sort((a, b) => {
      const da = a.lastCheckedISO ? new Date(a.lastCheckedISO).getTime() : 0;
      const db = b.lastCheckedISO ? new Date(b.lastCheckedISO).getTime() : 0;
      return db - da;
    })
    .slice(0, n)
    .map((t) => t.id);
  matching.forEach((id) => exclude.add(id));
  return matching;
}

export function buildLiveRows(template: Row[], topics: Topic[], jurisFilter: string): Row[] {
  const used = new Set<string>();
  const result: Row[] = [];
  for (const row of template) {
    const type = row.id as Topic['type'];
    const heroNeeded = row.hero !== undefined ? 1 : 0;
    const stackNeeded = row.stack?.length || 0;
    const itemsNeeded = row.items?.length || 0;
    const total = heroNeeded + stackNeeded + itemsNeeded;
    const picks = pickByType(topics, type, total, used, jurisFilter);
    if (picks.length === 0) continue; // kein passendes Live-Topic → Row entfällt

    const next: Row = { ...row };
    let i = 0;
    if (heroNeeded) {
      next.hero = picks[i];
      i += 1;
    }
    if (stackNeeded) {
      const filled: string[] = [];
      for (let idx = 0; idx < stackNeeded; idx += 1) {
        const id = picks[i + idx];
        if (id !== undefined) filled.push(id);
      }
      next.stack = filled;
      i += stackNeeded;
    }
    if (itemsNeeded) {
      const filled: string[] = [];
      for (let idx = 0; idx < itemsNeeded; idx += 1) {
        const id = picks[i + idx];
        if (id !== undefined) filled.push(id);
      }
      next.items = filled;
    }
    result.push(next);
  }
  return result;
}
