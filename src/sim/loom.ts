// Aufmarsch an der Grenze (nur Spieler): Sammelt ein Bot sichtbar Truppen für einen Angriff auf uns, bleiben ein paar Wochen
// für einen Ausweg: den Angreifer auszahlen, eine Schutzmacht zu Hilfe rufen oder selbst Stärke zeigen.

import { dropPlan, wouldAttack } from './ai-war';
import { power } from './ai-diplomacy';
import { addRelation, linked, relation } from './diplomacy';
import { DRILLS, drillBlock, drillCost, startDrill } from './drill';
import { addStab } from './realm';
import { shieldAnswer } from './shield';
import { hasTruce } from './state';
import type { GameState, LoomAct } from './types';

export const BUY_DAYS = 30, BUY_ANGER = 0.5, BUY_REL = 15, BUY_STAB = -4, BUY_TRUCE = 365;
export const CALL_DAYS = 40, CALL_REL = -20;
/** Schutz in der Not ist teurer als der übliche und endet nach zwei Jahren. */
export const CALL_FEE = 0.15, CALL_TERM = 730;

/** Wer marschiert sichtbar gegen den Spieler auf, ohne dass dieser schon geantwortet hat? -1: niemand. */
export function loomFoe(s: GameState): number {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p].alive || s.exile) return -1;
  return s.countries.findIndex((x) => x.alive && x.plan?.target === p && x.plan.seen !== undefined && !x.plan.met);
}
const own = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
/** Je verfeindeter, desto teurer. */
export const buyCost = (s: GameState, foe: number): number => own(s) * (BUY_DAYS + BUY_ANGER * Math.max(0, -relation(s, s.player, foe)));
export const callCost = (s: GameState): number => own(s) * CALL_DAYS;
/** Stärkste Macht, die uns gegen den Angreifer beistehen würde. In der Not genügt ihr auch eine kühle Beziehung. */
export function helper(s: GameState, foe: number): number {
  const p = s.player;
  let best = -1, bv = 0.5 * power(s, foe);
  for (const x of s.countries) {
    if (x.id === foe || x.id === p || !x.alive || linked(s, foe, x.id) || hasTruce(s, x.id, foe)) continue;
    const why = shieldAnswer(s, p, x.id);
    if (why !== 'ok' && why !== 'poor' && !(why === 'relation' && relation(s, p, x.id) >= CALL_REL)) continue;
    const v = power(s, x.id);
    if (v > bv) { bv = v; best = x.id; }
  }
  return best;
}
export function loomBlock(s: GameState, act: LoomAct): '' | 'gold' | 'help' | 'drill' {
  const foe = loomFoe(s), gold = s.countries[s.player].treasury;
  if (act === 'buy') return gold < buyCost(s, foe) ? 'gold' : '';
  if (act === 'call') return helper(s, foe) < 0 ? 'help' : gold < callCost(s) ? 'gold' : '';
  if (act === 'show') { const w = drillBlock(s, 'show'); return w === 'gold' ? 'gold' : w ? 'drill' : ''; }
  return '';
}
/** Schätzung der Generäle: Gibt der Angreifer nach diesem Schritt auf? */
export function loomHolds(s: GameState, act: LoomAct): boolean {
  const foe = loomFoe(s), p = s.player;
  if (act === 'buy') return true;
  if (act === 'none') return !wouldAttack(s, foe);
  if (act === 'show') return !wouldAttack(s, foe, DRILLS.show.awe);
  const by = helper(s, foe), old = s.guarantees;
  if (by < 0) return false;
  s.guarantees = [...(old ?? []), { by, of: p, since: s.day, fee: CALL_FEE, until: s.day + CALL_TERM }];
  const ok = !wouldAttack(s, foe);
  if (old) s.guarantees = old; else delete s.guarantees;
  return ok;
}
export function meetLoom(s: GameState, act: LoomAct): boolean {
  const foe = loomFoe(s), p = s.player;
  if (foe < 0 || !['buy', 'call', 'show', 'none'].includes(act) || loomBlock(s, act)) return false;
  const k = s.countries[p], x = s.countries[foe];
  let by = foe;
  x.plan!.met = true;
  if (act === 'buy') {
    const v = buyCost(s, foe);
    k.treasury -= v; x.treasury += v;
    addRelation(s, p, foe, BUY_REL);
    addStab(s, p, BUY_STAB);
    s.truces.push({ a: p, b: foe, until: s.day + BUY_TRUCE });
    dropPlan(s, foe);
  } else if (act === 'call') {
    by = helper(s, foe);
    const v = callCost(s);
    k.treasury -= v; s.countries[by].treasury += v;
    (s.guarantees ??= []).push({ by, of: p, since: s.day, fee: CALL_FEE, until: s.day + CALL_TERM });
  } else if (act === 'show') startDrill(s, 'show');
  if (act !== 'none') s.events.push({ type: 'loom', act, on: by });
  return true;
}
export const showCost = (s: GameState): number => drillCost(s, 'show');
