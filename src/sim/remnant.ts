// Der letzte Rest: Hat ein Land kein Heer mehr und nur noch ein paar abgelegene Felder, gibt es auf. Sonst hinge ein längst
// gewonnener Krieg an einer Insel oder Enklave, die niemand erreicht.

import { enemiesOf, heldCells } from './state';
import type { GameState } from './types';
import { captureCell } from './war';

export const REMNANT_CELLS = 3, REMNANT_LOST = 0.8, REMNANT_DAYS = 20, REMNANT_EVERY = 5;

export function remnantStep(s: GameState): void {
  if (!s.cities || s.day % REMNANT_EVERY || !s.wars.length) return;
  const weak = s.countries.filter((c) => c.alive && c.id !== s.player && s.stats[c.id].cells > 0 && s.stats[c.id].cells <= REMNANT_CELLS && enemiesOf(s, c.id).length > 0 && !s.armies.some((a) => a.owner === c.id));
  if (!weak.length) return;
  const n = s.countries.length, held = heldCells(s);
  for (const c of weak) {
    const row = (e: number): number => held[c.id * n + e];
    let all = 0, lost = 0, by = -1;
    for (let e = 0; e < n; e++) all += row(e);
    for (const e of enemiesOf(s, c.id)) { lost += row(e); if (by < 0 || row(e) > row(by)) by = e; }
    // Zwergstaaten, die ihr Land noch haben, sind kein Rest
    if (by < 0 || lost < REMNANT_LOST * all || s.wars.some((w) => (w.a === c.id || w.b === c.id) && s.day - w.start < REMNANT_DAYS)) continue;
    for (const i of s.landCells) if (s.owner[i] === c.id) captureCell(s, i, by);
  }
}
