// Seemächte: Länder mit Marine beginnen das Spiel mit Flotten; die großen kennen auch den Schiffbau schon.

import { homePort } from './actions';
import { ARMY_SIZE } from './balance';
import type { GameState } from './types';

/** Verbände beim Spielstart, grob nach den Marinen von heute. */
const NAVIES: Record<string, number> = {
  US1: 4, CH1: 4, RUS: 2, GB1: 2, JPN: 2, FR1: 2, IND: 2, ITA: 1, KOR: 1, PRK: 1, TWN: 1, TUR: 1, ESP: 1, DEU: 1, EGY: 1, IRN: 1, PAK: 1, BRA: 1, ARG: 1, AU1: 1, IDN: 1, SAU: 1, NL1: 1, VNM: 1, THA: 1, CAN: 1,
};
export const NAVY_SIZE = ARMY_SIZE / 2;

export function startNavies(s: GameState): void {
  if (!s.cities || s.settings.mode === 'equal') return; // gleiche Chancen heißt auch: niemand hat Schiffe
  for (const c of s.countries) {
    const n = c.alive && c.capital >= 0 ? NAVIES[c.tag] ?? 0 : 0, port = n ? homePort(s, c.id, c.capital) : -1;
    if (port < 0) continue;
    if (n > 1 && !c.techs?.includes('navy')) (c.techs ??= []).push('navy');
    for (let k = 0; k < n; k++) s.armies.push({ id: s.nextArmyId++, owner: c.id, cell: port, next: -1, progress: 0, path: [], strength: NAVY_SIZE, morale: 1, battle: false, retreating: false, kind: 'fleet' });
  }
}
