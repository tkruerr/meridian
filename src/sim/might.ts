// Kräftevergleich für die Karte: Worauf träfe der Spieler, griffe er dieses Land an? Gerechnet mit allen, die ihm beistehen.

import { power, resistance } from './ai-diplomacy';
import { linked } from './diplomacy';
import type { GameState } from './types';

/** Obergrenzen der Stufen 0 (viel schwächer) bis 3 (stärker); darüber liegt 4 (viel stärker). Wie die Wörter im Länderfeld. */
export const MIGHT_STEPS: readonly number[] = [0.4, 0.8, 1.25, 2.5];
/** Verhältnis der Gegenseite zu uns. */
export const mightRatio = (s: GameState, c: number): number => resistance(s, s.player, c) / Math.max(1, power(s, s.player));
/** Stufe je Land: 0 bis 4, −1 für uns selbst, −2 für Verbündete, Vasallen und den Lehnsherrn. */
export function mightOf(s: GameState, c: number): number {
  if (c === s.player) return -1;
  if (linked(s, s.player, c)) return -2;
  const r = mightRatio(s, c), i = MIGHT_STEPS.findIndex((x) => r <= x);
  return i < 0 ? MIGHT_STEPS.length : i;
}
