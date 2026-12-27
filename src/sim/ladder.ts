// Die Rangliste als Ziel (nur Spieler): Wer zum ersten Mal in die besten 75, 50, 35 … vorstößt, darf sich etwas aussuchen. Und einmal im
// Jahr wettet ein Land, das weiter oben steht, dass man es nicht überholt. Wer verliert, zahlt oder löst seine Wettschuld albern ein.
// So hat auch ein friedliches Land immer ein nächstes Ziel. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState, LadderAct } from './types';
import { ranking } from './victory';

export const LADDER_STEPS: readonly number[] = [150, 125, 100, 75, 50, 35, 25, 15, 10, 5, 3, 1];
export const LADDER_FROM = 60, LADDER_EVERY = 10, LADDER_OPEN = 30, LADDER_FEAST = 6, LADDER_FUND = 25, LADDER_BRAINS = 0.4;
export const BET_FIRST = 170, BET_GAP = 180, BET_REFUSED = 365, BET_DAYS = 240, BET_LOSE = 12, BET_NEAR = 12, BET_FAR = 40, BET_STEPS = 6, BET_REL = 6; // Einsatz und Gewinn in Tagen Einkommen
export const DEBT_SILLY = -2, DEBT_SILLY_REL = 12, DEBT_DODGE_REL = -25, DEBT_FUN = 6;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const rankOf = (s: GameState, c: number): number => ranking(s).findIndex((x) => x.id === c) + 1;
export const ladderOpen = (s: GameState): boolean => !!s.ladder?.card && here(s);
export const ladderActs = (s: GameState): readonly LadderAct[] => { const c = s.ladder?.card; return c === 'top' ? ['feast', 'fund', 'brains'] : c === 'ask' ? (s.ladder!.far === undefined ? ['near', 'no'] : ['near', 'far', 'no']) : c === 'debt' ? ['pay', 'silly', 'dodge'] : []; };
/** Gold je Antwort: beim Wetten der Gewinn, sonst was es bringt oder kostet. */
export const ladderGold = (s: GameState, act: LadderAct): number => (act === 'fund' ? income(s) * LADDER_FUND : act === 'near' ? income(s) * BET_NEAR : act === 'far' ? income(s) * BET_FAR : act === 'pay' ? s.ladder?.bet?.lose ?? 0 : 0);
export const betStake = (s: GameState): number => income(s) * BET_LOSE;
export const ladderBlock = (s: GameState, act: LadderAct): '' | 'gold' | 'idle' => (act === 'brains' && !s.countries[s.player].research ? 'idle' : act === 'pay' && ladderGold(s, act) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '');
/** Die nächste Stufe, die noch zu erreichen ist. */
export const ladderNext = (s: GameState): number | undefined => LADDER_STEPS.find((n) => n < (s.ladder?.best ?? Infinity));
const fit = (s: GameState, c: number): boolean => s.countries[c].alive && !atWar(s, s.player, c) && s.countries[c].overlord !== s.player && s.countries[s.player].overlord !== c && relation(s, s.player, c) > -60;

export function meetLadder(s: GameState, act: LadderAct): boolean {
  if (!ladderOpen(s) || !ladderActs(s).includes(act) || ladderBlock(s, act)) return false;
  const l = s.ladder!, p = s.player, k = s.countries[p], gold = ladderGold(s, act), foe = l.bet?.foe ?? (act === 'far' ? l.far : l.near), day = s.day;
  if (act === 'feast') addStab(s, p, LADDER_FEAST);
  else if (act === 'fund') k.treasury += gold;
  else if (act === 'brains') k.research!.left = Math.max(1, k.research!.left - k.research!.total * LADDER_BRAINS);
  else if (act === 'near' || act === 'far') l.bet = { foe: foe!, until: day + BET_DAYS, win: gold, lose: betStake(s) };
  else if (act === 'pay') { k.treasury -= gold; s.countries[foe!].treasury += gold; }
  else if (act === 'silly') { addStab(s, p, DEBT_SILLY); addRelation(s, p, foe!, DEBT_SILLY_REL); }
  else if (act === 'dodge') addRelation(s, p, foe!, DEBT_DODGE_REL);
  if (l.card === 'debt') delete l.bet;
  if (l.card === 'ask') l.next = day + BET_REFUSED;
  delete l.card; delete l.until; delete l.near; delete l.far;
  s.events.push({ type: 'ladder', how: act, ...(foe === undefined ? {} : { foe }), ...(gold ? { gold } : {}) });
  return true;
}
/** Eine Wette ist vorbei: Wer steht weiter oben? Im Krieg miteinander gilt sie nicht mehr. */
function settle(s: GameState): void {
  const l = s.ladder!, b = l.bet!, p = s.player;
  if (s.countries[b.foe].alive && atWar(s, p, b.foe)) { delete l.bet; s.events.push({ type: 'ladder', how: 'off', foe: b.foe }); return; }
  if (s.day < b.until || l.card) return;
  const won = !s.countries[b.foe].alive || rankOf(s, p) < rankOf(s, b.foe);
  l.next = s.day + BET_GAP;
  if (!won) { open(s, 'debt', { foe: b.foe }); return; }
  s.countries[p].treasury += b.win;
  addRelation(s, p, b.foe, BET_REL);
  delete l.bet;
  s.events.push({ type: 'ladder', how: 'won', foe: b.foe, gold: b.win });
}
function open(s: GameState, card: 'top' | 'ask' | 'debt', more: { foe?: number; n?: number } = {}): void {
  s.ladder!.card = card; s.ladder!.until = s.day + LADDER_OPEN;
  s.events.push({ type: 'ladder', how: card, ...more });
}
export function ladderStep(s: GameState): void {
  if (!here(s)) { delete s.ladder; return; }
  const l = s.ladder;
  if (l?.card && s.day >= l.until!) { // Keine Antwort: ein Fest, keine Wette, und Schulden werden bezahlt, solange Gold da ist
    meetLadder(s, l.card === 'top' ? 'feast' : l.card === 'ask' ? 'no' : ladderBlock(s, 'pay') ? 'silly' : 'pay');
    return;
  }
  if (s.day < LADDER_FROM || s.day % LADDER_EVERY) return;
  const list = ranking(s), rank = list.findIndex((x) => x.id === s.player) + 1;
  if (!l) { s.ladder = { best: rank, next: Math.max(s.day + LADDER_EVERY, BET_FIRST) }; return; }
  if (l.card) return;
  const step = ladderNext(s);
  if (step !== undefined && rank <= step && quiet(s)) { // gleich mehrere Stufen auf einmal: Es zählt die höchste
    l.best = LADDER_STEPS.filter((n) => rank <= n).at(-1)!;
    open(s, 'top', { n: l.best });
    return;
  }
  if (l.bet) { settle(s); return; }
  if (s.day < l.next || enemiesOf(s, s.player).length || !quiet(s)) return;
  // Direkt darüber und einige Plätze höher; ganz oben wettet der Verfolger, dass er vorbeizieht
  const up = list.slice(0, rank - 1).reverse().map((x) => x.id).filter((c) => fit(s, c)), near = up[0] ?? list.slice(rank).map((x) => x.id).find((c) => fit(s, c));
  if (near === undefined) return;
  l.near = near;
  const far = up[Math.min(up.length - 1, BET_STEPS)];
  if (far !== undefined && far !== near) l.far = far;
  open(s, 'ask', { foe: near });
}
