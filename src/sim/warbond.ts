// Kriegsanleihe (nur Spieler): Ist mitten im Krieg die Kasse leer, leiht das eigene Volk dem Staat Geld. Ist wieder Frieden, will es
// sein Geld zurück: ganz, halb, später oder gar nicht. Wer nicht zahlt, bekommt jahrelang keine Anleihe mehr. Ohne Zufallsstrom.

import { quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState, WarbondAct } from './types';

export const BOND_DAYS = 60, BOND_PLUS = 1.2, BOND_LATE = 1.15; // Tage Einkommen, Aufschlag beim Zurückzahlen, Aufschlag fürs Warten
export const BOND_DUE = 90, BOND_OPEN = 30, BOND_WAIT = 365, BOND_BAN = 1825; // Friedenstage bis zur Frage, Bedenkzeit, Aufschub, so lange traut dir danach niemand
export const BOND_STAB: Record<WarbondAct, number> = { full: 5, half: -5, late: -1, none: -12 };
export const BOND_ACTS: readonly WarbondAct[] = ['full', 'half', 'late', 'none'];

const here = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const warbondOpen = (s: GameState): boolean => s.warbond?.open !== undefined && here(s);
export const warbondGold = (s: GameState): number => Math.max(5, s.stats[s.player].income * BOND_DAYS);
export const warbondTakeBlock = (s: GameState): '' | 'peace' | 'owed' | 'trust' => (!enemiesOf(s, s.player).length ? 'peace' : s.warbond ? 'owed' : (s.warbondBan ?? 0) > s.day ? 'trust' : '');
export const warbondCost = (s: GameState, act: WarbondAct): number => (act === 'full' ? 1 : act === 'half' ? 0.5 : 0) * (s.warbond?.sum ?? 0);
export const warbondBlock = (s: GameState, act: WarbondAct): '' | 'gold' | 'once' => (act === 'late' && s.warbond?.late ? 'once' : warbondCost(s, act) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '');

/** Das Volk leiht dem Staat Geld. */
export function takeWarbond(s: GameState): boolean {
  if (warbondTakeBlock(s)) return false;
  const gold = warbondGold(s);
  s.countries[s.player].treasury += gold;
  s.warbond = { sum: gold * BOND_PLUS };
  return true;
}
export function meetWarbond(s: GameState, act: WarbondAct): boolean {
  if (!warbondOpen(s) || !BOND_ACTS.includes(act) || warbondBlock(s, act)) return false;
  const b = s.warbond!, p = s.player;
  s.countries[p].treasury -= warbondCost(s, act);
  addStab(s, p, BOND_STAB[act]);
  if (act === 'late') { delete b.open; b.late = true; b.sum *= BOND_LATE; b.due = s.day + BOND_WAIT; }
  else delete s.warbond;
  if (act === 'none') s.warbondBan = s.day + BOND_BAN;
  s.events.push({ type: 'warbond', how: act });
  return true;
}
export function warbondStep(s: GameState): void {
  const b = s.warbond;
  if (!b) return;
  if (!here(s)) { delete s.warbond; return; }
  if (enemiesOf(s, s.player).length) { if (!b.late) delete b.due; delete b.open; return; } // im Krieg fragt niemand nach dem Geld
  b.due ??= s.day + BOND_DUE;
  // Keine Antwort: erst aufschieben, dann zahlen, was die Kasse hergibt
  if (b.open !== undefined) { if (s.day >= b.open) meetWarbond(s, (['late', 'full', 'half', 'none'] as WarbondAct[]).find((a) => !warbondBlock(s, a))!); return; }
  if (s.day < b.due || (s.day < b.due + BOND_DUE && !quiet(s))) return;
  b.open = s.day + BOND_OPEN;
  s.events.push({ type: 'warbond', how: 'start' });
}
