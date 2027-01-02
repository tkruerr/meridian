// Große Handelsroute (nur Spieler): Eine Straße führt von der eigenen Hauptstadt Land für Land bis zu einem fernen Ziel.
// Jedes Land auf dem Weg muss mitmachen und verdient mit. Je länger die offene Strecke, desto mehr Gold, und desto mehr
// kann schiefgehen: Kriege sperren Abschnitte, und Durchgangsländer verlangen irgendwann einen größeren Anteil.

import { bump } from './counters';
import { addRelation, linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { quiet } from './pace';
import { atWar } from './state';
import { openTrain } from './train';
import type { GameState } from './types';

export const ROUTE_MIN = 2, ROUTE_MAX = 7, ROUTE_PAY = 9, ROUTE_DAYS = 45, ROUTE_YIELD = 0.022, ROUTE_GOAL = 0.03;
export const ROUTE_REL = 0, ROUTE_SHUT_REL = -25, ROUTE_WARM = 8, ROUTE_GIFT = 8, ROUTE_SHARE = 0.5, ROUTE_REFUSE = -12, ROUTE_CLOSED = 120;
const ASK_FROM = 150, ASK_GAP = 200, ASK_REL = 55, ASK_DAYS = 45, PEACE = 1095, STEP = 5, FERRY = 3, MONTH = 30;
const HOP = 0.3, LEG = 20; // Weglänge: Grundwert je Land und Zellen je Punkt, damit die Route nicht im Zickzack springt

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income - (s.stats[s.player].road ?? 0));
/** Nachbarn über Land; Inselländer setzen mit der Fähre zu den nächsten Ländern über. */
function reach(s: GameState): number[][] {
  const alive = s.countries.filter((c) => c.alive), out: number[][] = s.countries.map((c) => (c.alive ? [...s.stats[c.id].neighbors] : []));
  for (const c of alive) if (!s.stats[c.id].neighbors.length)
    for (const x of alive.filter((o) => o.id !== c.id).map((o) => ({ id: o.id, d: cellDistance(o.capital, c.capital, s.W) })).sort((a, b) => a.d - b.d || a.id - b.id).slice(0, FERRY)) {
      if (!out[c.id].includes(x.id)) out[c.id].push(x.id);
      if (!out[x.id].includes(c.id)) out[x.id].push(c.id);
    }
  return out;
}
const joins = (s: GameState, a: number, b: number): boolean => s.stats[a].neighbors.includes(b) || !s.stats[a].neighbors.length || !s.stats[b].neighbors.length;
/** Kürzester Weg von `from` nach `to` (ohne `from`), vorbei an Feinden und an `avoid`; freundliche Länder gehen vor. */
export function roadPath(s: GameState, from: number, to: number, avoid: readonly number[] = []): number[] | null {
  return follow(ways(s, from, to, avoid), from, to);
}
function follow(prev: Map<number, number>, from: number, to: number): number[] | null {
  if (!prev.has(to)) return null;
  const out: number[] = [];
  for (let x = to; x !== from; x = prev.get(x)!) out.unshift(x);
  return out;
}
/** Vorgänger jedes Landes auf dem kürzesten Weg; mit `to` = -1 zu allen Ländern. */
function ways(s: GameState, from: number, to: number, avoid: readonly number[]): Map<number, number> {
  const p = s.player, near = reach(s), cost = new Map<number, number>([[from, 0]]), prev = new Map<number, number>(), open = new Set([from]);
  while (open.size) {
    let cur = -1;
    for (const x of open) if (cur < 0 || cost.get(x)! < cost.get(cur)!) cur = x;
    if (cur === to) break;
    open.delete(cur);
    for (const x of near[cur]) {
      if (x === p || avoid.includes(x) || atWar(s, p, x)) continue;
      const v = cost.get(cur)! + HOP + cellDistance(s.countries[cur].capital, s.countries[x].capital, s.W) / LEG + (relation(s, p, x) < ROUTE_REL && !linked(s, p, x) ? 0.9 : 0);
      if (v < (cost.get(x) ?? Infinity) - 1e-9) { cost.set(x, v); prev.set(x, cur); open.add(x); }
    }
  }
  return prev;
}
export const roadWilling = (s: GameState, x: number): boolean => s.countries[x].alive && !atWar(s, s.player, x) && (linked(s, s.player, x) || relation(s, s.player, x) >= ROUTE_REL);

export type PlanBlock = '' | 'none' | 'have' | 'war' | 'near' | 'far';
export function planBlock(s: GameState, to: number): PlanBlock {
  const p = s.player;
  if (!s.cities || p < 0 || to === p || !s.countries[to]?.alive || !s.countries[p].alive || s.exile) return 'none';
  if (s.road) return 'have';
  if (atWar(s, p, to)) return 'war';
  const path = roadPath(s, p, to);
  return !path || path.length > ROUTE_MAX ? 'far' : path.length < ROUTE_MIN ? 'near' : '';
}
export function planRoad(s: GameState, to: number): boolean {
  if (planBlock(s, to)) return false;
  s.road = { path: roadPath(s, s.player, to)!, built: 0, since: s.day, share: [], calm: {} };
  s.events.push({ type: 'road', how: 'plan', c: to });
  return true;
}
/** Wie wahrscheinlich ein Land die Strecke offen hält: Freunde fast sicher, Länder im Krieg oder kühle Nachbarn weniger. */
const trust = (s: GameState, x: number): number => {
  const r = relation(s, s.player, x);
  return (linked(s, s.player, x) ? 0.98 : r >= 40 ? 0.96 : r >= 15 ? 0.92 : 0.84) * (s.wars.some((w) => w.a === x || w.b === x) ? 0.85 : 1);
};
/** Das lohnendste Ziel: Jeder Abschnitt zählt nur so viel, wie der Weg bis dorthin sicher ist. Alle Länder müssen heute schon mitmachen. */
export function roadCounsel(s: GameState): { to: number; n: number; share: number } | null {
  const p = s.player;
  if (!s.cities || p < 0 || s.road || s.exile || !s.countries[p].alive) return null;
  const prev = ways(s, p, -1, []);
  let best: { to: number; n: number; share: number } | null = null, top = 0;
  for (const { id } of s.countries) {
    const path = id === p ? null : follow(prev, p, id);
    if (!path || path.length < ROUTE_MIN || path.length > ROUTE_MAX || !path.every((x) => roadWilling(s, x))) continue;
    let safe = 1, v = 0;
    for (const x of path) { safe *= trust(s, x); v += safe * ROUTE_YIELD; }
    v += safe * ROUTE_GOAL;
    if (v > top) { top = v; best = { to: id, n: path.length, share: path.length * ROUTE_YIELD + ROUTE_GOAL }; }
  }
  return best;
}
export const roadPay = (s: GameState): number => ROUTE_PAY * inc(s);
export const giftPay = (s: GameState): number => ROUTE_GIFT * inc(s);

export type NextBlock = '' | 'none' | 'done' | 'busy' | 'unwilling' | 'gap' | 'gold';
/** Was hindert den Bau des nächsten Abschnitts? */
export function nextBlock(s: GameState): NextBlock {
  const r = s.road;
  if (!r || s.player < 0) return 'none';
  if (r.doing) return 'busy';
  if (r.built >= r.path.length) return 'done';
  if (roadOpen(s) < r.built || !joins(s, r.built ? r.path[r.built - 1] : s.player, r.path[r.built])) return 'gap';
  if (!roadWilling(s, r.path[r.built])) return 'unwilling';
  return s.countries[s.player].treasury < roadPay(s) ? 'gold' : '';
}
export function buildRoad(s: GameState): boolean {
  if (nextBlock(s)) return false;
  s.countries[s.player].treasury -= roadPay(s);
  s.road!.doing = s.day + ROUTE_DAYS;
  return true;
}
export type SectionState = 'open' | 'war' | 'hate' | 'shut' | 'gone' | 'plan';
export function sectionState(s: GameState, i: number): SectionState {
  const r = s.road!, x = r.path[i], p = s.player, prev = i ? r.path[i - 1] : p;
  if (!s.countries[x].alive || !joins(s, prev, x)) return 'gone';
  if (i >= r.built) return 'plan';
  if (atWar(s, p, x) || (i > 0 && atWar(s, prev, x))) return 'war';
  if (r.shut && r.shut.c === x) return 'shut';
  return !linked(s, p, x) && relation(s, p, x) < ROUTE_SHUT_REL ? 'hate' : 'open';
}
/** So viele Abschnitte sind von der Heimat aus durchgehend befahrbar. */
export function roadOpen(s: GameState): number {
  const r = s.road;
  if (!r || s.player < 0) return 0;
  let n = 0;
  while (n < r.built && sectionState(s, n) === 'open') n++;
  return n;
}
/** Anteil am Einkommen, den `n` offene Abschnitte bringen. */
export function roadShare(s: GameState, n: number): number {
  const r = s.road!;
  let v = 0;
  for (let i = 0; i < n; i++) v += ROUTE_YIELD * (r.share.includes(r.path[i]) ? 1 - ROUTE_SHARE : 1);
  return v + (n >= r.path.length ? ROUTE_GOAL : 0);
}
export const roadGold = (s: GameState): number => (s.road ? roadShare(s, roadOpen(s)) * inc(s) : 0);
/** Einnahmen verbuchen: für den Spieler und einen Abschnitt für jedes offene Land (cities.ts). */
export function roadIncome(s: GameState): void {
  if (!s.road || s.player < 0) return;
  const n = roadOpen(s), v = roadGold(s), each = ROUTE_YIELD * inc(s);
  for (let i = 0; i < n; i++) s.stats[s.road.path[i]].income += each * (s.road.share.includes(s.road.path[i]) ? 1 + ROUTE_SHARE : 1);
  s.stats[s.player].road = v;
  s.stats[s.player].income += v;
}
/** Umweg ab der ersten Störung: neuer Weg zum selben Ziel. Er meidet das störende Land und jedes andere, das heute nicht mitmacht;
 *  sonst spränge die Route zwischen zwei gesperrten Wegen hin und her. */
export function detour(s: GameState): number[] | null {
  const r = s.road;
  if (!r || r.doing) return null;
  const n = roadOpen(s), to = r.path[r.path.length - 1], bad = r.path[n];
  if (n >= r.path.length || bad === to || (n === r.built && roadWilling(s, bad) && joins(s, n ? r.path[n - 1] : s.player, bad))) return null;
  const keep = r.path.slice(0, n), cold = s.countries.filter((c) => c.alive && c.id !== to && c.id !== s.player && !roadWilling(s, c.id)).map((c) => c.id);
  const rest = roadPath(s, n ? keep[n - 1] : s.player, to, [...keep, bad, ...cold]);
  if (!rest || n + rest.length > ROUTE_MAX + 1) return null;
  const path = [...keep, ...rest];
  return path.some((x, i) => i >= n && i > 0 && atWar(s, path[i - 1], x)) ? null : path; // auch zwei Länder auf dem Weg dürfen nicht miteinander im Krieg sein
}
export const roadAsk = (s: GameState): number => s.road?.ask?.c ?? -1;

export type RoadMove = 'build' | 'detour' | 'share' | 'gift' | 'refuse' | 'drop';
export function moveRoad(s: GameState, act: RoadMove): boolean {
  const r = s.road, p = s.player;
  if (!r || p < 0) return false;
  if (act === 'build') return buildRoad(s);
  if (act === 'drop') { delete s.road; s.events.push({ type: 'road', how: 'drop', c: r.path[r.path.length - 1] }); return true; }
  if (act === 'detour') {
    const path = detour(s);
    if (!path) return false;
    r.built = roadOpen(s);
    r.path = path;
    r.share = r.share.filter((x) => path.includes(x));
    if (r.ask && !path.includes(r.ask.c)) delete r.ask;
    delete r.shut;
    return true;
  }
  const c = r.ask?.c;
  if (c === undefined) return false;
  if (act === 'gift') {
    if (s.countries[p].treasury < giftPay(s)) return false;
    s.countries[p].treasury -= giftPay(s);
    s.countries[c].treasury += giftPay(s);
    addRelation(s, p, c, ROUTE_WARM);
  } else if (act === 'share') r.share.push(c);
  else if (act === 'refuse') { addRelation(s, p, c, ROUTE_REFUSE); r.shut = { c, until: s.day + ROUTE_CLOSED }; }
  else return false;
  r.calm[c] = s.day + PEACE;
  delete r.ask;
  return true;
}
export function roadStep(s: GameState): void {
  const r = s.road, p = s.player;
  if (!r || p < 0) return;
  if (!s.countries[p].alive || s.exile || r.path.includes(p)) { delete s.road; return; }
  const to = r.path[r.path.length - 1];
  if (!s.countries[to].alive) { delete s.road; s.events.push({ type: 'road', how: 'lost', c: to }); return; }
  if (r.shut && r.shut.until <= s.day) delete r.shut;
  if (r.doing) {
    const x = r.path[r.built];
    if (!s.countries[x].alive || atWar(s, p, x)) delete r.doing; // der Bau wird abgebrochen
    else if (r.doing <= s.day) {
      delete r.doing;
      if ((r.was ?? 0) === r.built) r.was = r.built + 1;
      r.built++;
      addRelation(s, p, x, ROUTE_WARM);
      const end = r.built === r.path.length;
      if (end) { bump(s, 'roads'); s.counters!.roadLen = Math.max(s.counters!.roadLen ?? 0, r.path.length); }
      s.events.push({ type: 'road', how: end ? 'goal' : 'section', c: x }); if (end) openTrain(s, x);
    }
  }
  if (s.day % STEP) return;
  const n = roadOpen(s);
  if (n < (r.was ?? 0) && n < r.built) s.events.push({ type: 'road', how: 'broken', c: r.path[n] });
  else if (r.was !== undefined && r.was < r.built && n === r.built) s.events.push({ type: 'road', how: 'again', c: r.path[n - 1] });
  r.was = n;
  if (r.ask) { if (!r.path.slice(0, n).includes(r.ask.c)) delete r.ask; else if (r.ask.until <= s.day) moveRoad(s, 'refuse'); return; }
  if (n < 2 || s.day % MONTH > STEP || s.day - r.since < ASK_FROM || s.day - (r.asked ?? -ASK_GAP) < ASK_GAP || !quiet(s)) return;
  const who = r.path.slice(0, n).filter((x) => x !== to && !linked(s, p, x) && relation(s, p, x) < ASK_REL && !r.share.includes(x) && (r.calm[x] ?? 0) <= s.day);
  if (!who.length) return;
  const c = who.sort((a, b) => relation(s, p, a) - relation(s, p, b) || a - b)[0];
  r.ask = { c, until: s.day + ASK_DAYS };
  r.asked = s.day;
  s.events.push({ type: 'road', how: 'ask', c });
}
