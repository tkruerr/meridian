// Konkrete Vorschläge für „Lage“: welcher Ausbau in welcher Stadt, welches Abkommen mit wem.

import { MAX_LEVEL, buildBlock, buildCost, citiesOf, pactBlock, pactSlots, pactsOf, type BuildingId, type GameState } from '../sim';

/** Der beste bezahlbare Ausbau: in der größten Stadt mit der niedrigsten Stufe, Fabrik vor Universität. */
export function bestBuild(s: GameState, p: number): { city: number; b: BuildingId; cost: number } | null {
  let best: { city: number; b: BuildingId; cost: number } | null = null, top = 0;
  for (const i of citiesOf(s, p)) for (const b of ['factory', 'university'] as const) {
    if (buildBlock(s, p, i, b) !== '') continue;
    const v = Math.sqrt(s.cities![i].pop) * (MAX_LEVEL + 1 - (s.cities![i].b[b] ?? 0)) * (b === 'factory' ? 1.2 : 1);
    if (v > top) { top = v; best = { city: i, b, cost: buildCost(s, p, i, b) }; }
  }
  return best;
}
/** Das reichste Land, das jetzt ein Handelsabkommen unterschreibt; -1: keins. */
export function bestPact(s: GameState, p: number): number {
  if (pactsOf(s, p).length >= pactSlots(s, p)) return -1;
  let best = -1;
  for (const x of s.countries) if (x.alive && pactBlock(s, p, x.id) === '' && (best < 0 || s.stats[x.id].income > s.stats[best].income)) best = x.id;
  return best;
}
