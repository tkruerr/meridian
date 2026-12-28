// Heckenlabyrinth nach dem Gipfel (nur Spieler, im Frieden): Drei Gäste haben sich verlaufen, und der Tee wird kalt. Einmal sieht man alles von oben, danach nur noch, was die
// Laterne beleuchtet. Man tippt eine Richtung und läuft bis zur nächsten Kreuzung. Der Film meldet nur, wie viele am Tisch angekommen sind. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const MAZE_W = 12, MAZE_H = 6, MAZE_GUESTS = 3, MAZE_LOOPS = 9, MAZE_SLACK = 1.4, MAZE_FIRST = 95, MAZE_GAP = 540, MAZE_SPREAD = 170, MAZE_DAYS = 12, MAZE_STAB = [0, 1, 2, 4] as const;
const N = MAZE_W * MAZE_H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** open: je Feld ein Bit für jeden offenen Nachbarn (1 oben, 2 rechts, 4 unten, 8 links); Felder zählen zeilenweise */
export interface MazeField { open: number[]; home: number; guests: number[]; /** so viele Schritte bleibt der Tee warm */ time: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x53b, 0x9e3779b1) ^ Math.imul(b + 0x1d9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Nachbarfeld in Richtung w (0 oben, 1 rechts, 2 unten, 3 links), -1 außerhalb */
export const mazeTo = (at: number, w: number): number => { const x = (at % MAZE_W) + DX[w], y = Math.floor(at / MAZE_W) + DY[w]; return x < 0 || y < 0 || x >= MAZE_W || y >= MAZE_H ? -1 : y * MAZE_W + x; };
export const mazeWays = (f: MazeField, at: number): number[] => [0, 1, 2, 3].filter((w) => f.open[at] & (1 << w));
/** Schritte von einem Feld zu allen anderen */
export function mazeFar(open: number[], from: number): number[] {
  const far = Array<number>(N).fill(-1), list = [from]; far[from] = 0;
  for (const at of list) for (let w = 0; w < 4; w++) { const to = mazeTo(at, w); if (to >= 0 && open[at] & (1 << w) && far[to] < 0) { far[to] = far[at] + 1; list.push(to); } }
  return far;
}
export function mazeField(seed: number): MazeField {
  const open = Array<number>(N).fill(0), home = 3 * MAZE_W, seen = new Set([home]), path = [home]; let n = 0;
  const cut = (at: number, w: number): void => { open[at] |= 1 << w; open[mazeTo(at, w)] |= 1 << ((w + 2) % 4); };
  while (path.length) { const at = path[path.length - 1], next = [0, 1, 2, 3].filter((w) => { const to = mazeTo(at, w); return to >= 0 && !seen.has(to); }); if (!next.length) { path.pop(); continue; } const w = next[mix(seed, n++) % next.length], to = mazeTo(at, w); cut(at, w); seen.add(to); path.push(to); }
  // ein paar Durchgänge mehr, sonst gäbe es immer nur einen einzigen Weg: zuerst dort, wo die Hecke am längsten aufhält
  for (let i = 0; i < MAZE_LOOPS; i++) { let best = -1, way = 0, far = 0; for (let q = 0; q < 14; q++) { const v = mix(seed + 31 * i, n++), at = v % N, w = (v >>> 9) % 4, to = mazeTo(at, w); if (to < 0 || open[at] & (1 << w)) continue; const d = mazeFar(open, at)[to]; if (d > far) { far = d; best = at; way = w; } } if (best >= 0) cut(best, way); }
  const from = mazeFar(open, home), guests: number[] = [], fars = [from];
  for (let g = 0; g < MAZE_GUESTS; g++) { let best = -1, top = -1; for (let at = 0; at < N; at++) { if (from[at] < 5 || guests.includes(at)) continue; const v = Math.min(...fars.map((d) => Math.min(d[at], 13))) * 10 + (mix(seed + g, at) % 40); if (v > top) { top = v; best = at; } } guests.push(best); fars.push(mazeFar(open, best)); }
  const [a, b, c] = guests, d = (x: number, y: number): number => fars[guests.indexOf(x) + 1][y], tour = Math.min(...[[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]].map(([p, q, r]) => from[p] + d(p, q) + d(q, r) + from[r]));
  return { open, home, guests, time: Math.ceil(tour * MAZE_SLACK) + 4 };
}
/** Der Weg bis zur nächsten Entscheidung: um Ecken geht es von selbst, Halt ist an Kreuzungen, in Sackgassen, bei stops (Gästen) und am Tisch */
export function mazeRun(f: MazeField, at: number, way: number, stops: readonly number[]): number[] {
  const path: number[] = []; let w = way;
  for (let i = 0; i < N; i++) {
    if (!(f.open[at] & (1 << w))) break; at = mazeTo(at, w); path.push(at); if (at === f.home || stops.includes(at)) break;
    const on = mazeWays(f, at).filter((q) => q !== (w + 2) % 4); if (on.length !== 1) break; w = on[0];
  }
  return path;
}
export const mazeScore = (n: number): number => (n >= MAZE_GUESTS ? 3 : n === 2 ? 2 : 1);
export const mazeOpen = (s: GameState): boolean => !!s.maze && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMaze(s: GameState, seed = (s.day * 211 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'maze'); const kit = (s.mazeKit = s.mazeKit === 0 ? 1 : 0); // Schlossgarten und Maisfeld wechseln sich ab
  s.maze = { ...(kit ? { kit } : {}), until: s.day + MAZE_DAYS, seed }; s.mazeNext = s.day + MAZE_GAP + jitter(s, 547, MAZE_SPREAD); s.events.push({ type: 'maze', how: 'start', kit });
}
/** home: Gäste am Tisch, null abgesagt */
export function mazeGo(s: GameState, home: number | null): boolean {
  if (!mazeOpen(s)) return false; const x = s.maze!; if (home === null) { delete s.maze; return true; } if (!Number.isInteger(home) || home < 0 || home > MAZE_GUESTS) return false;
  const n = (x.done = mazeScore(home)); delete s.maze; addStab(s, s.player, MAZE_STAB[n]); s.events.push({ type: 'maze', how: 'done', n, kit: x.kit }); return true;
}
export function mazeStep(s: GameState): void {
  const p = s.player;
  if (s.maze) { if (!mazeOpen(s) || s.day > s.maze.until) delete s.maze; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.mazeNext ?? MAZE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'maze')) return;
  openMaze(s);
}
