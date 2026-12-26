// Nachschub im Krieg (nur Spieler): Wer zu wenig Truppen hat, erfährt es, und auf Wunsch stellt das Land laufend neue
// Armeen auf, solange der Gegner stärker ist und Gold und Rekruten reichen. Ohne Zufallsstrom.

import { recruit, recruitCell, recruitCost } from './actions';
import { ARMY_SIZE } from './balance';
import { enemiesOf } from './state';
import { disarmed } from './treaty';
import type { GameState } from './types';

export const MUSTER_EVERY = 5, MUSTER_LEAD = 1.5, MUSTER_SHORT = 1.2, MUSTER_RESERVE = 10, MUSTER_LAST = 120;

/** Gegner im Krieg oder, solange Frieden ist, wer sichtbar an der Grenze aufmarschiert. */
const foesOf = (s: GameState): number[] => { const l = enemiesOf(s, s.player); return l.length ? l : s.countries.filter((x) => x.alive && x.plan?.target === s.player && x.plan.seen !== undefined).map((x) => x.id); };
export const foeMen = (s: GameState): number => foesOf(s).reduce((n, e) => n + s.stats[e].armyStrength, 0);
/** Wie viele Armeen lassen sich jetzt aufstellen und danach noch MUSTER_LAST Tage bezahlen? */
export function musterRoom(s: GameState): number {
  const p = s.player, k = s.countries[p], x = s.stats[p];
  if (!k?.alive || s.exile || disarmed(s, p) || recruitCell(s, p) < 0) return 0;
  const cost = recruitCost(s, p), men = Math.floor(k.manpower / ARMY_SIZE), free = k.treasury - MUSTER_RESERVE * Math.max(0, x.income);
  const each = x.armyStrength > 0 ? (x.upkeep / x.armyStrength) * ARMY_SIZE : 0, loss = x.upkeep - x.income;
  let n = 0;
  while (n < men && free >= (n + 1) * cost + MUSTER_LAST * Math.max(0, loss + (n + 1) * each)) n++;
  return n;
}
/** Zahl der Armeen, die der Spieler dringend aufstellen sollte: 0, wenn er stark genug ist oder nicht kann. */
export function shortArmies(s: GameState): number {
  const p = s.player;
  if (!s.cities || p < 0 || !foesOf(s).length) return 0;
  const foe = foeMen(s), own = s.stats[p].armyStrength;
  return foe > MUSTER_SHORT * own ? Math.min(musterRoom(s), Math.ceil((MUSTER_LEAD * foe - own) / ARMY_SIZE)) : 0;
}
export function setMuster(s: GameState, on: boolean): boolean {
  if (!s.cities || !!s.muster === on) return false;
  if (on) s.muster = true; else delete s.muster;
  return true;
}
export function musterStep(s: GameState): void {
  const p = s.player;
  if (!s.muster || !s.cities || p < 0 || s.day % MUSTER_EVERY || !s.countries[p].alive || !enemiesOf(s, p).length) return;
  if (s.stats[p].armyStrength < MUSTER_LEAD * foeMen(s) && musterRoom(s) > 0) recruit(s, p);
}
