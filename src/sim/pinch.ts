// Handelssperre gegen den Spieler: Ein reiches Land, das ihm grollt, schließt seinen Markt. Der Spieler lenkt ein, sucht
// neue Märkte, schlägt zurück oder sitzt es aus. Gegenstück zum eigenen Handelskrieg (tradewar.ts), ohne Zufallsstrom.

import { addRelation, linked, relation } from './diplomacy';
import { quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf, hasTruce, updateStats, lacks, nearness } from './state';
import type { GameState, PinchAct } from './types';

export const PINCH_FIRST = 400, PINCH_GAP = 800, PINCH_ANGER = -15, PINCH_DAYS = 240, PINCH_SHORT = 120, PINCH_ASK = 25;
export const PINCH_PAY = 18, PINCH_YIELD_REL = 25, PINCH_YIELD_STAB = -4, PINCH_ROUTE = 6, PINCH_HALF = 0.5, PINCH_BACK = 0.02, PINCH_BACK_REL = -15, PINCH_BACK_STAB = 3;
export const PINCH_ACTS: readonly PinchAct[] = ['yield', 'route', 'back', 'wait'];

const PINCH_NEAR = 30; // Groll aus der Nähe zählt mehr
const PINCH_POP = 0.05; // Monaco kann der Türkei nicht den Markt sperren
const inc = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
/** Einbuße des Spielers als Anteil am Einkommen: je größer der fremde Markt, desto mehr. */
const loss = (s: GameState, by: number): number => 0.03 + (0.12 * inc(s, by)) / (inc(s, by) + inc(s, s.player));
export const pinchCost = (s: GameState, act: PinchAct): number => (act === 'yield' ? PINCH_PAY : act === 'route' ? PINCH_ROUTE : 0) * inc(s, s.player);
export const pinchBlock = (s: GameState, act: PinchAct): boolean => lacks(s, s.player, pinchCost(s, act));
export const pinchOpen = (s: GameState): boolean => !!s.pinch?.ask && s.player >= 0 && s.countries[s.player].alive && !s.exile;

/** Wer grollt dem Spieler am meisten und kann es sich leisten? Erzrivalen zuerst. */
function grudge(s: GameState): number {
  const p = s.player, anger = (c: number) => relation(s, p, c) - (s.countries[c].rival === p ? 40 : 0) - PINCH_NEAR * nearness(s, p, c);
  return s.countries.filter((c) => c.alive && c.id !== p && c.overlord < 0 && c.neutral === undefined && relation(s, p, c.id) <= PINCH_ANGER && !linked(s, p, c.id) && !hasTruce(s, p, c.id) && inc(s, c.id) >= 0.4 * inc(s, p) && s.stats[c.id].pop >= PINCH_POP * s.stats[p].pop && enemiesOf(s, c.id).length === 0)
    .sort((a, b) => anger(a.id) - anger(b.id) || a.id - b.id)[0]?.id ?? -1;
}
function lift(s: GameState, how: 'over' | 'yield' | 'off'): void {
  const by = s.pinch!.by;
  delete s.pinch;
  s.events.push({ type: 'pinch', how, by });
  updateStats(s);
}
export function meetPinch(s: GameState, act: PinchAct): boolean {
  if (!pinchOpen(s) || !PINCH_ACTS.includes(act) || pinchBlock(s, act)) return false;
  const q = s.pinch!, p = s.player, v = pinchCost(s, act);
  s.countries[p].treasury -= v;
  delete q.ask;
  if (act === 'yield') {
    s.countries[q.by].treasury += v;
    addRelation(s, p, q.by, PINCH_YIELD_REL);
    addStab(s, p, PINCH_YIELD_STAB);
    lift(s, 'yield');
    return true;
  }
  if (act === 'route') q.loss *= PINCH_HALF;
  else if (act === 'back') {
    q.loss += PINCH_BACK;
    q.back = 0.03 + (0.12 * inc(s, p)) / (inc(s, q.by) + inc(s, p));
    q.until = s.day + PINCH_SHORT;
    addRelation(s, p, q.by, PINCH_BACK_REL);
    addStab(s, p, PINCH_BACK_STAB);
  }
  if (act !== 'wait') s.events.push({ type: 'pinch', how: act, by: q.by });
  updateStats(s);
  return true;
}
export function pinchStep(s: GameState): void {
  const p = s.player, q = s.pinch;
  if (!s.cities || p < 0) return;
  if (q) {
    if (!s.countries[p].alive || s.exile || !s.countries[q.by].alive || linked(s, p, q.by) || enemiesOf(s, p).includes(q.by) || s.countries[p].overlord >= 0) lift(s, 'off');
    else if (s.day >= q.until) lift(s, 'over');
    else if (q.ask && s.day > q.ask) delete q.ask;
    return;
  }
  if (s.day % 5 !== 3 || s.day < (s.pinchNext ?? PINCH_FIRST) || !s.countries[p].alive || s.exile || s.squeeze || s.countries[p].overlord >= 0 || !quiet(s) || enemiesOf(s, p).length) return;
  const by = grudge(s);
  if (by < 0) { s.pinchNext = s.day + 30; return; }
  s.pinch = { by, loss: loss(s, by), until: s.day + PINCH_DAYS, ask: s.day + PINCH_ASK };
  s.pinchNext = s.day + PINCH_GAP + ((s.day * 31 + by * 17) % 300); // nicht im festen Takt
  s.trades = s.trades?.filter((x) => !((x.a === p && x.b === by) || (x.b === p && x.a === by)));
  s.events.push({ type: 'pinch', how: 'start', by });
  updateStats(s);
}
