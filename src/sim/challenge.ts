// Herausforderungen: vorbereitete Partien mit festem Land, Ziel und Frist. Je früher geschafft, desto mehr Sterne.
// Sie laufen als eigenes Siegziel ('challenge'), alles Übrige ist eine gewöhnliche Partie.

import { counter } from './counters';
import { onWarDeclared, openWar } from './diplomacy';
import { eraRanking } from './era';
import { coreCount, updateGeography, updateStats } from './state';
import type { GameState } from './types';

export interface Challenge {
  id: string;
  tag: string;
  years: number; // Frist
  stars: [number, number]; // Jahre für zwei und drei Sterne
  aggression: number;
  others?: string[]; // beteiligte Länder für Anzeige und Aufbau
  setup?: (s: GameState, p: number, o: number[]) => void;
  hold?: number; // so viele Tage muss das Ziel gehalten werden
  /** Fortschritt; `fail` beendet die Partie sofort. */
  state: (s: GameState, p: number, o: number[]) => { have: number; goal: number; fail?: boolean };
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
const threeStarSurvival = (s: GameState, y: number) => ({ have: Math.min(y, Math.floor(years(s) * 10) / 10), goal: y });

export const CHALLENGES: readonly Challenge[] = [
  { id: 'alps', tag: 'CHE', years: 3, stars: [3, 3], aggression: 1, others: ['DEU', 'FR1', 'ITA', 'AUT'],
    setup: (s, p, o) => { for (const c of o) { openWar(s, c, p); onWarDeclared(s, c, p); } s.countries[p].treasury += s.stats[p].income * 120; },
    state: (s) => threeStarSurvival(s, 3) },
  { id: 'exile', tag: 'PRT', years: 7, stars: [5, 3.5], hold: 365, aggression: 1, others: ['ESP'],
    setup: (s, p, o) => {
      for (const i of s.landCells) if (s.owner[i] === p) s.owner[i] = o[0];
      s.ownerVersion++;
    },
    // Heimgekehrt und den Freiheitskrieg überstanden
    state: (s, p, o) => { const free = s.countries[p].alive, war = s.wars.some((w) => (w.a === p && w.b === o[0]) || (w.b === p && w.a === o[0])); return { have: !free ? 0 : war ? 1 : 2, goal: 2 }; } },
  { id: 'union', tag: 'BEL', years: 14, stars: [11, 8], aggression: 0.5,
    state: (s) => ({ have: Math.min(2, counter(s, 'unions')), goal: 2, fail: counter(s, 'declared') > 0 }) },
  { id: 'scholars', tag: 'EST', years: 10, stars: [8, 6], aggression: 0.5,
    state: (s, p) => { const r = eraRanking(s, 'lore').findIndex((x) => x.id === p) + 1 || 200; return { have: s.day < 365 ? 0 : Math.max(0, Math.min(1, (60 - r) / 55)), goal: 1 }; } },
  { id: 'danube', tag: 'AUT', years: 15, stars: [11, 7], aggression: 1, others: ['HUN', 'CZE', 'SVK', 'SVN'],
    state: (s, p, o) => ({ have: ruled(s, p, o), goal: o.length }) },
  { id: 'dwarf', tag: 'LUX', years: 10, stars: [7, 4], aggression: 1,
    setup: (s, p) => { s.countries[p].treasury += Math.max(1, s.stats[p].income) * 200; },
    state: (s, p) => ({ have: Math.min(60, s.stats[p].cells), goal: 60 }) },
];
export const challengeDef = (id: string | undefined): Challenge | undefined => CHALLENGES.find((c) => c.id === id);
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
  d.setup?.(s, p, ids(s, d.others));
  updateStats(s);
  updateGeography(s);
  return true;
}
export function challengeState(s: GameState): { have: number; goal: number; fail?: boolean; until: number; hold: number } | null {
  const d = challengeDef(s.settings.victory.id);
  return d && s.player >= 0 ? { ...d.state(s, s.player, ids(s, d.others)), until: Math.round(d.years * 365), hold: d.hold ?? 0 } : null;
}
/** Sterne für einen Sieg am heutigen Tag. */
export function challengeStars(id: string, day: number): number {
  const d = challengeDef(id);
  return !d ? 0 : day <= d.stars[1] * 365 + 5 ? 3 : day <= d.stars[0] * 365 + 5 ? 2 : 1;
}
