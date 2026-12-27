// Auffüllen (nur Spieler): Geschwächte Armeen bekommen daheim neue Soldaten, und die kosten Gold. Wie viel davon im Frieden in das Heer
// fließen darf, bestimmt der Spieler: alles, höchstens die Hälfte vom Überschuss (so ist es voreingestellt) oder nichts. Im Krieg geht das Heer vor.

import { ARMY_SIZE } from './balance';
import { dayNet } from './flows';
import { enemiesOf } from './state';
import type { Army, RefillMode, GameState } from './types';

export const FILL_MODES: readonly RefillMode[] = ['all', 'half', 'none'];
export const FILL_SHARE = 0.5, FILL_RICH = 30; // ab so vielen Tagen Einkommen in der Kasse wird nicht mehr gespart

export const fillMode = (s: GameState): RefillMode => s.refill ?? 'half';
/** So viel Gold darf heute ins Auffüllen fließen. */
export function fillRoom(s: GameState): number {
  const p = s.player, mode = fillMode(s);
  if (p < 0 || !s.cities || mode === 'all') return Infinity;
  if (mode === 'none') return 0;
  const x = s.stats[p], net = dayNet(s, p);
  return enemiesOf(s, p).length || s.countries[p].treasury > FILL_RICH * x.income ? Infinity : Math.max(0, net * FILL_SHARE);
}
/** Armeen des Spielers, denen Soldaten fehlen. */
export const fillShort = (s: GameState): Army[] => s.armies.filter((a) => a.owner === s.player && a.strength < ARMY_SIZE * 0.99);
export function setFill(s: GameState, mode: RefillMode): boolean {
  if (!s.cities || !FILL_MODES.includes(mode) || fillMode(s) === mode) return false;
  if (mode === 'half') delete s.refill; else s.refill = mode;
  return true;
}
