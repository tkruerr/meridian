// Nationaler Weg (nur Spieler): Drei Zweige mit je fünf Stufen geben der Partie eine eigene Richtung. Es läuft immer nur ein
// Schritt. Auf Stufe zwei und vier schließen sich zwei Möglichkeiten aus, und am Ende gibt es nur eine einzige Krönung.
// Im Krieg kommen militärische Schritte schneller voran und wirtschaftliche langsamer. Wechseln kostet nichts: Fortschritt bleibt.

import { recruit, recruitCost } from './actions';
import { neighborRisk } from './advice';
import { fxValue } from './ai-economy';
import { power } from './ai-diplomacy';
import { DEFAULT_PARAMS } from './ai-params';
import { ARMY_SIZE } from './balance';
import { MAX_LEVEL, citiesOf } from './cities';
import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import { atWar, enemiesOf } from './state';
import type { Fx } from './mods';
import type { BuildingId, GameState, NationBranch } from './types';

export const NATION_BRANCHES: readonly NationBranch[] = ['might', 'wealth', 'voice'];
export const NATION_DAYS = [0, 70, 85, 100, 115, 150], NATION_WAR = { might: 1.5, wealth: 0.6, voice: 1 } as const;
export const NATION_MEN = 0.25, NATION_ARMIES = 2, NATION_WORKS = 2, NATION_GOLD = 40, NATION_NEAR = 15, NATION_BROTHER = 40, NATION_WORLD = 8;
export type NationGift = 'men' | 'armies' | 'works' | 'gold' | 'near' | 'brother' | 'world';
export interface NationStep { id: string; branch: NationBranch; tier: 1 | 2 | 3 | 4 | 5; fx: Fx; gift?: NationGift; art: string }
const N = (id: string, branch: NationBranch, tier: NationStep['tier'], art: string, fx: Fx, gift?: NationGift): NationStep => ({ id, branch, tier, art, fx, ...(gift ? { gift } : {}) });
export const NATION: readonly NationStep[] = [
  N('will', 'might', 1, 'inf', { regen: 0.1 }, 'men'),
  N('attack', 'might', 2, 'warplan', { dmg: 0.04, hostile: 0.1 }),
  N('shield', 'might', 2, 'fort', { def: 0.08 }),
  N('pro', 'might', 3, 'barracks', { speed: 0.05 }, 'armies'),
  N('claim', 'might', 4, 'marshal', { threat: -0.2, integrate: 0.3 }),
  N('lean', 'might', 4, 'medal', { upkeep: -0.12 }),
  N('sword', 'might', 5, 'triumph', { dmg: 0.07, def: 0.07, weary: -0.2 }),
  N('start', 'wealth', 1, 'factory', { build: -0.05 }, 'works'),
  N('heavy', 'wealth', 2, 'tank', { income: 0.06 }),
  N('free', 'wealth', 2, 'port', { trade: 0.25, slots: 1 }),
  N('net', 'wealth', 3, 'train', { build: -0.1, income: 0.02 }),
  N('export', 'wealth', 4, 'gold', { income: 0.05 }),
  N('social', 'wealth', 4, 'stadium', { stab: 6, regen: 0.1 }),
  N('wonder', 'wealth', 5, 'skycity', { income: 0.1 }, 'gold'),
  N('envoys', 'voice', 1, 'summit', { threat: -0.05 }, 'near'),
  N('brother', 'voice', 2, 'shake', { stab: 2 }, 'brother'),
  N('secret', 'voice', 2, 'spy', { spy: 0.15, spyDef: 0.15 }),
  N('minds', 'voice', 3, 'lab', { research: 0.1 }),
  N('reason', 'voice', 4, 'paper', { threat: -0.2, stab: 4 }),
  N('school', 'voice', 4, 'university', { research: 0.12 }),
  N('beacon', 'voice', 5, 'torch', { research: 0.12, stab: 6, trade: 0.2 }, 'world'),
];
const BY_ID: Record<string, NationStep> = Object.fromEntries(NATION.map((x) => [x.id, x]));
export const nationStepDef = (id: string): NationStep | undefined => BY_ID[id];

export type NationBlock = '' | 'done' | 'now' | 'locked' | 'other' | 'crown';
export function nationBlock(s: GameState, id: string): NationBlock {
  const x = BY_ID[id], done = s.nation?.done ?? [];
  if (!x) return 'locked';
  if (done.includes(id)) return 'done';
  if (s.nation?.cur === id) return 'now';
  if (x.tier === 5 && done.some((y) => BY_ID[y]?.tier === 5)) return 'crown';
  if (done.some((y) => BY_ID[y]?.branch === x.branch && BY_ID[y].tier === x.tier)) return 'other';
  return x.tier === 1 || done.some((y) => BY_ID[y]?.branch === x.branch && BY_ID[y].tier === x.tier - 1) ? '' : 'locked';
}
/** So schnell kommt ein Zweig zurzeit voran. */
export const nationPace = (s: GameState, b: NationBranch): number => (enemiesOf(s, s.player).length ? NATION_WAR[b] : 1);
export const nationLeft = (s: GameState, id: string): number => Math.max(0, NATION_DAYS[BY_ID[id].tier] - (s.nation?.part?.[id] ?? 0));
export const nationDays = (s: GameState, id: string): number => Math.ceil(nationLeft(s, id) / nationPace(s, BY_ID[id].branch));

export function startNation(s: GameState, id: string): boolean {
  if (!s.cities || s.player < 0 || !s.countries[s.player].alive || nationBlock(s, id) !== '') return false;
  (s.nation ??= { done: [] }).cur = id;
  return true;
}
/** Wem das „Brudervolk“ gilt: der stärkste Nachbar, mit dem man weder verbunden noch im Krieg ist. -1: keiner. */
export function brotherOf(s: GameState, p: number): number {
  let best = -1;
  for (const x of s.stats[p].neighbors) if (s.countries[x].alive && !linked(s, p, x) && !atWar(s, p, x) && (best < 0 || power(s, x) > power(s, best))) best = x;
  return best;
}
/** Die Städte, die das Aufbauprogramm bekommt: die größten, in denen noch Platz ist. */
function works(s: GameState, p: number): void {
  for (let n = 0; n < NATION_WORKS; n++) {
    let city = -1, kind: BuildingId = 'factory', top = 0;
    for (const i of citiesOf(s, p)) for (const b of ['factory', 'university'] as const) {
      const lvl = s.cities![i].b[b] ?? 0, v = lvl >= MAX_LEVEL || s.cities![i].job?.b === b ? 0 : Math.sqrt(s.cities![i].pop) * (MAX_LEVEL + 1 - lvl) * (b === 'factory' ? 1.2 : 1);
      if (v > top) { top = v; city = i; kind = b; }
    }
    if (city < 0) return;
    const x = s.cities![city], level = (x.b[kind] = (x.b[kind] ?? 0) + 1);
    s.events.push({ type: 'cityBuilt', country: p, city, b: kind, level });
  }
}
function give(s: GameState, p: number, gift: NationGift): void {
  const k = s.countries[p], st = s.stats[p];
  if (gift === 'men') k.manpower = Math.min(Math.max(k.manpower, st.manpowerCap), k.manpower + st.manpowerCap * NATION_MEN);
  else if (gift === 'gold') k.treasury += Math.max(0, st.income) * NATION_GOLD;
  else if (gift === 'works') works(s, p);
  else if (gift === 'armies') for (let n = 0; n < NATION_ARMIES; n++) { k.treasury += recruitCost(s, p, ARMY_SIZE); k.manpower += ARMY_SIZE; recruit(s, p); }
  else if (gift === 'near') { for (const x of st.neighbors) if (s.countries[x].alive && !atWar(s, p, x)) addRelation(s, p, x, NATION_NEAR); }
  else if (gift === 'brother') { const x = brotherOf(s, p); if (x >= 0) addRelation(s, p, x, NATION_BROTHER); }
  else for (const x of s.countries) if (x.alive && x.id !== p && !atWar(s, p, x.id)) addRelation(s, p, x.id, NATION_WORLD);
}
export function nationStep(s: GameState): void {
  const p = s.player, n = s.nation, x = n?.cur ? BY_ID[n.cur] : undefined;
  if (!n || !x || p < 0 || !s.countries[p].alive || s.exile) return;
  const part = (n.part ??= {});
  part[x.id] = (part[x.id] ?? 0) + nationPace(s, x.branch);
  if (part[x.id] < NATION_DAYS[x.tier]) return;
  delete part[x.id]; delete n.cur;
  n.done.push(x.id);
  if (x.gift) give(s, p, x.gift);
  bump(s, 'nation');
  s.events.push({ type: 'nation', id: x.id, crown: x.tier === 5 });
}
export const nationFx = (s: GameState): Fx[] => (s.nation?.done ?? []).map((x) => BY_ID[x]?.fx ?? {});

/** Der Schritt, der jetzt am meisten bringt. Läuft einer, wird nur gewechselt, wenn der Krieg ihn bremst. */
export function nationCounsel(s: GameState): string | null {
  const p = s.player, cur = s.nation?.cur;
  if (!s.cities || p < 0 || !s.countries[p].alive || s.exile) return null;
  if (cur && nationPace(s, BY_ID[cur].branch) >= 1) return null;
  const foes = enemiesOf(s, p).length, war = foes ? 0.9 : neighborRisk(s, p) ? 0.5 : 0.15, k = s.countries[p], st = s.stats[p];
  const gift: Record<NationGift, number> = {
    men: 0.12 * war * (1 - k.manpower / Math.max(1, st.manpowerCap)), armies: 0.12 * war, works: citiesOf(s, p).length ? 0.05 : 0, gold: 0.04,
    near: 0.05 * war, brother: brotherOf(s, p) >= 0 ? 0.08 * war : 0, world: 0.03,
  };
  let best: string | null = null, top = 0;
  for (const x of NATION) {
    if (nationBlock(s, x.id) !== '' || (foes && nationPace(s, x.branch) < 1)) continue;
    const v = (0.01 + Math.max(0, fxValue(x.fx, DEFAULT_PARAMS, war)) + (x.gift ? gift[x.gift] : 0)) / nationDays(s, x.id);
    if (v > top) { top = v; best = x.id; }
  }
  return best;
}
