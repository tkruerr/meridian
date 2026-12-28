// Nachtschicht (nur Spieler): Gegen Gold wird auf einer Baustelle auch nachts gearbeitet, die übrige Bauzeit halbiert sich.
// Der Preis ist der Baupreis, anteilig für die Zeit, die noch fehlt. Je Ausbau einmal. Ohne Zufallsstrom.

import { BUILD_DAYS, buildCost, citiesOf } from './cities';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const NIGHT_MIN = 14; // für weniger Tage lohnt sich keine Schicht
export const NIGHT_KEEP = 30; // so viele Tage Einkommen lässt der Rat danach in der Kasse
export const nightLeft = (s: GameState, i: number): number => Math.max(0, (s.cities?.[i]?.job?.done ?? s.day) - s.day);
export function nightCost(s: GameState, c: number, i: number): number {
  const x = s.cities![i], b = x.job?.b;
  return b ? buildCost(s, c, i, b) * Math.min(1, nightLeft(s, i) / (BUILD_DAYS + 60 * (x.b[b] ?? 0))) : 0;
}
export type NightBlock = '' | 'none' | 'had' | 'late' | 'gold';
export function nightBlock(s: GameState, c: number, i: number): NightBlock {
  const x = s.cities?.[i];
  if (!x?.job || s.owner[x.cell] !== c) return 'none';
  if (x.job.night) return 'had';
  if (nightLeft(s, i) < NIGHT_MIN) return 'late';
  return s.countries[c].treasury < nightCost(s, c, i) ? 'gold' : '';
}
export function nightShift(s: GameState, c: number, i: number): boolean {
  if (nightBlock(s, c, i) !== '') return false;
  const job = s.cities![i].job!;
  s.countries[c].treasury -= nightCost(s, c, i);
  job.done = s.day + Math.ceil(nightLeft(s, i) / 2);
  job.night = true;
  return true;
}
/** Im Krieg zählt jeder Tag an einer Festung: die mit der längsten Restzeit. */
export function nightCounsel(s: GameState): { city: number; cost: number; days: number } | null {
  const p = s.player;
  if (p < 0 || !s.cities || !enemiesOf(s, p).length) return null;
  let best = -1;
  for (const i of citiesOf(s, p)) if (s.cities[i].job?.b === 'fort' && nightBlock(s, p, i) === '' && (best < 0 || nightLeft(s, i) > nightLeft(s, best))) best = i;
  if (best < 0) return null;
  const cost = nightCost(s, p, best);
  return s.countries[p].treasury - cost < NIGHT_KEEP * Math.max(0.05, s.stats[p].income) ? null : { city: best, cost, days: Math.floor(nightLeft(s, best) / 2) };
}
