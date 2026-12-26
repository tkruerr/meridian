// Flucht bei Nacht (nur Spieler): Fällt das eigene Land, schleicht die Regierung in zwei Etappen zur Grenze. Wächter laufen feste Wege auf und ab,
// ihre Laternen leuchten auf ihr Feld und das nächste. Wer ungesehen ankommt, bringt mehr Rückhalt mit ins Exil. Ohne Zufallsstrom.

import type { FleeJob, GameState } from './types';

export const FLEE_W = 6, FLEE_H = 4, FLEE_STAGES = 2, FLEE_MOVES = 34, FLEE_CAUGHT = 3, FLEE_DAYS = 20, FLEE_TURN = 2 * (FLEE_H - 1), FLEE_AID = [0, 4, 8, 12] as const;
export type FleeAct = 'right' | 'up' | 'down' | 'left' | 'stay';
export const FLEE_ACTS: Record<FleeAct, readonly [number, number]> = { right: [1, 0], up: [0, -1], down: [0, 1], left: [-1, 0], stay: [0, 0] };
/** start und goal sind Zeilen ganz links und ganz rechts; guards: Spalte und Vorsprung auf dem Weg; bush: Verstecke */
export interface FleeLevel { start: number; goal: number; guards: { x: number; off: number }[]; bush: number[]; best: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4c7, 0x9e3779b1) ^ Math.imul(b + 0x1f3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export const fleeCell = (x: number, y: number): number => y * FLEE_W + x;
/** Zeile eines Wächters nach so vielen Zügen: hinunter und wieder hinauf */
export const guardRow = (off: number, step: number): number => { const q = (off + step) % FLEE_TURN; return q < FLEE_H ? q : FLEE_TURN - q; };
/** Beleuchtete Felder nach so vielen Zügen */
export const fleeLit = (l: Pick<FleeLevel, 'guards'>, step: number): number[] => l.guards.flatMap((g) => [fleeCell(g.x, guardRow(g.off, step)), fleeCell(g.x, guardRow(g.off, step + 1))]);
export const fleeSeen = (l: Pick<FleeLevel, 'guards' | 'bush'>, cell: number, step: number): boolean => !l.bush.includes(cell) && fleeLit(l, step).includes(cell);
export function fleeMoves(cell: number): FleeAct[] {
  const x = cell % FLEE_W, y = (cell - x) / FLEE_W;
  return (Object.keys(FLEE_ACTS) as FleeAct[]).filter((a) => { const [dx, dy] = FLEE_ACTS[a]; return x + dx >= 0 && x + dx < FLEE_W && y + dy >= 0 && y + dy < FLEE_H; });
}
export const fleeTo = (cell: number, a: FleeAct): number => cell + FLEE_ACTS[a][0] + FLEE_ACTS[a][1] * FLEE_W;
/** Kürzester ungesehener Weg, wenn man bei Zug `step` losgeht; leer, wenn es keinen gibt */
export function fleeWay(l: Pick<FleeLevel, 'guards' | 'bush' | 'goal'>, from: number, step: number): FleeAct[] {
  let now: { c: number; way: FleeAct[] }[] = [{ c: from, way: [] }]; const goal = fleeCell(FLEE_W - 1, l.goal), seen = new Set<number>();
  for (let n = 1; now.length; n++) {
    const next: typeof now = [];
    for (const { c, way } of now) for (const a of fleeMoves(c)) { const to = fleeTo(c, a), k = to * FLEE_TURN + ((step + n) % FLEE_TURN); if (seen.has(k) || fleeSeen(l, to, step + n)) continue; seen.add(k); if (to === goal) return [...way, a]; next.push({ c: to, way: [...way, a] }); }
    now = next;
  }
  return [];
}
/** Etappe zum Zufallswert: so lange gewürfelt, bis es einen Weg gibt, der mehr verlangt als geradeaus zu laufen. */
export function fleeLevel(seed: number, stage: number): FleeLevel {
  for (let k = 0; ; k++) {
    const q = seed * 31 + stage * 1009 + k * 7919, r = (i: number, n: number): number => mix(q, i) % n, free = r(0, 4), cols = stage ? [1, 2, 3, 4].filter((x) => x !== free + 1) : r(0, 2) ? [1, 3] : [2, 4];
    const l = { start: r(1, FLEE_H), goal: r(2, FLEE_H), guards: cols.map((x, i) => ({ x, off: r(3 + i, FLEE_TURN) })), bush: [...new Set([0, 1, 2].map((i) => fleeCell(1 + r(10 + i, 4), r(20 + i, FLEE_H))))] };
    const best = fleeWay(l, fleeCell(0, l.start), 0).length;
    if (best > FLEE_W - 1 + Math.abs(l.start - l.goal) && best <= 11) return { ...l, best };
  }
}
export const fleeOpen = (s: GameState): boolean => !!s.flee && s.player >= 0;
export function openFlee(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void { s.flee = { until: s.day + FLEE_DAYS, seed, stage: 0, at: fleeCell(0, fleeLevel(seed, 0).start), step: 0, moves: 0, caught: 0 }; }
export const fleeScore = (x: Pick<FleeJob, 'stage' | 'caught'>): number => (x.stage < FLEE_STAGES ? 0 : Math.max(1, 3 - x.caught));
/** Ein Schritt; -1 heißt: gleich in den Heuwagen steigen */
export function fleeGo(s: GameState, act: FleeAct | -1): boolean {
  if (!fleeOpen(s)) return false;
  const x = s.flee!; if (act === -1) { delete s.flee; return true; }
  if (!fleeMoves(x.at).includes(act)) return false;
  const l = fleeLevel(x.seed, x.stage), to = fleeTo(x.at, act); x.step++; x.moves++;
  if (fleeSeen(l, to, x.step)) { x.caught++; x.at = fleeCell(0, l.start); } else x.at = to;
  if (x.at === fleeCell(FLEE_W - 1, l.goal)) { x.stage++; x.step = 0; if (x.stage < FLEE_STAGES) x.at = fleeCell(0, fleeLevel(x.seed, x.stage).start); }
  if (x.stage < FLEE_STAGES && x.caught < FLEE_CAUGHT && x.moves < FLEE_MOVES) return true;
  const n = fleeScore(x); delete s.flee; if (s.exile) s.exile.support = Math.min(100, s.exile.support + FLEE_AID[n]);
  s.events.push({ type: 'flee', n });
  return true;
}
export function fleeStep(s: GameState): void { if (s.flee && (!s.exile || s.day > s.flee.until)) delete s.flee; }
