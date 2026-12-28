// Forschungspreis (nur Spieler): Das Land schreibt Gold für die beste Lösung aus. Kluge Köpfe im ganzen Land machen mit, und die laufende
// Forschung spart ein Viertel ihrer Arbeit. Je Fach einmal. Der Preis richtet sich nach den gesparten Tagen. Ohne Zufallsstrom.

import { enemiesOf } from './state';
import { researchRate } from './tech';
import type { GameState } from './types';

export const PRIZE_SHARE = 0.25; // Anteil der ganzen Forschung, den der Preis abnimmt
export const PRIZE_PAY = 0.5; // Tage Einkommen je gespartem Tag; ein Bauplan kostet 0,35, dafür braucht man aber einen Freund, der schon weiter ist
export const PRIZE_LEFT = 1.5; // es muss noch so viel mehr offen sein, als der Preis abnimmt
export const PRIZE_MIN = 10; // ab so vielen gesparten Tagen rät das Spiel dazu
export const PRIZE_IDLE = 90; // so viele Tage Einkommen lässt der Rat in der Kasse
const income = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
export function prizeDays(s: GameState, c: number): number {
  const r = s.countries[c].research;
  return r ? (r.total * PRIZE_SHARE) / Math.max(0.01, researchRate(s, c)) : 0;
}
export const prizeCost = (s: GameState, c: number): number => PRIZE_PAY * prizeDays(s, c) * income(s, c);
export type PrizeBlock = '' | 'none' | 'had' | 'late' | 'gold';
export function prizeBlock(s: GameState, c: number): PrizeBlock {
  const r = s.countries[c]?.research;
  if (!s.cities || !r || s.exile) return 'none';
  if (r.prize) return 'had';
  if (r.left < r.total * PRIZE_SHARE * PRIZE_LEFT) return 'late';
  return s.countries[c].treasury < prizeCost(s, c) ? 'gold' : '';
}
export function givePrize(s: GameState, c: number): boolean {
  if (prizeBlock(s, c) !== '') return false;
  const k = s.countries[c], r = k.research!;
  k.treasury -= prizeCost(s, c);
  r.left -= r.total * PRIZE_SHARE;
  r.prize = true;
  return true;
}
/** Liegt im Frieden viel Gold ungenutzt herum, ist es im Labor gut angelegt. */
export function prizeCounsel(s: GameState): { id: string; cost: number; days: number } | null {
  const p = s.player;
  if (p < 0 || !s.countries[p].alive || prizeBlock(s, p) !== '' || enemiesOf(s, p).length) return null;
  const cost = prizeCost(s, p), days = Math.round(prizeDays(s, p));
  return days < PRIZE_MIN || s.countries[p].treasury - cost < PRIZE_IDLE * income(s, p) ? null : { id: s.countries[p].research!.id, cost, days };
}
