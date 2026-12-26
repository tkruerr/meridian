// Maß halten: Jede Eroberung macht der Welt Angst, ab THREAT_COALITION greift eine Koalition an. Wie viel Land verträgt die
// Welt noch, und wie weit steigt die Bedrohung, wenn ein Gegner ganz fällt? Ohne Zufallsstrom.

import { THREAT_COALITION, THREAT_GROWTH } from './balance';
import { mods } from './mods';
import { heldCells } from './state';
import type { GameState } from './types';

export const RESTRAINT_GAP = 3; // Abstand zur Koalition, denn die Zahlen sind geschätzt
const factor = (s: GameState, p: number): number => THREAT_GROWTH * Math.max(0.2, 1 + mods(s, p).threat);

/** Bedrohung, nachdem `p` noch `cells` fremde Felder erobert hat; `war`: was die Kriegserklärung kostet. */
export function threatAfter(s: GameState, p: number, cells: number, war = 0): number {
  const own = Math.max(50, s.stats[p].cells);
  return Math.min(100, s.countries[p].threat + war + factor(s, p) * Math.log((own + cells) / own));
}
/** So viele fremde Felder kann `p` erobern, bevor sich eine Koalition bildet. */
export function calmCells(s: GameState, p: number, war = 0): number {
  const room = THREAT_COALITION - RESTRAINT_GAP - war - s.countries[p].threat;
  return room <= 0 ? 0 : Math.floor(Math.max(50, s.stats[p].cells) * (Math.exp(room / factor(s, p)) - 1));
}
/** Was `p` von `foe` erobern könnte, ohne sich nur das eigene Kernland zurückzuholen. */
export function takeable(s: GameState, p: number, foe: number): number {
  return s.stats[foe].cells - heldCells(s)[p * s.countries.length + foe];
}
