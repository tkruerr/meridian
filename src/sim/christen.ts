// Eigene Städte umbenennen (nur Spieler, kostenlos). Der alte Name bleibt gemerkt: Er führt zurück, und Wahrzeichen und Flusshäfen hängen an ihm.

import type { City, GameState } from './types';

export const CITY_NAME_MAX = 24;
/** Nur Buchstaben, Ziffern und die üblichen Zeichen in Ortsnamen. */
export const cleanName = (x: string): string => x.normalize('NFC').replace(/[’`´]/g, "'").replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, CITY_NAME_MAX).trim();
/** Der ursprüngliche deutsche Name, an dem Besonderheiten der Stadt hängen. */
export const bornName = (x: Pick<City, 'de' | 'was'>): string => x.was?.de ?? x.de;
/** Leerer Name: zurück zum alten. */
export function nameCity(s: GameState, c: number, i: number, name: string): boolean {
  const x = s.cities?.[i], v = cleanName(String(name));
  if (!x || s.owner[x.cell] !== c) return false;
  if (!v || !/[\p{L}\p{N}]/u.test(v) || (x.was && (v === x.was.de || v === x.was.en))) {
    if (!x.was) return false;
    x.de = x.was.de; x.en = x.was.en; delete x.was;
    return true;
  }
  if (v === x.de || v === x.en) return false;
  x.was ??= { de: x.de, en: x.en };
  x.de = x.en = v;
  return true;
}
