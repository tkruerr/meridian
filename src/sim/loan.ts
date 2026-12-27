// Kredite: Gold sofort, zurückgezahlt über zwei Jahre mit Zinsen. Der Spieler leiht bei reichen Ländern oder
// verleiht selbst. Wer nicht zahlt oder seinen Geldgeber angreift, verliert Ansehen und bekommt jahrelang nichts mehr.

import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { stability } from './mods';
import { addStab } from './realm';
import { atWar, updateStats } from './state';
import type { GameState, Loan } from './types';

export const LOAN_DAYS = 730;
export const LOAN_SIZES = [60, 120, 200] as const; // Tage Einkommen des Schuldners
export const LOAN_MAX = 3;
export const LOAN_BAN = 3 * 365;
export const DEFAULT_REL = -50;
export const DEFAULT_REL_ALL = -8;
export const DEFAULT_STAB = -8;
export const FORGIVE_REL = 35;
export const LEND_REL = 12;

const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
export const debtsOf = (s: GameState, c: number): Loan[] => (s.loans ?? []).filter((l) => l.b === c);
export const creditsOf = (s: GameState, c: number): Loan[] => (s.loans ?? []).filter((l) => l.a === c);
export const loanLeft = (l: Loan): number => l.pay * l.left;
/** Vorzeitig zurückzahlen spart die Hälfte der restlichen Zinsen. */
export const loanPayoff = (l: Loan): number => loanLeft(l) * (1 - (0.5 * l.rate) / (1 + l.rate));
export const loanSum = (s: GameState, to: number, size: number): number => inc(s, to) * LOAN_SIZES[size];
/** Zinssatz über die ganze Laufzeit: gute Beziehungen senken ihn, Schulden, Unruhe und hohe Summen treiben ihn. */
export function loanRate(s: GameState, from: number, to: number, size: number): number {
  return Math.max(0.08, 0.16 + 0.04 * size - Math.max(0, relation(s, from, to)) / 1000 + 0.1 * debtsOf(s, to).length + (stability(s, to) < 40 ? 0.1 : 0));
}
export type LoanBlock = '' | 'war' | 'relation' | 'poor' | 'ban' | 'max' | 'have' | 'need' | 'gold' | 'size';
/** Darf `from` an `to` verleihen? Einer von beiden ist der Spieler. */
export function loanBlock(s: GameState, from: number, to: number, size: number): LoanBlock {
  if (!(LOAN_SIZES as readonly number[])[size]) return 'size';
  if (from === to || !s.countries[from]?.alive || !s.countries[to]?.alive || atWar(s, from, to)) return 'war';
  if (debtsOf(s, to).some((l) => l.a === from) || creditsOf(s, to).some((l) => l.b === from)) return 'have';
  if (debtsOf(s, to).length >= LOAN_MAX) return 'max';
  if (to === s.player && (s.loanBan ?? 0) > s.day) return 'ban';
  if (relation(s, from, to) < (to === s.player ? 0 : -10)) return 'relation';
  const sum = loanSum(s, to, size), gold = s.countries[from].treasury;
  if (from === s.player) return gold < sum ? 'gold' : s.countries[to].treasury > 60 * inc(s, to) ? 'need' : '';
  return gold < 1.5 * sum ? 'poor' : '';
}
export function lend(s: GameState, from: number, to: number, size: number): boolean {
  if ((from !== s.player && to !== s.player) || loanBlock(s, from, to, size) !== '') return false;
  const sum = loanSum(s, to, size), rate = loanRate(s, from, to, size);
  s.countries[from].treasury -= sum;
  s.countries[to].treasury += sum;
  (s.loans ??= []).push({ a: from, b: to, sum, rate, pay: (sum * (1 + rate)) / LOAN_DAYS, left: LOAN_DAYS });
  if (from === s.player) { addRelation(s, from, to, LEND_REL); bump(s, 'loans'); }
  s.events.push({ type: 'loan', how: 'new', a: from, b: to, gold: sum });
  updateStats(s);
  return true;
}
const drop = (s: GameState, l: Loan) => { s.loans = s.loans!.filter((x) => x !== l); };
const find = (s: GameState, a: number, b: number) => (s.loans ?? []).find((l) => l.a === a && l.b === b);

export function repay(s: GameState, by: number, to: number): boolean {
  const l = find(s, to, by);
  if (!l || s.countries[by].treasury < loanPayoff(l)) return false;
  const gold = loanPayoff(l);
  s.countries[by].treasury -= gold;
  s.countries[to].treasury += gold;
  drop(s, l);
  addRelation(s, by, to, 5);
  s.events.push({ type: 'loan', how: 'done', a: to, b: by, gold });
  updateStats(s);
  return true;
}
/** Kleinere Raten aushandeln: Jeder Kredit läuft einmal doppelt so lange, kostet zusammen aber mehr und verärgert den Geldgeber. */
export const STRETCH_PAY = 0.5, STRETCH_MORE = 1.15, STRETCH_REL = -8;
export const stretchable = (s: GameState): Loan[] => debtsOf(s, s.player).filter((l) => !l.slow && l.left > 60);
export const stretchSave = (s: GameState): number => stretchable(s).reduce((n, l) => n + l.pay * (1 - STRETCH_PAY), 0);
export function stretchLoans(s: GameState): number {
  const list = stretchable(s);
  for (const l of list) { l.left = Math.ceil((l.left * STRETCH_MORE) / STRETCH_PAY); l.pay *= STRETCH_PAY; l.slow = true; addRelation(s, l.b, l.a, STRETCH_REL); }
  if (list.length) updateStats(s);
  return list.length;
}
/** Zahlung einstellen: Der Geldgeber ist wütend, die Welt misstrauisch. */
export function defaultLoan(s: GameState, by: number, to: number): boolean {
  const l = find(s, to, by);
  if (!l) return false;
  drop(s, l);
  addRelation(s, by, to, DEFAULT_REL);
  if (by === s.player) {
    s.loanBan = s.day + LOAN_BAN;
    for (const c of s.countries) if (c.alive && c.id !== by && c.id !== to) addRelation(s, by, c.id, DEFAULT_REL_ALL);
    addStab(s, by, DEFAULT_STAB);
  }
  s.events.push({ type: 'loan', how: 'default', a: to, b: by, gold: loanLeft(l) });
  updateStats(s);
  return true;
}
export function forgive(s: GameState, by: number, to: number): boolean {
  const l = find(s, by, to);
  if (!l) return false;
  drop(s, l);
  addRelation(s, by, to, FORGIVE_REL);
  s.events.push({ type: 'loan', how: 'forgive', a: by, b: to, gold: loanLeft(l) });
  updateStats(s);
  return true;
}
/** Kriegserklärung von a an b: Greift der Schuldner an, ist das ein Zahlungsausfall; greift der Geldgeber an, ist die Schuld erledigt. */
export function loanWar(s: GameState, a: number, b: number): void {
  if (find(s, b, a)) defaultLoan(s, a, b);
  const l = find(s, a, b);
  if (l) { drop(s, l); s.events.push({ type: 'loan', how: 'void', a, b, gold: loanLeft(l) }); }
}
export function loanStep(s: GameState): void {
  if (!s.loans?.length) return;
  for (const l of s.loans.slice()) {
    if (!s.countries[l.a].alive || !s.countries[l.b].alive || atWar(s, l.a, l.b)) {
      drop(s, l);
      s.events.push({ type: 'loan', how: 'void', a: l.a, b: l.b, gold: loanLeft(l) });
    } else if (l.b !== s.player && s.countries[l.b].treasury < -10 * inc(s, l.b)) defaultLoan(s, l.b, l.a);
    else if (--l.left <= 0) { drop(s, l); s.events.push({ type: 'loan', how: 'done', a: l.a, b: l.b, gold: 0 }); }
  }
}
