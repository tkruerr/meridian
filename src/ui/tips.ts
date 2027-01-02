// Tipps zu den Möglichkeiten des Spiels: einer nach dem anderen, im Frieden und nur, wenn er gerade etwas nützt.

import { ROLES, SPY_OPS, WONDERS, VASSAL_DEMAND_SCORE, capitalBesieged, restlessLands, warScore, enemiesOf, focusBlock, forgeCost, foundBlock, heartsBlock, heartsNear, leagueOf, relation, restBlock, roleBlock, schemeBlock, upsetBlock, baseBlock, wallBlock, planBlock, beachBlock, newCityBlock, ringGiant, straitsOf, roleCities, roleSlots, citiesOf, shieldOffers, canSpy, wonderBlock, type GameState } from '../sim';
import type { PageId } from './pages';
import type { WindowId } from './windows';

export const FEATURE_GAP = 45; // Tage zwischen zwei Tipps
interface Feature { id: string; w: WindowId; pg?: PageId; from: number; when: (s: GameState, p: number) => boolean }
export const FEATURES: readonly Feature[] = [
  { id: 'ambition', w: 'missions', pg: 'aims', from: 5, when: (s) => !!s.ambitionOffer?.length && !s.ambition },
  { id: 'era', w: 'missions', pg: 'aims', from: 30, when: (s, p) => !!s.era && focusBlock(s, p) === '' },
  { id: 'faction', w: 'state', pg: 'rule', from: 10, when: (s) => !!s.factions?.demand },
  { id: 'insight', w: 'research', pg: 'tree', from: 60, when: (s, p) => !!s.countries[p].research },
  { id: 'role', w: 'cities', pg: 'towns', from: 90, when: (s, p) => roleCities(s, p).length < roleSlots(s, p) && citiesOf(s, p).some((i) => ROLES.some((r) => roleBlock(s, p, i, r) === '')) },
  { id: 'loan', w: 'trade', pg: 'money', from: 100, when: (s, p) => !s.loans?.length && s.countries[p].treasury < 15 * s.stats[p].income },
  { id: 'forge', w: 'military', pg: 'works', from: 130, when: (s, p) => !s.forge && !s.designs && s.countries[p].treasury > forgeCost(s) },
  { id: 'rest', w: 'military', pg: 'forces', from: 75, when: (s, p) => s.stats[p].upkeep > 0.6 * s.stats[p].income && !s.armies.some((a) => a.owner === p && a.rest) && s.armies.some((a) => a.owner === p && restBlock(s, a) === '') },
  { id: 'shield', w: 'state', pg: 'name', from: 120, when: (s, p) => s.stats[p].cells < 60 && shieldOffers(s, p).some((o) => o.why === 'ok') },
  { id: 'league', w: 'council', pg: 'union', from: 150, when: (s, p) => !leagueOf(s, p) && foundBlock(s, p) === '' },
  { id: 'spy', w: 'spy', from: 200, when: (s, p) => s.countries.some((c) => c.id !== p && c.alive && canSpy(s, p, c.id)) && SPY_OPS.length > 0 },
  { id: 'deputy', w: 'state', pg: 'rule', from: 300, when: (s) => !s.deputy },
  { id: 'scheme', w: 'military', pg: 'plans', from: 270, when: (s, p) => !s.scheme && s.countries[p].overlord < 0 && s.stats[p].neighbors.some((n) => schemeBlock(s, n) === '' && relation(s, p, n) < -20) },
  { id: 'upset', w: 'spy', pg: 'upset', from: 330, when: (s, p) => !s.upset && !s.upsetNext && s.countries.some((c) => c.alive && relation(s, p, c.id) < -15 && (c.stab ?? 60) < 56 && (s.stats[p].neighbors.includes(c.id) || c.rival === p) && upsetBlock(s, c.id) === '') },
  { id: 'strait', w: 'trade', pg: 'power', from: 160, when: (s, p) => straitsOf(s, p).length > 0 && !s.straits?.rule },
  { id: 'wall', w: 'military', pg: 'works', from: 220, when: (s, p) => !s.walls && s.stats[p].neighbors.some((n) => wallBlock(s, n) === '' && relation(s, p, n) < -25) },
  { id: 'road', w: 'trade', pg: 'firms', from: 180, when: (s, p) => !s.road && s.countries[p].treasury > 15 * s.stats[p].income && s.countries.some((c) => planBlock(s, c.id) === '') },
  { id: 'beach', w: 'military', pg: 'plans', from: 30, when: (s, p) => !s.beach && enemiesOf(s, p).some((e) => !s.stats[p].neighbors.includes(e) && beachBlock(s, e) === '') },
  { id: 'ring', w: 'military', pg: 'plans', from: 420, when: (s) => !s.ring && ringGiant(s) >= 0 },
  { id: 'hearts', w: 'cities', pg: 'hearts', from: 140, when: (s) => !s.hearts && !s.heartsNext && heartsNear(s).some((n) => heartsBlock(s, n) === '') },
  { id: 'found', w: 'cities', pg: 'found', from: 260, when: (s) => !s.founded && newCityBlock(s) === '' },
  { id: 'base', w: 'military', pg: 'works', from: 380, when: (s, p) => !s.bases && s.countries.some((c) => c.alive && c.id !== p && baseBlock(s, c.id) === '') },
  { id: 'wonder', w: 'wonders', from: 250, when: (s, p) => WONDERS.some((x) => wonderBlock(s, p, x.id) === '') },
];
export function featureTip(s: GameState, seen: ReadonlySet<string>): Feature | null {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p]?.alive || enemiesOf(s, p).length) return null;
  return FEATURES.find((f) => !seen.has('f_' + f.id) && s.day >= f.from && f.when(s, p)) ?? null;
}
/** Gilt noch, was ein Tipp zur Lage erklärt? Nach dem Frieden hilft „Du bist im Krieg“ niemandem mehr. */
export function tipStands(s: GameState, p: number, tip: string): boolean {
  switch (tip) {
    case 'war': return enemiesOf(s, p).length > 0;
    case 'besieged': return capitalBesieged(s, p);
    case 'vassal': return s.wars.some((w) => (w.a === p || w.b === p) && warScore(s, w, p) >= VASSAL_DEMAND_SCORE);
    case 'restless': return restlessLands(s, p).length > 0;
    default: { // Angebote mit Frist: Schwerpunkt der Epoche, Reichsziel, Wunsch einer Kraft
      const f = ['f_era', 'f_ambition', 'f_faction'].includes(tip) && FEATURES.find((x) => 'f_' + x.id === tip);
      return !f || f.when(s, p);
    }
  }
}
