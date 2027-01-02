// Boni eines Landes aus Technologien, Staatskurs, Steuern, Wehrform, Weltwundern und Weltrat an einer Stelle.
// Alle Werte sind Zuschläge (0 = nichts, 0.1 = +10 %) und werden einmal am Tag neu berechnet.

import { luckFx } from './luck';
import { nationFx } from './nation';
import { cipherFx } from './cipher';
import { mottoFx } from './year';
import { goldenFx } from './golden';
import { lotFx } from './gavel';
import { answerFx } from './answer';
import { proxyFx } from './proxy';
import { feudFx } from './feud';
import { mandateFx } from './election';
import { firmFx } from './firm';
import { finiFx } from './fini';
import { trickFx } from './tricks';
import { gearFx } from './gears';
import { bazaarFx } from './bazaar';
import { pirateFx } from './pirate';
import { meteorFx } from './meteor';
import { grumFx } from './grum';
import { ideaFx } from './ideas';
import { judgeFx, judgeRank } from './judge';
import { baronFx } from './baron';
import { tinkerFx } from './tinker';
import { alienFx } from './alien';
import { houseFx } from './house';
import { dragonFx } from './dragon';
import { gazetteFx, gazetteRank } from './gazette';
import { thiefFx, thiefHired } from './thief';
import { spaceFx } from './space';
import { polarFx } from './polar';
import { oathFx } from './legend';
import { needFx } from './need';
import { lastFx } from './last';
import { phoenixFx } from './phoenix';
import { napFx } from './nap';
import { tideFx } from './tide';
import { regainFx } from './regain';
import { banFx } from './coalition';
import { finaleFx } from './finale';
import { guardFx } from './plot';
import { fameFx } from './fame';
import { aimFx } from './waraim';
import { juntaFx } from './coup';
import { schemeFx, SCHEME_GUARD } from './warplan';
import { cabinetFx } from './cabinet';
import { eachEraFx } from './era';
import { factionFx } from './faction';
import { eachRoleFx } from './role';
import { eachGrandFx } from './grand';
import { LAB_BY_ID, TECH_BY_ID } from './techtree';
import type { CourseId, GameState, LeagueFocus, QuarterId } from './types';

export const MOD_KEYS = ['dmg', 'def', 'speed', 'hostile', 'siege', 'income', 'upkeep', 'manpower', 'regen', 'research', 'admin', 'build', 'slots', 'trade', 'oil', 'food', 'stab', 'weary', 'spy', 'spyDef', 'fleet', 'air', 'shield', 'threat', 'integrate'] as const;
export type ModKey = (typeof MOD_KEYS)[number];
export type Fx = Partial<Record<ModKey, number>>;
export type Mods = Record<ModKey, number>;

export const COURSES: Record<CourseId, Fx> = {
  balance: {},
  military: { dmg: 0.06, upkeep: -0.15, stab: -5, research: -0.1 },
  trade: { trade: 0.5, slots: 2, income: 0.03, dmg: -0.05 },
  science: { research: 0.3, upkeep: 0.1 },
  welfare: { stab: 14, weary: -0.3, income: -0.05 },
  expansion: { hostile: 0.25, integrate: 0.5, stab: -6, threat: 0.25 },
  isolation: { def: 0.15, stab: 6, trade: -0.5, spyDef: 0.15 },
};
export const COURSE_IDS = Object.keys(COURSES) as CourseId[];
export const TAX: Record<string, Fx> = { '-1': { income: -0.12, stab: 10 }, '0': {}, '1': { income: 0.15, stab: -15 } };
export const DRAFT: Record<string, Fx> = { '-1': { manpower: -0.3, dmg: 0.08, stab: 4 }, '0': {}, '1': { manpower: 0.45, income: -0.12, stab: -8 } };

/** Weltwunder: jedes gibt es nur einmal auf der Welt. */
export const WONDERS: { id: string; tech: string; fx: Fx }[] = [
  { id: 'expo', tech: 'trade', fx: { trade: 0.4, slots: 1, stab: 3 } },
  { id: 'canal', tech: 'rail', fx: { income: 0.08, trade: 0.2 } },
  { id: 'seedvault', tech: 'agrar', fx: { food: 1, regen: 0.2, stab: 4 } },
  { id: 'memorial', tech: 'welfare', fx: { weary: -0.4, stab: 8, threat: -0.3 } },
  { id: 'accelerator', tech: 'education', fx: { research: 0.25 } },
  { id: 'skycity', tech: 'automation', fx: { manpower: 0.2, income: 0.05, stab: 3 } },
  { id: 'dome', tech: 'missiles', fx: { shield: 0.6, def: 0.05 } },
  { id: 'telescope', tech: 'satellite', fx: { research: 0.2, spy: 0.1 } },
];

/** Dauerhafte Vorteile aus erreichten Reichszielen (Bedingungen in ambition.ts). */
/** Fertige Viertel eines Zwergstaats, siehe quarter.ts. */
export const QUARTERS: Record<QuarterId, Fx> = { bank: { income: 0.05 }, campus: { research: 0.15 }, old: { stab: 4, trade: 0.1 } };
export const PERKS: Record<string, Fx> = {
  realm: { hostile: 0.25, integrate: 0.4, admin: -0.15 },
  rival: { dmg: 0.05, def: 0.05 },
  sword: { upkeep: -0.12, manpower: 0.1 },
  dictate: { threat: -0.3, weary: -0.2 },
  lords: { income: 0.06, threat: -0.15 },
  league: { def: 0.08, stab: 4 },
  traders: { trade: 0.4, income: 0.03 },
  savants: { research: 0.18 },
  works: { income: 0.08, build: -0.15 },
  bastion: { def: 0.1, siege: 0.1 },
  haven: { stab: 8, weary: -0.3 },
  waves: { fleet: 0.25, trade: 0.15 },
  marvel: { build: -0.2, stab: 4 },
};

/** Wirkung eines Staatenbunds je Stufe, siehe league.ts. */
export const LEAGUE_FX: Record<LeagueFocus, Fx> = { trade: { income: 0.025, trade: 0.1 }, defence: { def: 0.05, upkeep: -0.04 }, science: { research: 0.08 } };

/** Bewaffnete Neutralität, siehe shield.ts. */
export const NEUTRAL_FX: Fx = { def: 0.2, trade: 0.25, stab: 5 };

const cache = new WeakMap<GameState, Mods[]>();
const zero = (): Mods => Object.fromEntries(MOD_KEYS.map((k) => [k, 0])) as Mods;

// Summe der Technologie-Boni je Land; Technologien kommen nur hinzu, daher genügt die Anzahl als Schlüssel
const techSums = new WeakMap<string[], { n: number; fx: Fx }>();
function techSum(techs: string[]): Fx {
  const hit = techSums.get(techs);
  if (hit && hit.n === techs.length) return hit.fx;
  const fx: Fx = {};
  for (const id of techs) { const t = (TECH_BY_ID[id] ?? LAB_BY_ID[id])?.fx; for (const k in t) fx[k as ModKey] = (fx[k as ModKey] ?? 0) + t[k as ModKey]!; }
  techSums.set(techs, { n: techs.length, fx });
  return fx;
}

export function refreshMods(s: GameState): void {
  let list = cache.get(s);
  if (!list) cache.set(s, (list = s.countries.map(zero)));
  const all: Fx = {};
  const extra = (fx: Fx) => { for (const k in fx) all[k as ModKey] = (all[k as ModKey] ?? 0) + fx[k as ModKey]!; };
  for (const r of s.resolutions ?? []) {
    if (r.kind === 'freetrade') extra({ income: 0.04, trade: 0.2 });
    else if (r.kind === 'science') extra({ research: 0.15 });
    else if (r.kind === 'health') extra({ regen: 0.2, stab: 3 });
    else if (r.kind === 'disarm') extra({ upkeep: 0.2, threat: 0.3 });
  }
  const inLeague: Record<number, Fx> = {};
  for (const l of s.leagues ?? []) { const n = l.coh >= 75 ? 3 : l.coh >= 40 ? 2 : 1, fx = Object.fromEntries(Object.entries(LEAGUE_FX[l.focus]).map(([k, v]) => [k, v! * n])) as Fx; for (const x of l.members) inLeague[x] = fx; }
  for (const c of s.countries) {
    const m = list[c.id];
    for (const k of MOD_KEYS) m[k] = 0;
    if (!c.alive) continue;
    if (c.techs) add(m, techSum(c.techs));
    if (c.labs) add(m, techSum(c.labs));
    if (c.course) add(m, COURSES[c.course]);
    if (c.tax) add(m, TAX[c.tax]);
    if (c.draft) add(m, DRAFT[c.draft]);
    if (c.wonders) for (const w of c.wonders) add(m, WONDERS.find((x) => x.id === w)?.fx);
    if (c.quarters) for (const x of c.quarters) add(m, QUARTERS[x]);
    if (c.perks) for (const x of c.perks) add(m, PERKS[x]);
    if (inLeague[c.id]) add(m, inLeague[c.id]);
    if (c.neutral !== undefined) add(m, NEUTRAL_FX);
    add(m, all);
  }
  if (s.factions && s.countries[s.player]?.alive) for (const fx of factionFx(s)) add(list[s.player], fx);
  if (s.nation?.done.length && s.countries[s.player]?.alive) for (const fx of nationFx(s)) add(list[s.player], fx);
  const motto = mottoFx(s);
  if (motto && s.countries[s.player]?.alive) add(list[s.player], motto);
  if (s.worldEvent?.answer && s.countries[s.player]?.alive) add(list[s.player], answerFx(s));
  if (s.luck?.fx && s.countries[s.player]?.alive) for (const fx of luckFx(s)) add(list[s.player], fx);
  const arms = proxyFx(s);
  if (arms && s.countries[s.player]?.alive) add(list[s.player], arms);
  const guard = feudFx(s);
  if (guard && s.countries[s.player]?.alive) add(list[s.player], guard);
  if (s.mandate && s.countries[s.player]?.alive) for (const fx of mandateFx(s)) add(list[s.player], fx);
  if (s.firms?.length && s.countries[s.player]?.alive) for (const fx of firmFx(s)) add(list[s.player], fx);
  if (s.space?.won.length && s.countries[s.player]?.alive) for (const fx of spaceFx(s)) add(list[s.player], fx);
  if (thiefHired(s) && s.countries[s.player]?.alive) add(list[s.player], thiefFx(s));
  if (gazetteRank(s) && s.countries[s.player]?.alive) add(list[s.player], gazetteFx(s));
  if (s.ideas?.fx && s.countries[s.player]?.alive) for (const fx of ideaFx(s)) add(list[s.player], fx);
  if (s.tricks?.fx && s.countries[s.player]?.alive) for (const fx of trickFx(s)) add(list[s.player], fx);
  const bluff = s.player >= 0 && s.countries[s.player].alive ? baronFx(s) : null;
  if (bluff) add(list[s.player], bluff);
  if (s.dragon?.kind && s.countries[s.player]?.alive) { const f = dragonFx(s); if (f) add(list[s.player], f); }
  if (s.house?.open && s.countries[s.player]?.alive) for (const f of houseFx(s)) add(list[s.player], f);
  if (s.alien?.gift && s.countries[s.player]?.alive) add(list[s.player], alienFx(s)!);
  if (s.tinker?.got.length && s.countries[s.player]?.alive) for (const f of tinkerFx(s)) add(list[s.player], f);
  if (judgeRank(s) && s.countries[s.player]?.alive) add(list[s.player], judgeFx(s));
  if (s.fini?.job && s.countries[s.player]?.alive) add(list[s.player], finiFx(s));
  if (s.polar?.pick && s.countries[s.player]?.alive) add(list[s.player], polarFx(s));
  if (s.legend?.oath && s.countries[s.player]?.alive) add(list[s.player], oathFx(s));
  if (s.cipherFx && s.countries[s.player]?.alive) add(list[s.player], cipherFx(s));
  if (s.junta !== undefined && s.countries[s.player]?.alive) add(list[s.player], juntaFx(s));
  if (s.lots && s.countries[s.player]?.alive) for (const fx of lotFx(s)) add(list[s.player], fx);
  if (s.golden && s.countries[s.player]?.alive) for (const fx of goldenFx(s)) add(list[s.player], fx);
  if (s.nap?.raid !== undefined && s.countries[s.player]?.alive) { const fx = napFx(s); if (fx) add(list[s.player], fx); }
  if (s.phoenix && s.countries[s.player]?.alive) for (const fx of phoenixFx(s)) add(list[s.player], fx);
  if (s.regain && s.countries[s.player]?.alive) { const fx = regainFx(s); if (fx) add(list[s.player], fx); }
  if (s.tide?.fx && s.countries[s.player]?.alive) { const fx = tideFx(s); if (fx) add(list[s.player], fx); }
  if (s.last?.fx && s.countries[s.player]?.alive) add(list[s.player], lastFx(s));
  if (s.needFx && s.countries[s.player]?.alive) add(list[s.player], needFx(s));
  if (s.ban && s.countries[s.player]?.alive) add(list[s.player], banFx(s));
  if ((s.orders?.length || s.finale) && s.countries[s.player]?.alive) for (const fx of finaleFx(s)) add(list[s.player], fx);
  if (s.guardUntil && s.countries[s.player]?.alive) add(list[s.player], guardFx(s));
  if (s.cabinet && s.countries[s.player]?.alive) for (const fx of cabinetFx(s)) add(list[s.player], fx);
  if (s.fame?.id && s.countries[s.player]?.alive) add(list[s.player], fameFx(s));
  if (s.waraims && s.countries[s.player]?.alive) for (const fx of aimFx(s)) add(list[s.player], fx);
  if (s.scheme) {
    for (const fx of schemeFx(s)) add(list[s.player], fx);
    if (s.scheme.out && s.countries[s.scheme.foe].alive) add(list[s.scheme.foe], SCHEME_GUARD);
  }
  if (s.gears?.cur) for (const [c, fx] of gearFx(s)) add(list[c], fx);
  if (s.bazaar?.arts) for (const [c, fx] of bazaarFx(s)) add(list[c], fx);
  if (s.meteor?.own?.length) for (const [c, fx] of meteorFx(s)) add(list[c], fx);
  if (s.pirate?.pal) for (const [c, fx] of pirateFx(s)) add(list[c], fx);
  if (s.grum) for (const [c, fx] of grumFx(s)) add(list[c], fx);
  if (s.era) eachEraFx(s, (c, fx) => add(list![c], fx));
  if (s.cities) eachRoleFx(s, (c, fx) => add(list![c], fx));
  if (s.cities) eachGrandFx(s, (c, fx) => add(list![c], fx));
}

function add(m: Mods, fx: Fx | undefined | null): void {
  if (!fx) return;
  for (const k in fx) m[k as ModKey] += fx[k as ModKey]!;
}

export function mods(s: GameState, c: number): Mods {
  let list = cache.get(s);
  if (!list) { refreshMods(s); list = cache.get(s)!; }
  return list[c];
}

export function stability(s: GameState, c: number): number {
  return s.countries[c].stab ?? 60;
}
