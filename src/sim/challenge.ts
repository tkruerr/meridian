// Herausforderungen: vorbereitete Partien mit festem Land, Ziel und Frist. Je früher geschafft, desto mehr Sterne.
// Sie laufen als eigenes Siegziel ('challenge'), alles Übrige ist eine gewöhnliche Partie.

import { recruit, vassalize } from './actions';
import { citiesOf } from './cities';
import { counter } from './counters';
import { dayDef, isDay } from './daily';
import { addRelation, onWarDeclared, openWar } from './diplomacy';
import { coreCount, rebuildAccessMatrix, updateGeography, updateStats } from './state';
import type { GameState, StartMode } from './types';

export interface Challenge {
  id: string;
  tag: string;
  years: number; // Frist
  stars: [number, number]; // Jahre für zwei und drei Sterne
  /** Sterne statt nach der Zeit nach dem Stand am Ende */
  rate?: (s: GameState, p: number) => number;
  aggression: number;
  mode?: StartMode; // Startwelt, sonst die heutige
  others?: string[]; // beteiligte Länder für Anzeige und Aufbau
  friends?: string[]; // zu Beginn verbündet
  truce?: number; // Jahre Schonfrist mit allen Unbeteiligten
  army?: number; // zusätzliche Armeen zum Start
  setup?: (s: GameState, p: number, o: number[]) => void;
  hold?: number; // so viele Tage muss das Ziel gehalten werden
  /** Fortschritt; `fail` beendet die Partie sofort. */
  state: (s: GameState, p: number, o: number[]) => { have: number; goal: number; fail?: boolean };
}
/** Zusätzliche Armeen zum Start, ohne Gold zu kosten. */
function recruitFree(s: GameState, c: number, n: number): void {
  const k = s.countries[c], gold = k.treasury;
  k.manpower += 10000 * n;
  for (let i = 0; i < n; i++) { k.treasury = 1e6; recruit(s, c); }
  k.treasury = gold;
}
const years = (s: GameState) => s.day / 365;
/** Anteil der Länder in `o`, deren Kernland mindestens zu 70 % `p` oder einem seiner Vasallen gehört. */
function ruled(s: GameState, p: number, o: number[]): number {
  const n = new Map(o.map((c) => [c, 0]));
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], c = s.core[i], w = s.owner[i];
    if (n.has(c) && (w === p || s.countries[w]?.overlord === p)) n.set(c, n.get(c)! + 1);
  }
  return o.filter((c) => n.get(c)! >= 0.7 * coreCount(s, c)).length;
}
const survived = (s: GameState, y: number) => ({ have: Math.min(y, Math.floor(years(s) * 10) / 10), goal: y });

export const CHALLENGES: readonly Challenge[] = [
  { id: 'alps', tag: 'CHE', years: 3, stars: [3, 3], rate: (s, p) => { const n = s.stats[p].cells / coreCount(s, p); return n >= 0.99 ? 3 : n >= 0.75 ? 2 : 1; }, aggression: 1, others: ['ITA', 'AUT'], truce: 3, army: 6,
    setup: (s, p, o) => { for (const c of o) { openWar(s, c, p); onWarDeclared(s, c, p); } s.countries[p].treasury += s.stats[p].income * 200; s.countries[p].manpower += 20000; },
    state: (s) => survived(s, 3) },
  { id: 'exile', tag: 'PRT', years: 7, stars: [5, 3.5], hold: 365, aggression: 1, others: ['ESP'],
    setup: (s, p, o) => {
      for (const i of s.landCells) if (s.owner[i] === p) s.owner[i] = o[0];
      s.ownerVersion++;
    },
    // Heimgekehrt und den Freiheitskrieg überstanden
    state: (s, p, o) => { const free = s.countries[p].alive, war = s.wars.some((w) => (w.a === p && w.b === o[0]) || (w.b === p && w.a === o[0])); return { have: !free || s.day < 30 ? 0 : war ? 1 : 2, goal: 2 }; } },
  { id: 'union', tag: 'BEL', years: 10, stars: [8, 6], aggression: 0.5,
    state: (s) => ({ have: Math.min(1, counter(s, 'unions')), goal: 1, fail: counter(s, 'declared') > 0 }) },
  { id: 'scholars', tag: 'EST', years: 9, stars: [6, 4], aggression: 0.5, friends: ['FI1', 'SWE', 'LVA'], truce: 5,
    state: (s) => ({ have: Math.min(10, counter(s, 'tech')), goal: 10 }) },
  { id: 'danube', tag: 'AUT', years: 10, stars: [5, 2.5], aggression: 0.5, others: ['HUN', 'CZE', 'SVK', 'SVN'], friends: ['DEU'], truce: 5, army: 5,
    setup: (s, p) => { s.countries[p].treasury += s.stats[p].income * 250; },
    state: (s, p, o) => ({ have: Math.min(2, ruled(s, p, o)), goal: 2 }) },
  { id: 'dwarf', tag: 'LUX', years: 8, stars: [8, 8], rate: (s, p) => (s.stats[p].cells >= 25 ? 3 : s.stats[p].cells >= 8 ? 2 : 1), aggression: 0.5, friends: ['NL1', 'BEL'], truce: 2, army: 2,
    setup: (s, p) => { s.countries[p].treasury += Math.max(1, s.stats[p].income) * 200; },
    state: (s) => survived(s, 8) },
  { id: 'broker', tag: 'NOR', years: 5, stars: [4, 3], aggression: 1, truce: 1,
    state: (s) => ({ have: Math.min(4, counter(s, 'summits')), goal: 4, fail: counter(s, 'declared') > 0 }) },
  { id: 'empire', tag: 'AUT', years: 5, stars: [5, 5], aggression: 1, others: ['HUN', 'CZE', 'SVK'], truce: 2, army: 7,
    rate: (s, p) => Math.max(1, ruled(s, p, ids(s, ['HUN', 'CZE', 'SVK']))),
    setup: (s, p, o) => {
      for (const v of o) { vassalize(s, v, p); const n = s.countries.length; s.relations[p * n + v] = s.relations[v * n + p] = -10; }
      s.countries[p].treasury += s.stats[p].income * 200;
      s.countries[p].threat = 0;
    },
    // Abtrünnige lassen sich zurückholen; am Ende muss wenigstens ein Land übrig sein
    state: (s, p, o) => { const x = survived(s, 5); return x.have >= 5 && !ruled(s, p, o) ? { have: 4.9, goal: 5 } : x; } },
  // Einkommen in Prozent des ersten Tages
  { id: 'broke', tag: 'GRC', years: 8, stars: [6.5, 5], aggression: 0.5, friends: ['ITA'], truce: 4,
    setup: (s, p) => { const k = s.countries[p]; k.treasury = -s.stats[p].income * 60; k.stab = 25; },
    state: (s, p) => ({ have: Math.min(130, Math.round((s.stats[p].income / Math.max(0.01, (s.history?.[2] ?? 100) / 100)) * 100)), goal: 130 }) },
  // Den Kalten Krieg beenden, ohne dass er heiß wird
  { id: 'thaw', tag: 'CHE', years: 8, stars: [4.5, 2.5], aggression: 1, mode: 'cold', truce: 4,
    setup: (s) => { if (s.cold) s.cold.heat = 68; },
    state: (s) => ({ have: s.cold ? Math.min(99, 100 - Math.round(s.cold.heat)) : 100, goal: 100, fail: !!s.cold?.hot }) },
  { id: 'fronts', tag: 'POL', years: 5, stars: [5, 5], aggression: 1, mode: 'cold', truce: 2, army: 5,
    rate: (s, p) => { const n = s.stats[p].cells / coreCount(s, p); return n >= 1.15 ? 3 : n >= 0.95 ? 2 : 1; },
    setup: (s, p) => { if (s.cold) s.cold.heat = 88; s.countries[p].treasury += s.stats[p].income * 150; },
    state: (s) => survived(s, 5) },
  // Zwei der drei großen Nachbarn ohne einen Schuss zum Einlenken bringen
  { id: 'merchant', tag: 'NL1', years: 6, stars: [4, 2.8], aggression: 0.7, others: ['DEU', 'BEL', 'GB1'], truce: 3,
    setup: (s, p) => { s.countries[p].treasury += s.stats[p].income * 60; },
    state: (s, _p, o) => ({ have: Math.min(2, o.filter((c) => s.squeezed?.includes(c)).length), goal: 2, fail: counter(s, 'declared') > 0 }) },
  // Vier Nachbarn greifen gemeinsam an: überleben, indem man einen nach dem anderen aus dem Krieg holt
  { id: 'ring', tag: 'DEU', years: 4, stars: [4, 4], aggression: 1, others: ['FR1', 'POL', 'CZE', 'AUT'], truce: 5, army: 10,
    rate: (s, p) => { const n = s.stats[p].cells / coreCount(s, p); return n >= 1.1 ? 3 : n >= 0.95 ? 2 : 1; },
    setup: (s, p, o) => {
      for (const a of o) for (const b of o) if (a < b) { addRelation(s, a, b, 40); s.alliances.push({ a, b, since: s.day }); }
      for (const c of o) { openWar(s, c, p); addRelation(s, c, p, -40); }
      // Das Heer steht schon in den großen Städten statt nur in der Hauptstadt
      const at = citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b).slice(0, 8);
      s.armies.filter((a) => a.owner === p).forEach((a, i) => { a.cell = s.cities![at[i % at.length]].cell; });
      s.countries[p].treasury += s.stats[p].income * 160;
    },
    state: (s, p, o) => ({ have: o.filter((c) => !s.wars.some((w) => (w.a === p && w.b === c) || (w.b === p && w.a === c))).length, goal: 4, fail: s.stats[p].cells < 0.25 * coreCount(s, p) }) },
  // Insel unter Blockade: Geleitzüge durchbringen und abfangen
  { id: 'lifeline', tag: 'GB1', years: 4, stars: [2, 1.4], aggression: 1, others: ['FR1', 'ESP'], truce: 4, army: 10,
    setup: (s, p, o) => {
      addRelation(s, o[0], o[1], 40); s.alliances.push({ a: Math.min(...o), b: Math.max(...o), since: s.day });
      for (const c of [p, ...o]) { const k = s.countries[c], gold = k.treasury; k.techs = [...new Set([...(k.techs ?? []), 'navy'])]; k.manpower += 60000; k.treasury = 1e6; for (let i = 0; i < 2; i++) recruit(s, c, false, 'fleet'); k.treasury = gold; }
      for (const c of o) { openWar(s, c, p); addRelation(s, c, p, -40); }
      s.countries[p].treasury += s.stats[p].income * 120;
    },
    state: (s, p) => ({ have: Math.min(8, counter(s, 'convoys') - counter(s, 'convoysplit')), goal: 8, fail: s.stats[p].cells < 0.4 * coreCount(s, p) }) },
];
export const challengeDef = (id: string | undefined): Challenge | undefined => (isDay(id) ? dayDef(id) : CHALLENGES.find((c) => c.id === id));
const ids = (s: GameState, tags: string[] = []) => tags.map((t) => s.countries.findIndex((c) => c.tag === t)).filter((i) => i >= 0);
export const challengeCountry = (s: GameState, d: Challenge): number => s.countries.findIndex((c) => c.tag === d.tag);
/** Bereitet eine frische Partie vor. Der Aufrufer hat sie mit createGame angelegt. */
export function startChallenge(s: GameState, id: string): boolean {
  const d = challengeDef(id), p = d ? challengeCountry(s, d) : -1;
  if (!d || p < 0) return false;
  s.player = p;
  s.settings.victory = { type: 'challenge', id };
  s.settings.aiAggression = d.aggression;
  s.history = [s.day, s.stats[p].cells, Math.round(s.stats[p].income * 100), Math.round(s.stats[p].armyStrength / 1000)];
  const o = ids(s, d.others);
  if (d.army) recruitFree(s, p, d.army);
  if (d.truce) for (const c of s.countries) if (c.id !== p && c.alive && !o.includes(c.id)) s.truces.push({ a: p, b: c.id, until: s.day + Math.round(d.truce * 365) });
  for (const f of ids(s, d.friends)) { addRelation(s, p, f, 60); s.alliances.push({ a: p, b: f, since: s.day }); }
  rebuildAccessMatrix(s);
  d.setup?.(s, p, o);
  s.events.length = 0;
  updateStats(s);
  updateGeography(s);
  return true;
}
export function challengeState(s: GameState): { have: number; goal: number; fail?: boolean; until: number; hold: number } | null {
  const d = challengeDef(s.settings.victory.id);
  return d && s.player >= 0 ? { ...d.state(s, s.player, ids(s, d.others)), until: Math.round(d.years * 365), hold: d.hold ?? 0 } : null;
}
/** Sterne für den errungenen Sieg. */
export function challengeStars(s: GameState): number {
  const d = challengeDef(s.settings.victory.id), r = s.result;
  if (!d || !r?.won) return 0;
  return d.rate ? d.rate(s, s.player) : r.day <= d.stars[1] * 365 + 5 ? 3 : r.day <= d.stars[0] * 365 + 5 ? 2 : 1;
}
