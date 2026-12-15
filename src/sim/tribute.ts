// Tributforderung: ein Ultimatum ohne Krieg. Ein starkes Land verlangt von einem schwachen Nachbarn Gold.
// Wer deutlich unterlegen ist, zahlt; wer ablehnt, riskiert einen Angriff. Spieler entscheiden selbst
// (binnen TRIBUTE_ANSWER_DAYS, sonst gilt es als abgelehnt), KI-Länder sofort.

import { DEMAND_COOLDOWN_DAYS, REL_TRIBUTE, REL_TRIBUTE_REFUSED, THREAT_TRIBUTE, TRIBUTE_ANSWER_DAYS, TRIBUTE_DAYS, TRIBUTE_POWER_RATIO, TRIBUTE_PRIDE_CHANCE, TRIBUTE_PRIDE_REL } from './balance';
import { canDeclareWar, declareWar } from './actions';
import { defensePower, power } from './ai-diplomacy';
import { addRelation, addThreat, alliesOf, allied, relation } from './diplomacy';
import { rand } from './rng';
import { atWar } from './state';
import type { GameState } from './types';

/** Stärke, die hinter einer Forderung steht: das Land selbst und seine Verbündeten. */
export function demandPower(s: GameState, c: number): number {
  return power(s, c) + alliesOf(s, c).reduce((v, a) => v + power(s, a), 0);
}

/** Gold, das gefordert wird: einige Monate Einkommen, höchstens der halbe Schatz. */
export function tributeAmount(s: GameState, to: number): number {
  const k = s.countries[to];
  return Math.max(0, Math.min(k.treasury * 0.5, Math.max(0.01, s.stats[to].income) * TRIBUTE_DAYS));
}

/** Würde `to` zahlen? `ratio` ist seine Verteidigungskraft im Verhältnis zur Stärke des Forderers. */
export function tributeAnswer(s: GameState, from: number, to: number): { ok: boolean; ratio: number } {
  const ratio = defensePower(s, to) / Math.max(1, demandPower(s, from));
  return { ok: ratio < TRIBUTE_POWER_RATIO, ratio };
}

export function canDemandTribute(s: GameState, from: number, to: number): boolean {
  const a = s.countries[from], b = s.countries[to];
  if (!a || !b || from === to || !a.alive || !b.alive || a.overlord >= 0 || b.overlord >= 0) return false;
  if ((a.nextDemand ?? 0) > s.day || atWar(s, from, to) || allied(s, from, to)) return false;
  if ((s.tributeDemands ?? []).some((d) => d.to === to)) return false;
  return s.stats[from].neighbors.includes(to) && tributeAmount(s, to) >= 1;
}

export function demandTribute(s: GameState, from: number, to: number): boolean {
  if (!canDemandTribute(s, from, to)) return false;
  s.countries[from].nextDemand = s.day + DEMAND_COOLDOWN_DAYS;
  if (to === s.player) {
    (s.tributeDemands ??= []).push({ from, to, until: s.day + TRIBUTE_ANSWER_DAYS });
    s.events.push({ type: 'tributeDemand', from, to });
    return true;
  }
  // Erzfeinde zahlen oft nicht einmal unter Druck: lieber Krieg als Demütigung
  const proud = relation(s, to, from) <= TRIBUTE_PRIDE_REL && rand(s) < TRIBUTE_PRIDE_CHANCE;
  if (tributeAnswer(s, from, to).ok && !proud) payTribute(s, from, to);
  else refuseTribute(s, from, to);
  return true;
}

function settle(s: GameState, from: number, to: number): boolean {
  const list = s.tributeDemands ?? [];
  const i = list.findIndex((d) => d.from === from && d.to === to);
  if (i >= 0) list.splice(i, 1);
  return i >= 0;
}

/** Spieler beantwortet eine offene Forderung. */
export function answerTribute(s: GameState, to: number, from: number, pay: boolean): boolean {
  if (!(s.tributeDemands ?? []).some((d) => d.from === from && d.to === to)) return false;
  if (pay) payTribute(s, from, to); else refuseTribute(s, from, to);
  return true;
}

function payTribute(s: GameState, from: number, to: number): void {
  settle(s, from, to);
  const gold = tributeAmount(s, to);
  s.countries[to].treasury -= gold;
  s.countries[from].treasury += gold;
  addRelation(s, from, to, REL_TRIBUTE);
  addThreat(s, from, THREAT_TRIBUTE);
  s.events.push({ type: 'tribute', from, to, gold, paid: true });
}

function refuseTribute(s: GameState, from: number, to: number): void {
  settle(s, from, to);
  addRelation(s, from, to, REL_TRIBUTE_REFUSED);
  s.events.push({ type: 'tribute', from, to, gold: 0, paid: false });
  // Eine abgelehnte Forderung der KI ist eine Drohung, die sie oft wahr macht
  if (from !== s.player && canDeclareWar(s, from, to) && defensePower(s, to) < 0.6 * demandPower(s, from) && rand(s) < 0.6) declareWar(s, from, to);
}

/** Unbeantwortete Forderungen an den Spieler gelten nach Ablauf als abgelehnt. */
export function tributeStep(s: GameState): void {
  const list = s.tributeDemands;
  if (!list?.length) return;
  for (const d of [...list]) {
    if (!s.countries[d.from].alive || !s.countries[d.to].alive) settle(s, d.from, d.to);
    else if (d.until <= s.day) refuseTribute(s, d.from, d.to);
  }
}
