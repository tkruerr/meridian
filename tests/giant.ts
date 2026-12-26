// Macht den Spieler für Tests zum Großreich: Nachbar um Nachbar fällt, bis das Reich `size` Felder hat.
import type { GameState } from '../src/sim';
import { recruitFree } from '../src/sim/actions';
import { updateGeography, updateStats } from '../src/sim/state';

export function giant(s: GameState, tag: string, size: number, day = 2000): number {
  const p = (s.player = s.countries.findIndex((c) => c.tag === tag)), n = s.countries.length;
  const cells: number[] = new Array(n).fill(0);
  for (const i of s.landCells) if (s.owner[i] < n) cells[s.owner[i]]++;
  while (cells[p] < size) {
    updateGeography(s); updateStats(s);
    const x = s.stats[p].neighbors.filter((c) => s.countries[c].alive && cells[c] + cells[p] < size * 1.5).sort((a, b) => cells[b] - cells[a] || a - b)[0];
    if (x === undefined) break;
    for (const i of s.landCells) if (s.owner[i] === x) s.owner[i] = p;
    cells[p] += cells[x]; cells[x] = 0;
    s.armies = s.armies.filter((a) => a.owner !== x);
    s.countries[x].alive = false; s.countries[x].fellOn = day - 400;
  }
  s.ownerVersion++;
  s.countries[p].heldForeign = s.landCells.reduce((v, i) => v + (s.owner[i] === p && s.core[i] !== p ? 1 : 0), 0);
  s.day = day;
  updateGeography(s); updateStats(s);
  recruitFree(s, p, 14);
  s.countries[p].threat = 70; s.countries[p].treasury = 60 * s.stats[p].income;
  updateStats(s);
  return p;
}
