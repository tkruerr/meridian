// Ultimatum: eine Forderung mit Frist statt eines Krieges. Bis zum Ablauf rüsten beide Seiten: Wer Armeen an die
// Grenze stellt, droht glaubhafter. Lehnt das Ziel ab, hat der Forderer ein halbes Jahr lang einen Kriegsgrund,
// der niemanden beunruhigt. Lässt er ihn verstreichen, war es ein Bluff und kostet Ansehen.

import { fameThreat } from './fame';
import { REL_TRIBUTE, REL_TRIBUTE_REFUSED, THREAT_TRIBUTE, TRIBUTE_PRIDE_CHANCE, TRIBUTE_PRIDE_REL } from './balance';
import { canDeclareWar, declareWar } from './actions';
import { defensePower, power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, addThreat, relation } from './diplomacy';
import { DIRS8, neighbor } from './grid';
import { addStab } from './realm';
import { rand } from './rng';
import { atWar, enemiesOf, updateGeography } from './state';
import { applyClause, clauseCost, clauseOptions, isGive, type Clause } from './treaty';
import { demandPower } from './tribute';
import type { GameState } from './types';

export const ULT_DAYS = 20, ULT_DAYS_PLAYER = 30, CLAIM_DAYS = 180, ULT_COOLDOWN = 365, BLUFF_DAYS = 730;
const BORDER = 5; // so nah an der Grenze zählen Armeen als aufmarschiert

/** Bis zu diesem Kräfteverhältnis (Verteidigung : Drohung) gibt das Ziel nach. */
const YIELD: Record<string, number> = { city: 0.35, border: 0.4, vassal: 0.18, free: 0.4, allies: 0.6, back: 0.6, disarm: 0.35, tech: 0.5, humble: 0.55 };
const kind = (c: Clause) => c.split(':')[0];

/** Anteil der eigenen Truppen, der nahe am Gebiet des Ziels steht. `skip`: Orte, die nicht als Aufmarsch zählen. */
export function massed(s: GameState, from: number, to: number, skip?: (cell: number) => boolean): number {
  let all = 0, near = 0;
  for (const a of s.armies) {
    if (a.owner !== from || a.kind === 'fleet') continue;
    all += a.strength;
    if (skip?.(a.cell)) continue;
    let hit = s.owner[a.cell] === to;
    for (const [dx, dy] of DIRS8) for (let r = 1; r <= BORDER && !hit; r++) { const n = neighbor(a.cell, dx * r, dy * r, s.W, s.H); hit = n >= 0 && s.terrain[n] === 1 && s.owner[n] === to; }
    if (hit) near += a.strength;
  }
  return all > 0 ? near / all : 0;
}

/** Aussicht auf Erfolg: Verhältnis der Kräfte und die Grenze, unter der das Ziel nachgibt. */
export function ultimatumAnswer(s: GameState, from: number, to: number, c: Clause): { ok: boolean; ratio: number; need: number } {
  const bluff = (s.countries[from].bluff ?? 0) > s.day ? 0.6 : 1;
  const threat = (demandPower(s, from) + 0.6 * massed(s, from, to) * power(s, from)) * bluff * fameThreat(s, from);
  const busy = enemiesOf(s, to).length ? 0.75 : 1; // wer schon kämpft, scheut eine zweite Front
  const ratio = (defensePower(s, to) * busy) / Math.max(1, threat);
  const need = YIELD[kind(c)] ?? 0;
  return { ok: ratio < need, ratio, need };
}

/** Was sich ohne Krieg fordern lässt (Gold ist Sache der Tributforderung, Reparationen gibt es nur nach Kriegen). */
export function ultimatumOptions(s: GameState, from: number, to: number): Clause[] {
  return [...clauseOptions(s, from, to), 'vassal'].filter((c) => !isGive(c) && YIELD[kind(c)] !== undefined && clauseCost(s, from, to, c) >= 0);
}

export function ultimatumBlock(s: GameState, from: number, to: number): '' | 'no' | 'wait' | 'open' {
  if (!s.cities || !canDeclareWar(s, from, to) || s.countries[to]?.overlord >= 0) return 'no';
  if ((s.ultimata ?? []).some((u) => u.to === to || u.from === from)) return 'open';
  return (s.countries[from].nextUlt ?? 0) > s.day ? 'wait' : '';
}

export function sendUltimatum(s: GameState, from: number, to: number, what: Clause): boolean {
  if (ultimatumBlock(s, from, to) !== '' || !ultimatumOptions(s, from, to).includes(what)) return false;
  s.countries[from].nextUlt = s.day + ULT_COOLDOWN;
  const until = s.day + (to === s.player ? ULT_DAYS_PLAYER : ULT_DAYS);
  (s.ultimata ??= []).push({ from, to, what, until });
  s.events.push({ type: 'ultimatum', from, to, what, phase: 'sent' });
  return true;
}

/** Antwort des Spielers. */
export function answerUltimatum(s: GameState, to: number, from: number, yes: boolean): boolean {
  const u = (s.ultimata ?? []).find((x) => x.from === from && x.to === to);
  if (!u) return false;
  settle(s, u, yes);
  return true;
}

function settle(s: GameState, u: NonNullable<GameState['ultimata']>[number], yes: boolean): void {
  const { from, to, what } = u;
  s.ultimata = s.ultimata!.filter((x) => x !== u);
  if (yes && clauseCost(s, from, to, what) < 0) return; // die Forderung hat sich erledigt
  s.events.push({ type: 'ultimatum', from, to, what, phase: yes ? 'yes' : 'no' });
  if (yes) {
    addRelation(s, from, to, REL_TRIBUTE);
    addThreat(s, from, THREAT_TRIBUTE);
    s.truces.push({ a: from, b: to, until: s.day + 365 });
    applyClause(s, from, to, what);
    updateGeography(s);
    if (from === s.player) bump(s, 'ultimata');
    return;
  }
  addRelation(s, from, to, REL_TRIBUTE_REFUSED);
  (s.claims ??= []).push({ a: from, b: to, until: s.day + CLAIM_DAYS, vow: true });
  if (from !== s.player && canDeclareWar(s, from, to) && defensePower(s, to) < 0.85 * demandPower(s, from)) declareWar(s, from, to);
}

export function ultimatumStep(s: GameState): void {
  for (const u of [...(s.ultimata ?? [])]) {
    if (!canDeclareWar(s, u.from, u.to) || s.countries[u.to].overlord >= 0) { s.ultimata = s.ultimata!.filter((x) => x !== u); continue; }
    if (u.until > s.day) continue;
    if (u.to === s.player) { settle(s, u, false); continue; }
    const proud = relation(s, u.from, u.to) <= TRIBUTE_PRIDE_REL && rand(s) < TRIBUTE_PRIDE_CHANCE;
    settle(s, u, ultimatumAnswer(s, u.from, u.to, u.what).ok && !proud);
  }
  if (!s.claims?.length) return;
  s.claims = s.claims.filter((x) => {
    if (!s.countries[x.a].alive || !s.countries[x.b].alive || atWar(s, x.a, x.b)) return false;
    if (x.until > s.day) return true;
    if (!x.vow) return false; // gewonnen, gekauft oder geerbt: Wer friedlich bleibt, hat nichts versprochen
    // Gedroht und nicht gehandelt: Die nächsten Drohungen nimmt niemand mehr so ernst
    s.countries[x.a].bluff = s.day + BLUFF_DAYS;
    addStab(s, x.a, -5);
    s.events.push({ type: 'ultimatum', from: x.a, to: x.b, what: '', phase: 'bluff' });
    return false;
  });
}

/** Statt gleich anzugreifen, stellt die KI manchmal erst ein Ultimatum (den Spieler warnt sie öfter vor). true, wenn eines unterwegs ist. */
export function aiUltimatum(s: GameState, id: number, to: number): boolean {
  if (!s.cities || (s.claims ?? []).some((x) => x.a === id && x.b === to) || ultimatumBlock(s, id, to) !== '' || rand(s) < (to === s.player ? 0.4 : 0.7)) return false;
  const opt = ultimatumOptions(s, id, to).filter((c) => c !== 'vassal' && ultimatumAnswer(s, id, to, c).ratio < 1.4 * YIELD[kind(c)]);
  if (!opt.length) return false;
  const rank = ['back', 'city', 'border', 'free', 'disarm', 'allies', 'tech', 'humble'];
  opt.sort((a, b) => rank.indexOf(kind(a)) - rank.indexOf(kind(b)));
  return sendUltimatum(s, id, to, opt[0]);
}
