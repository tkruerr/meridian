// Unter einem Lehnsherrn (nur Spieler): Wer Vasall ist, bekommt alle paar Wochen eine alberne Forderung. Mitmachen schafft Vertrauen,
// ein Streich macht dem Volk heimlich Mut, ein offenes Nein noch mehr. Zwei Wege führen in die Freiheit: Der Lehnsherr lässt aus
// Freundschaft los, oder das Volk ist mutig genug für einen Aufstand. Ohne Zufallsstrom.

import { declareIndependence } from './actions';
import { fellowRebels, vassalLoyalty } from './ai-diplomacy';
import { addRelation, formAlliance } from './diplomacy';
import { grim, quiet } from './pace';
import { addStab } from './realm';
import { rebuildAccessMatrix } from './state';
import type { GameState, LiegeAct, LiegeId } from './types';
import { addMen } from './volunteers';

export const LIEGE_IDS: readonly LiegeId[] = ['cook', 'parade', 'stamp', 'birthday', 'aunt', 'flag', 'portrait', 'medal', 'poem', 'dog', 'clock', 'beach'];
export const LIEGE_FIRST = 20, LIEGE_EVERY = 45, LIEGE_PATIENCE = 25, LIEGE_OPEN = 25, LIEGE_FULL = 100, LIEGE_TRUST = 30, LIEGE_NERVE = 10;
/** Was eine Antwort bringt: Vertrauen des Lehnsherrn, Mut im Volk, Stabilität, Beziehung. */
export const LIEGE_MOVE: Record<'bow' | 'trick' | 'refuse' | 'caught', { trust: number; nerve: number; stab: number; rel: number }> = {
  bow: { trust: 15, nerve: -4, stab: -1, rel: 4 }, trick: { trust: 3, nerve: 15, stab: 1, rel: 0 }, caught: { trust: -12, nerve: 15, stab: 1, rel: -5 }, refuse: { trust: -15, nerve: 18, stab: 2, rel: -8 },
};
export const LIEGE_CAUGHT = 1 / 3, LIEGE_BOW_DAYS = 3, LIEGE_FINE_DAYS = 20, LIEGE_SILENT = -5, LIEGE_WAIT = 70;
export const RISE_STAB = 10, RISE_MEN = 0.25, LIEGE_TALK = 60, TALK_RATIO = 0.4, TALK_TRUCE = 365, LIEGE_FRIEND = 30, OWN_STAB = 8, OWN_TRUCE = 730;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile && s.countries[s.player].overlord >= 0;
export const liegeOpen = (s: GameState): boolean => !!s.liege?.card && here(s) && s.countries[s.player].overlord === s.liege.lord;
export const liegeActs = (s: GameState): readonly LiegeAct[] => (s.liege?.card === 'free' ? ['friend', 'own'] : s.liege?.card === 'rise' ? ['rise', 'talk', 'wait'] : s.liege?.card ? ['bow', 'trick', 'refuse'] : []);
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const liegeCost = (s: GameState, act: LiegeAct): number => (act === 'bow' ? income(s) * LIEGE_BOW_DAYS : act === 'talk' ? income(s) * LIEGE_TALK : 0);
export const liegeBlock = (s: GameState, act: LiegeAct): '' | 'gold' | 'weak' => (act === 'talk' && vassalLoyalty(s, s.player).ratio < TALK_RATIO ? 'weak' : liegeCost(s, act) > Math.max(0, s.countries[s.player].treasury) && act === 'talk' ? 'gold' : '');
/** Fester Wert von 0 bis 1 je Herrschaft und Schlüssel. */
function odd(s: GameState, key: number): number {
  const l = s.liege!;
  let h = Math.imul(l.since + key * 137, 0x9e3779b1) ^ Math.imul(l.lord * 19 + (s.relSeed ?? 0) + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Fliegt ein Streich bei der offenen Forderung auf? */
export const liegeCaught = (s: GameState): boolean => odd(s, s.liege!.n) < LIEGE_CAUGHT;
/** Die nächste Forderung: jede kommt einmal dran, bevor sich etwas wiederholt. */
export function liegeNext(s: GameState): LiegeId {
  const l = s.liege!, round = Math.floor(l.n / LIEGE_IDS.length), order = LIEGE_IDS.map((id, i) => ({ id, v: odd(s, 100 + round * 10 + i) })).sort((a, b) => a.v - b.v);
  return order[l.n % LIEGE_IDS.length].id;
}
/** Friedlich in die Freiheit. */
function release(s: GameState, lord: number, truce: number): void {
  const p = s.player;
  s.countries[p].overlord = -1;
  delete s.countries[p].vassalSince;
  delete s.liege;
  s.truces.push({ a: p, b: lord, until: s.day + truce });
  rebuildAccessMatrix(s);
  s.events.push({ type: 'independence', vassal: p, overlord: lord });
}
function move(s: GameState, how: keyof typeof LIEGE_MOVE): void {
  const l = s.liege!, m = LIEGE_MOVE[how], p = s.player;
  l.trust = Math.max(0, Math.min(LIEGE_FULL, l.trust + m.trust));
  l.nerve = Math.max(0, Math.min(LIEGE_FULL, l.nerve + m.nerve));
  addStab(s, p, m.stab);
  if (m.rel) addRelation(s, p, l.lord, m.rel);
}
const close = (s: GameState): void => { const l = s.liege!; delete l.card; delete l.until; l.n++; l.next = s.day + LIEGE_EVERY; };
export function meetLiege(s: GameState, act: LiegeAct): boolean {
  if (!liegeOpen(s) || !liegeActs(s).includes(act) || liegeBlock(s, act)) return false;
  const l = s.liege!, p = s.player, k = s.countries[p], lord = l.lord, id = l.card!;
  if (act === 'friend' || act === 'own') {
    release(s, lord, OWN_TRUCE);
    if (act === 'friend') { addRelation(s, p, lord, LIEGE_FRIEND); formAlliance(s, p, lord); } else addStab(s, p, OWN_STAB);
  } else if (act === 'rise') {
    const others = fellowRebels(s, p);
    addStab(s, p, RISE_STAB);
    addMen(k, s.stats[p].manpowerCap * RISE_MEN);
    delete s.liege;
    declareIndependence(s, p, true);
    for (const x of others) declareIndependence(s, x, true);
  } else if (act === 'talk') {
    const gold = liegeCost(s, act);
    k.treasury -= gold; s.countries[lord].treasury += gold;
    release(s, lord, TALK_TRUCE);
  } else if (act === 'wait') { l.nerve = LIEGE_WAIT; close(s); }
  else {
    const caught = act === 'trick' && liegeCaught(s), gold = Math.min(Math.max(0, k.treasury), liegeCost(s, act));
    k.treasury -= gold; s.countries[lord].treasury += gold;
    move(s, caught ? 'caught' : act);
    close(s);
    s.events.push({ type: 'liege', how: caught ? 'caught' : act, lord, id });
    if (l.trust <= 0) { // Geduld am Ende: Strafe, dann beginnt das Spiel von vorn
      const fine = Math.min(Math.max(0, k.treasury), income(s) * LIEGE_FINE_DAYS);
      k.treasury -= fine; s.countries[lord].treasury += fine; l.trust = LIEGE_TRUST / 2;
      s.events.push({ type: 'liege', how: 'fine', lord, gold: fine });
    }
    return true;
  }
  s.events.push({ type: 'liege', how: act, lord });
  return true;
}
export function liegeStep(s: GameState): void {
  if (!here(s)) { delete s.liege; return; }
  const lord = s.countries[s.player].overlord;
  if (s.liege?.lord !== lord) s.liege = { lord, since: s.day, trust: LIEGE_TRUST, nerve: LIEGE_NERVE, n: 0, next: s.day + LIEGE_FIRST };
  const l = s.liege!;
  if (l.card) {
    if (s.day < l.until!) return;
    // Keine Antwort: Geschenkte Freiheit nimmt man an, alles andere bleibt liegen, und der Lehnsherr ist beleidigt
    if (l.card === 'free') meetLiege(s, 'own');
    else if (l.card === 'rise') meetLiege(s, 'wait');
    else { l.trust = Math.max(1, l.trust + LIEGE_SILENT); close(s); }
    return;
  }
  if (s.day < l.next || grim(s) || (s.day < l.next + LIEGE_PATIENCE && !quiet(s))) return;
  l.card = l.trust >= LIEGE_FULL ? 'free' : l.nerve >= LIEGE_FULL ? 'rise' : liegeNext(s);
  l.until = s.day + LIEGE_OPEN;
  s.events.push({ type: 'liege', how: 'start', lord, id: l.card });
}
