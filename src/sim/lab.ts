// Durchbrüche: Ist der Technologiebaum ausgeforscht, hören die Labore nicht auf. Sie schlagen drei Ideen vor, je eine fürs Heer,
// für den Wohlstand und fürs Volk; jede hat auch einen Preis. Sind die Ideen eines Bereichs verbraucht,
// folgen dort kleine Verbesserungen ohne Ende. Jeder Durchbruch dauert länger als der letzte. Bots wählen selbst.

import type { AiParams } from './ai-params';
import { fxValue } from './ai-economy';
import { LAB_BY_ID, LABS, TECHS, type LabField } from './techtree';
import type { GameState } from './types';

export const LAB_BASE = 1100, LAB_STEP = 0.15; // so viel teurer wird jeder weitere Durchbruch
const FIELDS: readonly LabField[] = ['war', 'wealth', 'people'];

const labs = (s: GameState, c: number): string[] => s.countries[c].labs ?? [];
export const treeDone = (s: GameState, c: number): boolean => (s.countries[c].techs?.length ?? 0) >= TECHS.length;
export const labCost = (s: GameState, c: number): number => LAB_BASE * (1 + LAB_STEP * labs(s, c).length);
/** Was die Labore gerade vorschlagen: aus jedem Bereich eine Idee, die sich nach jedem Durchbruch ändert. */
export function labOffer(s: GameState, c: number): string[] {
  if (!s.cities || !treeDone(s, c)) return [];
  const had = labs(s, c);
  return FIELDS.flatMap((f, k) => { const list = LABS.filter((x) => x.field === f && !x.again && !had.includes(x.id)); return [list.length ? list[(c * 7 + k * 3 + had.length * 2) % list.length].id : LABS.find((x) => x.field === f && x.again)!.id]; });
}
export const labOpen = (s: GameState): boolean => s.player >= 0 && s.countries[s.player].alive && !s.exile && !s.countries[s.player].research && labOffer(s, s.player).length > 0;
export function startLab(s: GameState, c: number, id: string): boolean {
  const k = s.countries[c];
  if (k.research || !labOffer(s, c).includes(id)) return false;
  const total = labCost(s, c);
  k.research = { id, total, left: total };
  return true;
}
/** Der wertvollste Vorschlag nach den Maßstäben der KI. */
export function bestLab(s: GameState, c: number, p: AiParams, war: number): string | undefined {
  return labOffer(s, c).sort((a, b) => fxValue(LAB_BY_ID[b].fx, p, war) - fxValue(LAB_BY_ID[a].fx, p, war))[0];
}
