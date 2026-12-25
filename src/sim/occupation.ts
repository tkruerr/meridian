// Besatzungspolitik: Wie behandelt ein Reich erobertes Land? Ausbeuten bringt sofort Gold, aber Unruhe und keinen
// Fortschritt; Ansiedeln kostet Einkommen und macht das Land schneller zum eigenen; Selbstverwaltung hält es ruhig.
// Im Frieden wächst auch abgetretenes Land lebender Nachbarn langsam ins Reich hinein (settled je Zelle, 0…SETTLED).

import { inRole, MEETING_SPEED } from './role';
import { NONE as NO_ONE, type GameState, type OccId } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

export const SETTLED = 240; // voll eingelebt: bei normaler Politik nach fünf Jahren Frieden
export const SETTLED_INCOME = 0.4; // so viel Einkommen kommt durch Einleben zur Hälfte der Besatzung hinzu
export const SETTLE_INTERVAL = 30, OCC_DAYS = 180;
export const OCC: Record<OccId, { income: number; speed: number; stab: number; revolt: number }> = {
  normal: { income: 1, speed: 4, stab: 0, revolt: 1 },
  harsh: { income: 1.35, speed: 0, stab: -12, revolt: 1.6 },
  settle: { income: 0.75, speed: 10, stab: 0, revolt: 0.9 },
  autonomy: { income: 0.85, speed: 2, stab: 8, revolt: 0.4 },
};
export const OCC_IDS = Object.keys(OCC) as OccId[];
export const occOf = (s: GameState, c: number) => OCC[s.countries[c].occ ?? 'normal'];

/** Anteil fremden Bodens am Reich (0…1), eingegliedertes Land untergegangener Länder nur, solange es sich noch einlebt. */
export const foreignShare = (s: GameState, c: number): number => (s.stats[c].occupied + (s.stats[c].integrating ?? 0)) / Math.max(1, s.stats[c].cells);
export const occStab = (s: GameState, c: number): number => (s.cities ? occOf(s, c).stab * Math.min(1, 2 * foreignShare(s, c)) : 0);

export function setOcc(s: GameState, c: number, id: OccId): boolean {
  const k = s.countries[c];
  if (!s.cities || !(id in OCC) || (k.occ ?? 'normal') === id || (k.nextOcc ?? 0) > s.day) return false;
  if (id === 'normal') delete k.occ; else k.occ = id;
  k.nextOcc = s.day + OCC_DAYS;
  return true;
}

/** Durchschnittlicher Fortschritt des besetzten Landes (0…1) für die Anzeige. */
export function settledShare(s: GameState, c: number): { cells: number; done: number } {
  let n = 0, sum = 0;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], o = s.core[i];
    if (s.owner[i] !== c || o === c || o === NONE || !s.countries[o].alive) continue;
    n++; sum += s.settled?.[i] ?? 0;
  }
  return { cells: n, done: n ? sum / n / SETTLED : 0 };
}

export function settleStep(s: GameState): void {
  if (s.day % SETTLE_INTERVAL !== 15) return;
  const n = s.countries.length, step = new Uint8Array(n);
  for (const c of s.countries) {
    if (!c.alive) continue;
    if (c.id !== s.player) aiOcc(s, c.id);
    step[c.id] = occOf(s, c.id).speed;
  }
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], o = s.owner[i], c = s.core[i];
    if (o === c || o === NONE || c === NONE || !s.countries[c].alive) continue;
    if (s.warMatrix[o * n + c]) continue; // umkämpftes Land lebt sich nicht ein
    s.settled ??= new Uint8Array(s.W * s.H);
    s.settled[i] = Math.min(SETTLED, s.settled[i] + step[o] + (inRole(s, o, i, 'meeting') ? MEETING_SPEED : 0));
  }
}

/** Die KI beruhigt, wenn es gärt, siedelt an, wenn sie es sich leisten kann, und presst in der Not Gold heraus. */
function aiOcc(s: GameState, id: number): void {
  const k = s.countries[id], st = s.stats[id];
  if ((k.nextOcc ?? 0) > s.day || foreignShare(s, id) < 0.05) return;
  const want: OccId = (k.stab ?? 60) < 40 ? 'autonomy' : k.treasury < 0 || st.upkeep > st.income * 1.1 ? 'harsh' : k.treasury > st.income * 60 ? 'settle' : 'normal';
  setOcc(s, id, want);
}
