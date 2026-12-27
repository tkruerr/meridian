// Ein Schritt näher ans Ziel (nur Spieler): Für das Reichsziel und für laufende Aufträge der nächste sinnvolle Handgriff,
// als fertiger Befehl. Fehlt nur das Gold, steht dabei, wie lange es noch dauert. Ohne Zufall, ändert nichts am Spielstand.

import { dayNet } from './flows';
import { canImproveRelations, canRecruitKind, improveCost, recruitCost, type Command } from './actions';
import { bestPact, bestTarget } from './advice';
import { power } from './ai-diplomacy';
import { ambitionProgress, rivalOf } from './ambition';
import { ARMY_SIZE } from './balance';
import { buildBlock, buildCost, citiesOf } from './cities';
import { lobbyCounsel, techCounsel, voteCounsel } from './counsel';
import { allianceAnswer, alliesOf, canAlly, relation } from './diplomacy';
import { FRIEND_NEAR } from './advice';
import { cellDistance } from './grid';
import { WONDERS } from './mods';
import { calmRemedy } from './remedy';
import { enemiesOf } from './state';
import { RES_BUDGET } from './tech';
import type { BuildingId, DeputyArea, GameState } from './types';
import { canAppoint, generalCost, generalCount, generalSlots } from './units';
import { rivalDone, WONDER_DAYS, wonderBlock, wonderCost } from './wonders';

export type StrideAct = 'build' | 'ally' | 'woo' | 'pact' | 'fleet' | 'army' | 'general' | 'wonder' | 'calm' | 'study' | 'budget' | 'vote' | 'lobby' | 'target' | 'rival';
/** `what`: Gebäude, Wunder oder Technologie; `days`: So lange fehlt noch das Gold (0: geht sofort). Ohne Befehl zeigt der Schritt nur ein Land. */
export interface Stride { act: StrideAct; cmds: Command[]; cost: number; days: number; c?: number; city?: number; what?: string; n?: number }
export const STRIDE_AREA: Partial<Record<StrideAct, DeputyArea>> = { build: 'eco', pact: 'eco', ally: 'abroad', woo: 'abroad', vote: 'abroad', lobby: 'abroad', fleet: 'army', army: 'army', general: 'army', wonder: 'science', study: 'science', budget: 'science', calm: 'home' };
export const LEAGUE_REL = 40, STRIDE_WAIT = 400;

function make(s: GameState, act: StrideAct, cmds: Command[], cost = 0, more: Partial<Stride> = {}): Stride | null {
  const p = s.player, miss = cost - s.countries[p].treasury, net = dayNet(s, p);
  const days = miss <= 0 ? 0 : net > 0 ? Math.ceil(miss / net) : Infinity;
  return days > STRIDE_WAIT ? null : { act, cmds, cost, days, ...more }; // was in weiter Ferne liegt, hilft jetzt nicht
}
function build(s: GameState, p: number, kinds: readonly BuildingId[]): Stride | null {
  let best: { i: number; b: BuildingId; cost: number } | null = null, top = 0;
  for (const i of citiesOf(s, p)) for (const b of kinds) {
    if (!['', 'gold'].includes(buildBlock(s, p, i, b))) continue;
    const cost = buildCost(s, p, i, b), v = Math.sqrt(s.cities![i].pop) / cost;
    if (v > top) { top = v; best = { i, b, cost }; }
  }
  return best && make(s, 'build', [{ t: 'city', city: best.i, b: best.b }], best.cost, { city: best.i, what: best.b });
}
/** Ein neues Bündnis; will gerade niemand, dann ein Besuch bei dem Land, das am ehesten zu gewinnen ist. `warm`: auch Verbündete zählen erst ab guter Beziehung. */
function friend(s: GameState, p: number, warm: boolean): Stride | null {
  const cool = warm ? alliesOf(s, p).filter((a) => relation(s, p, a) < LEAGUE_REL).sort((a, b) => relation(s, p, b) - relation(s, p, a) || a - b)[0] : undefined;
  // Nahe und starke Freunde nützen mehr als ein ferner Zwerg, auch wenn der schneller zu gewinnen wäre
  const mine = Math.max(1, power(s, p)), home = s.countries[p].capital;
  const worth = (x: number) => relation(s, p, x) + 25 * Math.min(1, power(s, x) / mine) + (cellDistance(s.countries[x].capital, home, s.W) <= FRIEND_NEAR ? 25 : 0);
  let ally = -1, woo = cool ?? -1, top = -Infinity;
  for (const x of s.countries) {
    if (!canAlly(s, p, x.id)) continue;
    if (allianceAnswer(s, x.id, p).ok) { if (ally < 0 || power(s, x.id) > power(s, ally)) ally = x.id; }
    else if (cool === undefined && relation(s, p, x.id) >= -20) { const v = worth(x.id); if (v > top) { top = v; woo = x.id; } }
  }
  if (ally >= 0) return make(s, 'ally', [{ t: 'proposeAlliance', target: ally }], 0, { c: ally });
  if (woo < 0 || s.countries[p].nextImprove > s.day) return null;
  const x = make(s, 'woo', [{ t: 'improveRelations', target: woo }], improveCost(s, p), { c: woo });
  return x && (x.days || canImproveRelations(s, p, woo)) ? x : null;
}
function study(s: GameState, p: number): Stride | null {
  const x = techCounsel(s), k = s.countries[p], st = s.stats[p], b = k.resBudget ?? 0;
  if (x) return make(s, 'study', [{ t: 'research', id: x.id, after: true }], 0, { what: x.id });
  return b < RES_BUDGET.length - 1 && st.upkeep + (RES_BUDGET[b + 1].cost - RES_BUDGET[b].cost) * st.income < 0.85 * st.income ? make(s, 'budget', [{ t: 'resBudget', level: b + 1 }]) : null;
}
function target(s: GameState, p: number): Stride | null {
  const x = enemiesOf(s, p).length ? null : bestTarget(s, p);
  return x && make(s, 'target', [], 0, { c: x.c });
}
/** Der nächste Schritt für einen Auftrag (missions.ts) oder ein Reichsziel (ambition.ts). null: gerade nichts Sinnvolles zu tun. */
export function strideFor(s: GameState, id: string): Stride | null {
  const p = s.player;
  if (p < 0 || !s.cities || !s.countries[p].alive) return null;
  const war = enemiesOf(s, p).length > 0;
  switch (id) {
    case 'tech': case 'savants': return study(s, p);
    case 'build': return build(s, p, ['factory', 'university', 'barracks', 'fort']);
    case 'income': case 'works': return build(s, p, ['factory']);
    case 'bastion': return build(s, p, ['fort']);
    case 'ally': return friend(s, p, false);
    case 'league': return friend(s, p, true);
    case 'pacts': case 'traders': { const c = bestPact(s, p); return c < 0 ? null : make(s, 'pact', [{ t: 'pact', target: c }], 0, { c }); }
    case 'army': return s.stats[p].upkeep < 0.7 * s.stats[p].income && s.countries[p].manpower >= ARMY_SIZE ? make(s, 'army', [{ t: 'recruit' }], recruitCost(s, p)) : null;
    case 'waves': return canRecruitKind(s, p, 'fleet') ? (s.stats[p].upkeep < 0.8 * s.stats[p].income && s.countries[p].manpower >= ARMY_SIZE ? make(s, 'fleet', [{ t: 'recruit', kind: 'fleet' }], recruitCost(s, p, ARMY_SIZE, 'fleet')) : null)
      : make(s, 'study', [{ t: 'research', id: 'navy' }], 0, { what: 'navy' });
    case 'general': {
      const a = generalCount(s, p) < generalSlots(s, p) ? s.armies.filter((x) => x.owner === p && !x.gen && x.kind !== 'fleet').sort((x, y) => y.strength - x.strength || x.id - y.id)[0] : undefined;
      const x = a && make(s, 'general', [{ t: 'general', id: a.id }], generalCost(s, p));
      return x && (x.days || canAppoint(s, p, a.id)) ? x : null;
    }
    case 'wonder': case 'marvel': {
      const w = war ? undefined : WONDERS.find((x) => ['', 'gold'].includes(wonderBlock(s, p, x.id)) && rivalDone(s, p, x.id) > s.day + WONDER_DAYS);
      return w ? make(s, 'wonder', [{ t: 'wonder', id: w.id }], wonderCost(s, p), { what: w.id }) : null;
    }
    case 'stab': { const x = calmRemedy(s, p); return x && make(s, 'calm', x.cmds, x.cost, { n: x.v }); }
    case 'votes': {
      const v = voteCounsel(s), l = lobbyCounsel(s);
      if (v && !s.council!.vote) return make(s, 'vote', [{ t: 'vote', yes: v.yes }]);
      return l && make(s, 'lobby', Array.from({ length: l.n }, (): Command => ({ t: 'lobby' })), l.cost);
    }
    case 'rival': { const c = s.ambition?.arg ?? rivalOf(s, p); return c < 0 || war ? null : make(s, 'rival', [], 0, { c }); }
    case 'realm': case 'sword': case 'dictate': case 'lords': case 'cells': case 'battles': case 'cities': case 'vassal': return target(s, p);
    default: return null;
  }
}
/** Der nächste Schritt für das laufende Reichsziel. */
export function ambitionStride(s: GameState): (Stride & { id: string; have: number; goal: number }) | null {
  const a = s.ambition, x = a ? strideFor(s, a.id) : null;
  if (!a || !x) return null;
  const { have, goal } = ambitionProgress(s);
  return have >= goal ? null : { ...x, id: a.id, have, goal };
}
