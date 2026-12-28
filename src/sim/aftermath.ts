// Nach dem Krieg (nur Spieler): Jeder Friede bringt einen Kriegsbericht, und der Spieler entscheidet, was das Land aus
// diesem Krieg macht. Die Zahlen dafür laufen am Krieg selbst mit (War.log) und stehen so im Spielstand.

import { makePeace } from './actions';
import { ARMY_SIZE } from './balance';
import { addRelation, addThreat } from './diplomacy';
import { addStab } from './realm';
import { noteDefeat } from './regain';
import { findWar, updateStats, lacks } from './state';
import type { AfterId, Aftermath, GameState, War } from './types';

export const AFTER_IDS: readonly AfterId[] = ['parade', 'memorial', 'home', 'lessons'];
export const AFTER_DAYS = 90; // so lange lässt sich wählen
export const AFTER_COST: Record<AfterId, number> = { parade: 12, memorial: 15, home: 0, lessons: 10 }; // Tage Einkommen
export const PARADE_STAB = 8, PARADE_THREAT = 6, MEMORIAL_WEARY = 0.4, MEMORIAL_REL = 12, HOME_SHARE = 0.2, HOME_STAB = 3, LESSON_XP = 0.2;
const CLEAR = 0.02, MIN_DAYS = 10, SHRUNK = 0.9;

const party = (s: GameState, a: number, b: number): War | undefined => (s.cities && s.player >= 0 && (a === s.player || b === s.player) ? findWar(s, a, b) : undefined);
const logOf = (w: War) => (w.log ??= { won: 0, lost: 0, mine: 0, theirs: 0, land: 0 });
/** Verluste einer Armee des Spielers oder seines Gegners. */
export function noteLoss(s: GameState, owner: number, foe: number, men: number): void {
  const w = party(s, owner, foe);
  if (w) logOf(w)[owner === s.player ? 'mine' : 'theirs'] += men;
}
export function noteBattle(s: GameState, winner: number, loser: number): void {
  const w = party(s, winner, loser);
  if (w) logOf(w)[winner === s.player ? 'won' : 'lost']++;
}
/** Land, das im Friedensvertrag von `from` an `to` geht (Eroberungen zählt der Krieg selbst). */
export function noteLand(s: GameState, to: number, from: number, cells: number): void {
  const w = cells ? party(s, to, from) : undefined;
  if (w) logOf(w).land += to === s.player ? cells : -cells;
}
/** Beim Friedensschluss, bevor der Krieg verschwindet. */
export function noteEnd(s: GameState, a: number, b: number): void {
  const w = party(s, a, b);
  if (!w || (s.day - w.start < MIN_DAYS && !w.log)) return;
  const p = s.player, foe = a === p ? b : a, x = s.waraims?.find((y) => y.foe === foe);
  const log = logOf(w), cells = log.land + (w.a === p ? 1 : -1) * (w.takenA - w.takenB);
  if (!log.won && !log.lost && !w.takenA && !w.takenB) return; // ein Krieg nur auf dem Papier
  s.aftermath = { foe, day: s.day, days: s.day - w.start, size: w.a === p ? w.cellsA0 : w.cellsB0, cells, won: log.won, lost: log.lost, mine: log.mine, theirs: log.theirs, aims: x?.done?.length ?? 0 };
}
export const DOZE_DAYS = 540;
/** Fällt anderthalb Jahre lang kein Schuss, schläft der Krieg des Spielers von selbst ein: Jeder behält, was er hält. */
export function dozeStep(s: GameState): void {
  if (!s.cities || s.player < 0 || s.day % 30 !== 7 || !s.countries[s.player]?.alive) return;
  for (const w of s.wars.filter((x) => (x.a === s.player || x.b === s.player) && s.day - (x.hot ?? x.start) > DOZE_DAYS)) {
    if (!s.wars.includes(w)) continue; // endete eben mit dem Krieg des Lehnsherrn
    makePeace(s, w.a, w.b);
    s.events.push({ type: 'doze', foe: w.a === s.player ? w.b : w.a });
  }
}
export function afterStep(s: GameState): void {
  const x = s.aftermath;
  if (!x) return;
  if (s.player < 0 || !s.countries[s.player].alive || s.day > x.day + AFTER_DAYS) { if (afterOutcome(x) === 'lost') noteDefeat(s, x.foe); delete s.aftermath; return; }
  if (s.day > x.day + 1) return; // Unterwerfung folgt erst nach dem Frieden
  x.now = s.stats[s.player].cells;
  if (s.countries[x.foe].overlord === s.player || !s.countries[x.foe].alive) x.fate = 1;
  else if (s.countries[s.player].overlord === x.foe) x.fate = -1;
}
/** Ist das ganze Land seit Kriegsbeginn deutlich kleiner geworden? */
export const afterShrunk = (x: Aftermath): boolean => x.now !== undefined && x.now < SHRUNK * x.size;
export function afterOutcome(x: Aftermath): 'won' | 'draw' | 'lost' {
  if (x.fate) return x.fate > 0 ? 'won' : 'lost'; // Unterwerfung oder Untergang entscheidet
  const v = x.cells / Math.max(50, x.size);
  // Wer nebenbei in anderen Kriegen das halbe Land verloren hat, feiert nicht; wer trotz ein paar Feldern weniger größer dasteht, trauert nicht
  if (v < -CLEAR) return x.now !== undefined && x.now >= x.size && x.won > x.lost ? 'draw' : 'lost';
  return v > CLEAR || x.aims > 0 || (x.deal && x.won >= x.lost) ? (afterShrunk(x) ? 'draw' : 'won') : 'draw';
}
/** Bericht erst am Tag nach dem Frieden, wenn auch eine Unterwerfung feststeht. */
export const afterOpen = (s: GameState): boolean => !!s.aftermath && s.day > s.aftermath.day && !s.exile;
export const afterCost = (s: GameState, id: AfterId): number => AFTER_COST[id] * Math.max(0.05, s.stats[s.player].income);
export function afterBlock(s: GameState, id: AfterId): '' | 'gold' | 'won' {
  if (id === 'parade' && afterOutcome(s.aftermath!) !== 'won') return 'won';
  return lacks(s, s.player, afterCost(s, id)) ? 'gold' : '';
}
export function setAftermath(s: GameState, id: AfterId | 'none'): boolean {
  if (!afterOpen(s)) return false;
  const p = s.player, k = s.countries[p], { foe } = s.aftermath!;
  if (id !== 'none') {
    if (!AFTER_IDS.includes(id) || afterBlock(s, id)) return false;
    k.treasury -= afterCost(s, id);
    const own = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet');
    if (id === 'parade') { addStab(s, p, PARADE_STAB); addThreat(s, p, PARADE_THREAT); }
    else if (id === 'memorial') { k.weary = Math.max(0, (k.weary ?? 0) - MEMORIAL_WEARY); if (s.countries[foe].alive) addRelation(s, p, foe, MEMORIAL_REL); }
    else if (id === 'home') {
      let men = 0;
      for (const a of own) if (!a.battle && !a.merc && a.strength > ARMY_SIZE * 0.3) { const n = a.strength * HOME_SHARE; a.strength -= n; men += n; }
      k.manpower = Math.min(Math.max(k.manpower, s.stats[p].manpowerCap), k.manpower + men);
      addStab(s, p, HOME_STAB);
    } else for (const a of own) a.xp = Math.min(1, (a.xp ?? 0) + LESSON_XP);
    s.events.push({ type: 'aftermath', how: id, foe });
    updateStats(s);
  }
  if (afterOutcome(s.aftermath!) === 'lost') noteDefeat(s, foe);
  delete s.aftermath;
  return true;
}
