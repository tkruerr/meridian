// Nachschub im Krieg (nur Spieler): Wer zu wenig Truppen hat, erfährt es, und auf Wunsch stellt das Land laufend neue
// Armeen auf, solange der Gegner stärker ist und Gold und Rekruten reichen. Ist er deutlich stärker, fragt General Otto
// einmal je Krieg mit einer Karte nach (callOpen). Ohne Zufallsstrom.

import { mercCost, mercsAvailable, recruit, recruitCell, recruitCost } from './actions';
import { ARMY_SIZE, MERC_SIZE, MERC_UPKEEP_FACTOR, MIN_RECRUIT } from './balance';
import { grim, quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import { disarmed } from './treaty';
import type { CallAct, GameState } from './types';

export const MUSTER_EVERY = 5, MUSTER_LEAD = 1.5, MUSTER_SHORT = 1.2, MUSTER_RESERVE = 10, MUSTER_LAST = 120, DIRE_LAST = 10;
export const CALL_MIN = 2, CALL_MAX = 6, CALL_DAYS = 25, CALL_REST = 150, CALL_STAB = 2, CALL_GRIM = 45, HIRE_LAST = 90;
export const PUSH_FROM = 6, PUSH_TILL = 40, PUSH_REST = 15;

/** Gegner im Krieg oder, solange Frieden ist, wer sichtbar an der Grenze aufmarschiert. */
const foesOf = (s: GameState): number[] => { const l = enemiesOf(s, s.player); return l.length ? l : s.countries.filter((x) => x.alive && x.plan?.target === s.player && x.plan.seen !== undefined).map((x) => x.id); };
export const foeMen = (s: GameState): number => foesOf(s).reduce((n, e) => n + s.stats[e].armyStrength, 0);
/** Wie viele Armeen lassen sich jetzt aufstellen und danach noch MUSTER_LAST Tage (in der Not DIRE_LAST) bezahlen? */
export function musterRoom(s: GameState): number {
  const p = s.player, k = s.countries[p], x = s.stats[p];
  if (!k?.alive || s.exile || disarmed(s, p) || recruitCell(s, p) < 0) return 0;
  // Steht ein stärkerer Gegner im Krieg gegen uns, zählt jedes Goldstück jetzt: Er gibt auch alles aus
  const dire = enemiesOf(s, p).length > 0 && foeMen(s) > x.armyStrength;
  const cost = recruitCost(s, p), men = Math.floor(k.manpower / ARMY_SIZE), free = k.treasury - (dire ? 0 : MUSTER_RESERVE) * Math.max(0, x.income), last = dire ? DIRE_LAST : MUSTER_LAST;
  const each = x.armyStrength > 0 ? (x.upkeep / x.armyStrength) * ARMY_SIZE : 0, loss = x.upkeep - x.income;
  let n = 0;
  while (n < men && free >= (n + 1) * cost + last * Math.max(0, loss + (n + 1) * each)) n++;
  return n;
}
/** Der Spieler hat keine einzige Armee: Kann er eine (auch kleine) aufstellen, oder fehlen Rekruten oder Gold? Nur lesend. */
export function bareLand(s: GameState): 'raise' | 'men' | 'gold' | null {
  const p = s.player, k = s.countries[p];
  if (!s.cities || !k?.alive || s.exile || disarmed(s, p) || s.armies.some((a) => a.owner === p) || recruitCell(s, p) < 0) return null;
  const men = Math.min(ARMY_SIZE, Math.floor(k.manpower));
  return men < MIN_RECRUIT ? 'men' : k.treasury < recruitCost(s, p, men) ? 'gold' : 'raise';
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
/** Der Spieler greift selbst an und ist nicht unterlegen: Ohne Nachschub schmilzt so ein Heer weg, und niemand sagt es ihm. */
export const pushing = (s: GameState): boolean => s.wars.some((w) => w.a === s.player && s.day - w.start >= PUSH_FROM && s.day - w.start <= PUSH_TILL) && !s.muster && callCount(s) === 0 && musterRoom(s) > 0;
/** So viele Söldnertrupps bietet die Karte an: nur, wenn die Rekruten nicht reichen oder der Feind schon im Land steht. */
export function hireCount(s: GameState): number {
  const p = s.player;
  if (!s.cities || p < 0 || !enemiesOf(s, p).length || s.exile || disarmed(s, p) || recruitCell(s, p) < 0) return 0;
  const k = s.countries[p], x = s.stats[p], foe = foeMen(s), free = k.treasury - MUSTER_RESERVE * Math.max(0, x.income);
  if (foe <= MUSTER_SHORT * x.armyStrength || free < mercCost(s, p) || (callCount(s) > 0 && !grim(s))) return 0;
  const each = mercCost(s, p) + (x.armyStrength > 0 ? (x.upkeep / x.armyStrength) * MERC_SIZE * MERC_UPKEEP_FACTOR * HIRE_LAST : 0);
  return Math.max(0, Math.min(mercsAvailable(s, p), Math.floor(free / each)));
}
export const callOpen = (s: GameState): boolean => !!s.call && s.day <= s.call && s.player >= 0 && !!s.countries[s.player]?.alive && enemiesOf(s, s.player).length > 0 && ((!s.muster && callCount(s) > 0) || hireCount(s) > 0 || (!!s.callPush && pushing(s)));
export function callStep(s: GameState): void {
  const p = s.player;
  if (s.call && !callOpen(s)) { delete s.call; delete s.callPush; }
  if (!s.cities || p < 0 || s.call || s.exile || s.day % 3 || (s.callNext ?? 0) > s.day || s.speech || s.clash || s.deputy?.on.includes('army')) return;
  if ((s.pushNext ?? 0) <= s.day && quiet(s) && pushing(s)) {
    s.call = s.day + CALL_DAYS; s.callPush = true; s.pushNext = s.day + CALL_REST; s.callNext = s.day + PUSH_REST; // wird es eng, darf Otto bald wieder fragen
    s.events.push({ type: 'call', how: 'start', push: true });
    return;
  }
  if (!s.countries[p].alive || !enemiesOf(s, p).length || ((s.muster || callCount(s) < CALL_MIN) && hireCount(s) < CALL_MIN)) return;
  s.call = s.day + CALL_DAYS;
  s.callNext = s.day + (grim(s) ? CALL_GRIM : CALL_REST); // steht der Feind im Land, fragt Otto öfter
  s.events.push({ type: 'call', how: 'start' });
}
/** now: einmal so viele Armeen wie nötig, flow: ab jetzt laufend, hire: Söldner gegen Gold, stay: mit dem auskommen, was da ist. */
export function meetCall(s: GameState, act: CallAct): boolean {
  if (!callOpen(s) || !['now', 'flow', 'hire', 'stay'].includes(act)) return false;
  const p = s.player, want = act === 'now' ? callCount(s) : act === 'flow' ? (s.callPush && !callCount(s) ? 0 : 1) : act === 'hire' ? hireCount(s) : 0;
  let n = 0;
  while (n < want && recruit(s, p, act === 'hire')) n++;
  if (want && !n) return false;
  if (act === 'flow') s.muster = true;
  if (act === 'stay') addStab(s, p, CALL_STAB);
  delete s.call; delete s.callPush;
  s.events.push({ type: 'call', how: act, n });
  return true;
}
