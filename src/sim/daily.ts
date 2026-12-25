// Partie des Tages: Aus dem Datum entstehen Land, Ziel und Besonderheit, für alle Spieler dieselben und mit derselben Welt.
// Sie läuft wie eine Herausforderung (challenge.ts) unter dem Namen „day:2026-12-25“.

import type { Challenge } from './challenge';
import { counter } from './counters';
import { addRelation } from './diplomacy';
import type { GameState } from './types';

export type DayGoal = 'land' | 'gold' | 'tech' | 'battles' | 'built' | 'summits';
export type DayTwist = 'broke' | 'hated' | 'bare' | 'army' | 'slump' | 'rich';
export interface DayDef extends Challenge { day: DayGoal; twist: DayTwist; goal: number }

const PRE = 'day:', YEARS = 4;
const TAGS = 'DEU FR1 ITA ESP POL TUR SWE NOR ROU GRC UKR HUN AUT CZE PRT NL1 BEL FI1 SRB BGR EGY MAR DZA NGA ZAF ETH KEN IRN SAU THA VNM MYS KOR PAK KA1 ARG CHL PER COL MEX VEN AU1'.split(' ');
/** Zielwert und Jahre für zwei und drei Sterne. */
const GOALS: Record<DayGoal, { goal: number; stars: [number, number] }> = {
  land: { goal: 125, stars: [2.5, 1.5] },
  gold: { goal: 115, stars: [2.5, 1.5] },
  tech: { goal: 6, stars: [3, 2.2] },
  battles: { goal: 8, stars: [1.5, 0.9] },
  built: { goal: 8, stars: [2.5, 1.7] },
  summits: { goal: 4, stars: [2.5, 1.6] },
};
// Was dem Ziel die Spannung nähme oder es unmöglich machte
const CLASH: Partial<Record<DayGoal, DayTwist[]>> = { battles: ['bare'], land: ['bare'], built: ['rich'], gold: ['slump', 'broke'], summits: ['hated'] };

function hash(text: string, n: number): number {
  let h = Math.imul(n + 0x4d2b, 0x9e3779b1);
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x85ebca77) ^ (h >>> 13);
  h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35);
  return (h ^ (h >>> 13)) >>> 0;
}
/** Kennung der Partie zu einem Tag im Kalender des Spielers; `back` Tage zurück. */
export function dayId(now: Date, back = 0): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), two = (n: number) => String(n).padStart(2, '0');
  return `${PRE}${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
export const isDay = (id: string | undefined): id is string => !!id && /^day:\d{4}-\d\d-\d\d$/.test(id);
/** Startzahl der Welt: für alle dieselbe. */
export const daySeed = (id: string): number => hash(id, 5) % 1e9;

/** Reihum durch die Liste, je Durchgang neu gemischt: Nichts wiederholt sich, bevor alles dran war. */
function turn<T>(list: readonly T[], day: number, salt: number): T {
  const mixed = (block: number): T[] => list.map((x, i) => [x, hash(`${block}/${i}`, salt)] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  const n = list.length, block = Math.floor(day / n), now = mixed(block), at = day - block * n;
  if (now[0] === mixed(block - 1)[n - 1]) [now[0], now[1]] = [now[1], now[0]];
  return now[at];
}
const cache = new Map<string, DayDef>();
export function dayDef(id: string): DayDef {
  const old = cache.get(id);
  if (old) return old;
  const goals = Object.keys(GOALS) as DayGoal[], no = Math.round(Date.parse(id.slice(PRE.length) + 'T00:00:00Z') / 864e5), day = turn(goals, no, 1), g = GOALS[day];
  const twists = (['broke', 'hated', 'bare', 'army', 'slump', 'rich'] as DayTwist[]).filter((x) => !CLASH[day]?.includes(x)), twist = twists[hash(id, 2) % twists.length];
  const def: DayDef = {
    id, tag: turn(TAGS, no, 3), years: YEARS, stars: g.stars, aggression: 1, truce: day === 'battles' || day === 'land' ? 0 : 1,
    army: twist === 'army' ? 6 : undefined, day, twist, goal: g.goal,
    setup: (s, p) => twistStart(s, p, twist),
    state: (s, p) => ({ have: Math.min(g.goal, have(s, p, day)), goal: g.goal }),
  };
  cache.set(id, def);
  return def;
}
/** Land und Einkommen zählen in Prozent des ersten Tages. */
function have(s: GameState, p: number, day: DayGoal): number {
  if (day === 'land') return Math.round((s.stats[p].cells / Math.max(1, s.history?.[1] ?? 1)) * 100);
  if (day === 'gold') return Math.round((s.stats[p].income / Math.max(0.01, (s.history?.[2] ?? 100) / 100)) * 100);
  return counter(s, day);
}
function twistStart(s: GameState, p: number, twist: DayTwist): void {
  const k = s.countries[p], inc = Math.max(0.1, s.stats[p].income);
  if (twist === 'broke') { k.treasury = -40 * inc; k.stab = 40; }
  else if (twist === 'rich') k.treasury += 200 * inc;
  else if (twist === 'hated') for (const n of s.stats[p].neighbors) addRelation(s, p, n, -40);
  else if (twist === 'slump') s.worldEvent = { kind: 'crisis', until: s.day + 730 };
  else if (twist === 'bare') { const first = s.armies.find((a) => a.owner === p); s.armies = s.armies.filter((a) => a.owner !== p || a === first); }
}
