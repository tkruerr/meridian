// Absprache mit Mitstreitern: Der Spieler bittet einen Verbündeten oder Vasallen im gemeinsamen Krieg, zuerst sein Land zu
// schützen. Der Verbündete führt sein Heer weiter selbst, stellt Eindringlinge beim Freund aber über eigene Eroberungen.

import { addRelation, linked, relation } from './diplomacy';
import { enemiesOf, atWar } from './state';
import type { GameState } from './types';

export const COVER_DAYS = 180, COVER_COST = 5, COVER_REL = 15; // Dauer, Beziehung je Bitte, nötige Beziehung
export const COVER_WEIGHT = 1.3; // Eindringlinge beim Freund, im Vergleich zu denen im eigenen Land

const shared = (s: GameState, a: number, b: number): boolean => linked(s, a, b) && enemiesOf(s, a).some((e) => atWar(s, b, e));

export type CoverBlock = '' | 'impossible' | 'active' | 'relation';
export function coverBlock(s: GameState, by: number, ally: number): CoverBlock {
  if (!s.countries[ally]?.alive || ally === s.player || !shared(s, by, ally)) return 'impossible';
  if (coverOf(s, ally) === by) return 'active';
  return relation(s, by, ally) < COVER_REL ? 'relation' : '';
}
export function askCover(s: GameState, by: number, ally: number): boolean {
  if (coverBlock(s, by, ally) !== '') return false;
  s.countries[ally].cover = { by, until: s.day + COVER_DAYS };
  addRelation(s, by, ally, -COVER_COST);
  return true;
}
/** Welches Land schützt `id` gerade auf Bitte? -1: keines. */
export function coverOf(s: GameState, id: number): number {
  const c = s.countries[id].cover;
  return c && c.until > s.day && shared(s, id, c.by) ? c.by : -1;
}
