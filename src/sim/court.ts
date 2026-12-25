// Abwerben: Ein Bot umwirbt die Verbündeten seines Erzrivalen mit Gold. Deren Beziehung zum Rivalen sinkt; ist sie schlecht
// genug, verlassen sie ihn. Wer seine Freunde pflegt (Beziehungen verbessern), verliert sie nicht. Mitglieder eines
// Staatenbunds lassen sich nicht abwerben.

import { addRelation, alliesOf, breakAlliance, leagueOf, linked, relation } from './diplomacy';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const COURT_GAP = 150; // Tage zwischen zwei Versuchen
export const COURT_LOSS = 30, COURT_GAIN = 12; // Beziehung zum Rivalen und zum Werber
const COURT_START = 240; // erste Monate Ruhe
export const COURT_LEAVE = 15; // darunter kündigt der Umworbene
const COURT_COST = 25; // Tage Einkommen

export const courtCost = (s: GameState, id: number): number => Math.max(0.05, s.stats[id].income) * COURT_COST;

/** Welchen Verbündeten von `rival` würde `id` umwerben? Den mit der schwächsten Bindung. -1: keinen. */
export function courtTarget(s: GameState, id: number, rival: number): number {
  let best = -1, br = Infinity;
  for (const a of alliesOf(s, rival)) {
    if (a === id || a === s.player || leagueOf(s, a) || linked(s, id, a) || atWar(s, id, a) || relation(s, id, a) < -20) continue;
    const r = relation(s, a, rival) - 0.5 * relation(s, a, id);
    if (r < br) { br = r; best = a; }
  }
  return best;
}

export function court(s: GameState, id: number): boolean {
  const c = s.countries[id], x = c.rival;
  if (x === undefined || s.day < COURT_START || !s.countries[x].alive || (c.nextCourt ?? 0) > s.day || c.treasury < 1.5 * courtCost(s, id)) return false;
  const a = courtTarget(s, id, x);
  if (a < 0) return false;
  c.treasury -= courtCost(s, id);
  c.nextCourt = s.day + COURT_GAP;
  addRelation(s, a, x, -COURT_LOSS);
  addRelation(s, a, id, COURT_GAIN);
  // Der erste Versuch ist nur eine Warnung; mitten im Krieg lässt niemand seinen Partner sitzen
  const left = c.courting === a && relation(s, a, x) < COURT_LEAVE && enemiesOf(s, x).length === 0;
  c.courting = a;
  if (x === s.player) s.events.push({ type: 'court', by: id, to: x, ally: a, left });
  if (left) breakAlliance(s, a, x, a, -5);
  return true;
}
