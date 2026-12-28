// Neue Viertel (nur Spieler): Zwergstaaten haben keinen Platz für eine zweite Stadt. Sie bauen stattdessen ihre Hauptstadt um.
// Ein Viertel wächst zwei Jahre, bringt in drei Schritten mehr Einkommen und danach für immer einen eigenen Vorteil.

import { FOUND_GAIN, FOUND_PAY, FOUND_STAB, foundGold, foundPay, newCityBlock } from './found';
import { enemiesOf } from './state';
import type { GameState, QuarterId } from './types';

export const QUARTER_IDS: readonly QuarterId[] = ['bank', 'campus', 'old'];
export const QUARTER_DAYS = [240, 480, 720];
export const QUARTER_KEEP = 15; // so viele Tage Einkommen bleiben nach dem Rat in der Kasse; ein Viertel zahlt sich schneller aus als eine Stadt
const MONTH = 30;
export type QuarterBlock = '' | 'none' | 'full' | 'busy' | 'war' | 'gold';
/** Nur ohne jeden Bauplatz für eine Stadt; ein Viertel nach dem anderen, jedes einmal. */
export function quarterBlock(s: GameState, id?: QuarterId): QuarterBlock {
  const p = s.player, k = s.countries[p];
  if (!s.cities || !k?.alive || s.exile || (id && !QUARTER_IDS.includes(id))) return 'none';
  if (k.quarter) return 'busy';
  if ((k.quarters?.length ?? 0) >= QUARTER_IDS.length) return 'full';
  if (id && k.quarters?.includes(id)) return 'none';
  if (enemiesOf(s, p).length) return 'war';
  if (newCityBlock(s) !== 'space') return 'none';
  return k.treasury < foundPay(s) ? 'gold' : '';
}
export function buildQuarter(s: GameState, id: QuarterId): boolean {
  if (!id || quarterBlock(s, id) !== '') return false;
  const k = s.countries[s.player];
  k.treasury -= foundPay(s);
  k.quarter = { id, grow: 0 };
  s.events.push({ type: 'quarter', how: 'new', id });
  return true;
}
/** Welches Viertel lohnt sich jetzt? Zuerst Gold, bei schlechter Stimmung die Altstadt, mit der Vorgabe „Universitäten“ der Campus. */
export function quarterCounsel(s: GameState): { id: QuarterId; cost: number; gain: number } | null {
  const k = s.countries[s.player], cost = s.player < 0 ? 0 : foundPay(s);
  if (!k?.alive || (k.stab ?? 60) < FOUND_STAB || k.treasury < cost * (1 + QUARTER_KEEP / FOUND_PAY) || quarterBlock(s) !== '') return null;
  const order: QuarterId[] = (k.stab ?? 60) < 55 ? ['old', 'bank', 'campus'] : s.deputy?.lean === 'mind' ? ['campus', 'bank', 'old'] : ['bank', 'campus', 'old'];
  return { id: order.find((x) => !k.quarters?.includes(x))!, cost, gain: foundGold(s) };
}
export const quarterStage = (grow: number): number => QUARTER_DAYS.filter((d) => grow >= d).length;
export function quarterStep(s: GameState): void {
  const p = s.player, k = s.countries[p], q = k?.quarter;
  if (!q || !k.alive || s.exile || s.day % MONTH !== 20 || (k.stab ?? 60) < FOUND_STAB) return;
  const was = quarterStage(q.grow);
  q.grow += MONTH;
  if (quarterStage(q.grow) === was) return;
  let sum = 0;
  for (const c of s.landCells) if (s.owner[c] === p && s.core[c] === p) sum += s.cellIncome[c];
  if (s.owner[k.capital] === p) s.cellIncome[k.capital] += sum * FOUND_GAIN;
  const done = q.grow >= QUARTER_DAYS[2];
  if (done) { (k.quarters ??= []).push(q.id); delete k.quarter; }
  s.events.push({ type: 'quarter', how: done ? 'done' : 'grown', id: q.id });
}
