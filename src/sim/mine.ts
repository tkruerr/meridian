// Eigene Vorkommen ausbauen (nur Spieler): der sichere Ausweg aus einem Rohstoffmangel, wenn kein Land verkauft.
// Jeder Ausbau legt das Vorkommen in `deposits` ein weiteres Mal an, wie die Bergbaustadt in found.ts.

import { supplyRatio } from './cities';
import { lacks, updateStats } from './state';
import { surplus } from './trade';
import type { GameState, Res } from './types';

export const MINE_PAY = 20; // Tage Einkommen je Ausbau
export const MINE_MAX = 3; // so oft zählt ein Vorkommen höchstens

export const mineCost = (s: GameState, p: number): number => MINE_PAY * Math.max(0.05, s.stats[p].income);
/** Das am wenigsten ausgebaute eigene Vorkommen, das noch Platz hat; -1: keins. */
function mineCell(s: GameState, p: number, r: Res): number {
  const n = new Map<number, number>();
  for (const [x, cell] of s.deposits ?? []) if (x === r && s.owner[cell] === p) n.set(cell, (n.get(cell) ?? 0) + 1);
  let best = -1, low = MINE_MAX;
  for (const [cell, k] of n) if (k < low) { low = k; best = cell; }
  return best;
}
export const IRON_ALERT = 0.8; // ein kleines Minus an Eisen macht schweres Gerät nur wenig teurer: keine Warnung
/** Rohstoffe, deren Mangel der Spieler wirklich spürt. */
export const shortages = (s: GameState, p: number): Res[] => ([0, 1, 2] as Res[]).filter((r) => surplus(s, p, r) < 0 && (r !== 2 || supplyRatio(s, p, 2) < IRON_ALERT));
export type MineBlock = '' | 'enough' | 'none' | 'gold';
/** Ausbauen geht nur gegen einen Mangel, nicht auf Vorrat zum Verkaufen. */
export function mineBlock(s: GameState, p: number, r: Res): MineBlock {
  if (surplus(s, p, r) >= 0) return 'enough';
  if (mineCell(s, p, r) < 0) return 'none';
  return lacks(s, p, mineCost(s, p)) ? 'gold' : '';
}
export function growMine(s: GameState, p: number, r: Res): boolean {
  if (![0, 1, 2].includes(r) || mineBlock(s, p, r) !== '') return false;
  s.countries[p].treasury -= mineCost(s, p);
  s.deposits!.push([r, mineCell(s, p, r)]);
  s.events.push({ type: 'mine', r });
  updateStats(s);
  return true;
}
