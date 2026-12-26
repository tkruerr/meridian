// Nachschub im Krieg (nur Spieler): Wer zu wenig Truppen hat, erfährt es, und auf Wunsch stellt das Land laufend neue
// Armeen auf, solange der Gegner stärker ist und Gold und Rekruten reichen. Ist er deutlich stärker, fragt General Otto
// einmal je Krieg mit einer Karte nach (callOpen). Ohne Zufallsstrom.

import { recruit, recruitCell, recruitCost } from './actions';
import { ARMY_SIZE } from './balance';
import { addStab } from './realm';
import { enemiesOf } from './state';
import { disarmed } from './treaty';
import type { CallAct, GameState } from './types';

export const MUSTER_EVERY = 5, MUSTER_LEAD = 1.5, MUSTER_SHORT = 1.2, MUSTER_RESERVE = 10, MUSTER_LAST = 120;
export const CALL_MIN = 2, CALL_MAX = 6, CALL_DAYS = 25, CALL_REST = 150, CALL_STAB = 2;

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
/** So viele Armeen bietet die Karte an. */
export const callCount = (s: GameState): number => Math.min(CALL_MAX, shortArmies(s));
export const callOpen = (s: GameState): boolean => !!s.call && s.day <= s.call && s.player >= 0 && !!s.countries[s.player]?.alive && !s.muster && enemiesOf(s, s.player).length > 0 && callCount(s) > 0;
export function callStep(s: GameState): void {
  const p = s.player;
  if (s.call && !callOpen(s)) delete s.call;
  if (!s.cities || p < 0 || s.call || s.muster || s.exile || s.day % 3 || (s.callNext ?? 0) > s.day || s.speech || s.clash || s.deputy?.on.includes('army')) return;
  if (!s.countries[p].alive || !enemiesOf(s, p).length || callCount(s) < CALL_MIN) return;
  s.call = s.day + CALL_DAYS;
  s.callNext = s.day + CALL_REST;
  s.events.push({ type: 'call', how: 'start' });
}
/** now: einmal so viele Armeen wie nötig, flow: ab jetzt laufend, stay: mit dem auskommen, was da ist. */
export function meetCall(s: GameState, act: CallAct): boolean {
  if (!callOpen(s) || !['now', 'flow', 'stay'].includes(act)) return false;
  const p = s.player, want = act === 'now' ? callCount(s) : act === 'flow' ? 1 : 0;
  let n = 0;
  while (n < want && recruit(s, p)) n++;
  if (want && !n) return false;
  if (act === 'flow') s.muster = true;
  if (act === 'stay') addStab(s, p, CALL_STAB);
  delete s.call;
  s.events.push({ type: 'call', how: act, n });
  return true;
}
