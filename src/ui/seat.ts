// Welche Stadt für ein Land im Bild steht. Reine Rechnung ohne Browser.

import type { GameState } from '../sim';

/** Hauptstadt; ist sie verloren, die größte eigene Stadt, sonst die größte besetzte Stadt des Kernlandes. −1 ohne Stadt. */
export function seatOf(s: GameState, c: number): number {
  const all = s.cities ?? [], cap = s.countries[c]?.capital, i = all.findIndex((x) => x.cell === cap);
  if (i >= 0) return i;
  const big = (fits: (cell: number) => boolean) => all.reduce((b, x, j) => (fits(x.cell) && (b < 0 || x.pop > all[b].pop) ? j : b), -1), own = big((q) => s.owner[q] === c);
  return own >= 0 ? own : big((q) => s.core[q] === c);
}
