// Woraus sich die Kriegsbilanz zusammensetzt, als kurze Gründe statt als Zahl
import type { GameState, War } from '../sim';
import { capitalScore, territoryScore, warScore } from '../sim/actions';

export interface WarWhy { good: string[]; bad: string[] }
const LEAST = 0.05; // darunter fällt ein Grund nicht ins Gewicht
/** Textschlüssel der Gründe aus Sicht von `side`, der gewichtigste zuerst. */
export function warWhyKeys(s: GameState, w: War, side: number): WarWhy {
  const land = territoryScore(w, side), cap = capitalScore(s, w, side), men = warScore(s, w, side) - land - cap;
  const all: [string, number][] = [['cap', cap], ['land', land], ['men', men]];
  const pick = (sign: number) => all.filter(([, v]) => v * sign >= LEAST).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([k]) => `ww_${k}${sign > 0 ? '1' : '0'}`);
  return { good: pick(1), bad: pick(-1) };
}
