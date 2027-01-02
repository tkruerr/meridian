// Eigene Vorkommen ausbauen: der sichere Ausweg aus einem Rohstoffmangel, wenn kein Land verkauft.
// Jeder Ausbau legt das Vorkommen in `deposits` ein weiteres Mal an, wie die Bergbaustadt in found.ts.

import { supplyRatio } from './cities';
import { lacks, updateStats } from './state';
import { surplus } from './trade';
import { NONE, type GameState, type Res } from './types';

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
  if (p === s.player) s.events.push({ type: 'mine', r });
  updateStats(s);
  return true;
}

export const MINE_EVERY = 30, MINE_FREE = 4, MINE_WANT = 5; // alle 30 Tage, solange weltweit weniger Einheiten frei sind; je so viele Länder in Not eines mehr
/** Weltmarkt: Wird ein Rohstoff überall knapp, erschließen andere Länder nach und nach mehr davon. Sonst verkauft bald niemand mehr. */
export function mineStep(s: GameState): void {
  if (!s.deposits?.length || s.day % MINE_EVERY !== 20) return;
  let grown = false;
  for (const r of [0, 1, 2] as Res[]) {
    let free = 0, short = 0;
    for (const c of s.countries) if (c.alive && c.id !== s.player) { const v = surplus(s, c.id, r); if (v > 0) free += v; else if (v < 0) short++; }
    if (free >= MINE_FREE && short <= 2 * free) continue;
    const n = new Map<number, number>();
    for (const [x, cell] of s.deposits) if (x === r && s.owner[cell] !== NONE && s.owner[cell] !== s.player) n.set(cell, (n.get(cell) ?? 0) + 1);
    // Zuerst dort, wo am wenigsten ausgebaut ist und am ehesten etwas zum Verkaufen übrig bleibt
    const best = [...n].filter(([, k]) => k < MINE_MAX).sort((a, b) => a[1] - b[1] || surplus(s, s.owner[b[0]], r) - surplus(s, s.owner[a[0]], r) || a[0] - b[0]).slice(0, 1 + Math.floor(short / MINE_WANT));
    for (const [cell] of best) { s.deposits.push([r, cell]); grown = true; }
  }
  if (grown) updateStats(s);
}
