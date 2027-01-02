// Stromausfall (nur Spieler): Ein Eichhörnchen hat am Kabel geknabbert. Im Verteilerkasten dreht der Spieler zwölf Kabelstücke, bis der Strom
// vom Kraftwerk zu Krankenhaus, Schule und Bahnhof fließt. Das Netz geht immer auf. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, Outage } from './types';

export const GRID_W = 4, GRID_H = 3, GRID_IN = 4; // Einspeisung: linkes Feld der mittleren Reihe
export const OUT_FIRST = 45, OUT_GAP = 430, OUT_SPREAD = 170, OUT_DAYS = 15, OUT_SPARE = 12;
export const OUT_STAB = [-2, 0, 1, 3] as const, OUT_MOOD = 4, OUT_PAY = 4;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x4c9, 0x9e3779b1) ^ Math.imul(b + 0x7a3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Anschlüsse eines Kabelstücks als Bits: 1 oben, 2 rechts, 4 unten, 8 links. Eine Vierteldrehung im Uhrzeigersinn: */
export const turned = (m: number, n = 1): number => { for (let i = 0; i < n; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const step = (i: number, d: number): number => { const x = i % GRID_W, y = Math.floor(i / GRID_W); return d === 0 ? (y ? i - GRID_W : -1) : d === 1 ? (x < GRID_W - 1 ? i + 1 : -1) : d === 2 ? (y < GRID_H - 1 ? i + GRID_W : -1) : x ? i - 1 : -1; };
const back = (d: number): number => (d + 2) % 4;
/** Welche Kabelstücke unter Strom stehen und welche der drei Häuser rechts Licht haben. */
export function gridFlow(grid: readonly number[]): { live: boolean[]; homes: boolean[] } {
  const live = grid.map(() => false), todo = grid[GRID_IN] & 8 ? [GRID_IN] : [];
  if (todo.length) live[GRID_IN] = true;
  for (let i = todo.pop(); i !== undefined; i = todo.pop()) for (let d = 0; d < 4; d++) { const j = step(i, d); if (grid[i] & (1 << d) && j >= 0 && !live[j] && grid[j] & (1 << back(d))) { live[j] = true; todo.push(j); } }
  return { live, homes: Array.from({ length: GRID_H }, (_, r) => { const i = r * GRID_W + GRID_W - 1; return live[i] && !!(grid[i] & 2); }) };
}
export const gridLit = (grid: readonly number[]): number => gridFlow(grid).homes.filter(Boolean).length;
/** Erst ein Netz, das aufgeht, dann verdrehen. par: so viele Drehungen reichen sicher. */
export function gridMake(seed: number): { grid: number[]; par: number; sol: number[] } {
  for (let salt = 0; ; salt++) {
    let q = 0; const rnd = (n: number) => Math.floor(frac(seed + salt * 977, q++) * n), from = new Map<number, number>([[GRID_IN, -1]]), edge = [GRID_IN];
    while (from.size < GRID_W * GRID_H) { const at = edge[Math.max(rnd(edge.length), rnd(edge.length))], free = [0, 1, 2, 3].filter((d) => step(at, d) >= 0 && !from.has(step(at, d))); if (!free.length) { edge.splice(edge.indexOf(at), 1); continue; } const d = free[rnd(free.length)], j = step(at, d); from.set(j, d); edge.push(j); }
    const sol = Array<number>(GRID_W * GRID_H).fill(0); sol[GRID_IN] |= 8;
    for (let r = 0; r < GRID_H; r++) { let i = r * GRID_W + GRID_W - 1; sol[i] |= 2; for (let d = from.get(i)!; d >= 0; d = from.get(i)!) { const b = step(i, back(d)); if (sol[i] & (1 << back(d))) break; sol[i] |= 1 << back(d); sol[b] |= 1 << d; i = b; } }
    let par = 0; const grid = sol.map((m) => { const was = m, now = turned(m || [3, 5, 3][rnd(3)], rnd(4)); if (was) for (let n = 0, x = now; x !== was; x = turned(x), n++) par++; return now; });
    if ((!gridLit(grid) && par >= 8 && par <= 16) || salt > 60) return { grid, par, sol };
  }
}
export const outageOpen = (s: GameState): boolean => !!s.outage && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const outageCost = (s: GameState): number => OUT_PAY * Math.max(0.05, s.stats[s.player].income);
export const outageMax = (x: Outage): number => x.par + OUT_SPARE;
export function openOutage(s: GameState, seed = s.day * 13 + (s.relSeed ?? 0)): void {
  const { grid, par } = gridMake(seed), kit = (s.outageKit = s.outageKit === 0 ? 1 : 0); // Strom und Wasser wechseln sich ab
  s.outage = { ...(kit ? { kit } : {}), until: s.day + OUT_DAYS, grid, par, n: 0 };
  s.outageNext = s.day + OUT_GAP + jitter(s, 109, OUT_SPREAD);
  began(s, 'outage');
  s.events.push({ type: 'outage', how: 'start', kit });
}
function finish(s: GameState, n: number): void {
  const kit = s.outage?.kit; delete s.outage; addStab(s, s.player, OUT_STAB[n]);
  if (n === GRID_H && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + OUT_MOOD);
  s.events.push({ type: 'outage', how: 'done', n, kit });
}
/** at: Kabelstück drehen, -1: so lassen, -2: eine Firma bezahlen */
export function outageTurn(s: GameState, at: number): boolean {
  if (!outageOpen(s)) return false;
  const x = s.outage!, k = s.countries[s.player];
  if (at === -2 && !x.n) { const v = outageCost(s); if (k.treasury < v) return false; k.treasury -= v; delete s.outage; s.events.push({ type: 'outage', how: 'paid', kit: x.kit }); return true; }
  if (at === -1 && x.n) { finish(s, gridLit(x.grid)); return true; }
  if (!Number.isInteger(at) || at < 0 || at >= x.grid.length) return false;
  x.grid[at] = turned(x.grid[at]); x.n++;
  const lit = gridLit(x.grid);
  if (lit === GRID_H || x.n >= outageMax(x)) finish(s, lit);
  return true;
}
export function outageStep(s: GameState): void {
  const p = s.player;
  if (s.outage) { if (!outageOpen(s)) delete s.outage; else if (s.day > s.outage.until) finish(s, gridLit(s.outage.grid)); return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.outageNext ?? OUT_FIRST) || s.day % 5 !== 3 || !adventure(s, 'outage') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast) return;
  openOutage(s);
}
