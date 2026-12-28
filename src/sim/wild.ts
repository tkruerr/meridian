// Fast menschenleeres Land zählt weniger: Grönland hat viertausend Felder und kaum Einwohner. Wer Dänemark besiegt, wirkte dadurch so bedrohlich,
// als hätte er sein Reich verzwanzigfacht, und zahlte für die Verwaltung von Eis die Hälfte seines Einkommens. Ohne Zufallsstrom.

import type { GameState } from './types';
import { coreCount, heldCells } from './state';

/** Unter diesem Anteil an der mittleren Besiedlung der Welt gilt ein Land als leer; kleine Inseln bleiben, was sie sind. */
export const WILD_DENSE = 0.065, WILD_CELLS = 150;

/** Einmal je Partie festhalten, welches Land leer ist: Bomben und neue Städte ändern später nichts daran. */
export function noteWild(s: GameState): void {
  if (!s.cities || s.wild) return;
  const n = s.countries.length, pop = new Float64Array(n);
  let all = 0, cells = 0;
  for (let k = 0; k < s.landCells.length; k++) { const i = s.landCells[k], c = s.core[i]; if (c < n) { pop[c] += s.pop[i]; all += s.pop[i]; cells++; } }
  s.wild = [];
  for (let c = 0; c < n; c++) {
    const size = coreCount(s, c), dense = pop[c] / Math.max(1, size) / Math.max(1e-9, all / Math.max(1, cells) * WILD_DENSE);
    if (size >= WILD_CELLS && dense < 1) s.wild.push([c, Math.round(dense ** 3 * 1000) / 1000]);
  }
}
/** Was ein Feld aus dem Kernland von `core` für einen Eroberer zählt, 0 bis 1. */
export const cellWeight = (s: GameState, core: number): number => s.wild?.find((x) => x[0] === core)?.[1] ?? 1;
/** So viele Felder in der Hand von `c` zählen nicht, weil dort kaum jemand lebt. Das eigene Kernland zählt immer. */
export function emptyCells(s: GameState, c: number): number {
  if (!s.wild?.length) return 0;
  const held = heldCells(s), n = s.countries.length;
  return s.wild.reduce((v, [k, w]) => v + (k === c ? 0 : (1 - w) * held[k * n + c]), 0);
}
