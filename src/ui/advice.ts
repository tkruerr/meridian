// Konkrete Vorschläge für „Lage“: welcher Ausbau in welcher Stadt, welches Abkommen mit wem.

import { MAX_LEVEL, allied, buildBlock, buildCost, canDeclareWar, cellDistance, citiesOf, defensePower, pactBlock, pactSlots, pactsOf, power, warJoiners, type BuildingId, type GameState } from '../sim';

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

export const TARGET_ODDS = 2.2; // so viel stärker als das Ziel samt Beistand muss man mindestens sein
/** Der lohnendste Nachbar für einen Krieg: Seine Bevölkerung zählt, aber nur, wenn man auch gegen seine Freunde klar überlegen ist. -1: keiner. */
export function bestTarget(s: GameState, p: number): { c: number; odds: number; friends: number } | null {
  const mine = power(s, p);
  // Bevölkerung statt Einkommen: Vom Reichtum eines Stadtstaats bleibt nach der Eroberung wenig
  let best: { c: number; odds: number; friends: number } | null = null, top = 0;
  for (const c of s.stats[p].neighbors) {
    const k = s.countries[c];
    if (!k.alive || !canDeclareWar(s, p, c) || allied(s, p, c) || k.overlord === p) continue;
    const odds = mine / Math.max(1, defensePower(s, c));
    if (odds < TARGET_ODDS) continue;
    // Ferne Kriege gehen schlecht aus: Die Truppen kommen spät und fehlen zu Hause
    const v = (Math.max(1, s.stats[c].pop) * Math.min(3, odds)) / (1 + cellDistance(k.capital, s.countries[p].capital, s.W) / 30);
    if (v > top) { top = v; best = { c, odds, friends: warJoiners(s, p, c).length }; }
  }
  return best;
}
