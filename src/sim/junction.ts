// Stellwerk (nur Spieler, im Krieg): Lazarettzüge fahren nacheinander über ein Gleisfeld. Jede Weiche springt um, sobald ein Zug über sie gefahren ist.
// Der Spieler stellt die Weichen vor der Abfahrt so, dass jeder Zug an seinem Bahnhof ankommt. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Reihen von Weichen und Zahl der Züge je Runde; unter n Reihen liegen n + 1 Bahnhöfe */
export const JUNCTION_PLAN = [[2, 2], [3, 3], [3, 4]] as const, JUNCTION_MISS = 5;
export const JUNCTION_ROUNDS = 3, JUNCTION_FIRST = 60, JUNCTION_GAP = 430, JUNCTION_SPREAD = 160, JUNCTION_DAYS = 12, JUNCTION_WAR = 10, JUNCTION_STAB = [1, 1, 2, 3] as const;
/** Nummer der Weiche: Reihe r, Platz i von links */
export const junctionAt = (r: number, i: number): number => (r * (r + 1)) / 2 + i;
/** Weg eines Zuges als Plätze je Reihe, der letzte ist der Bahnhof. Die überfahrenen Weichen springen in sw um. 0: nach links, 1: nach rechts */
function pass(rows: number, sw: number[]): number[] { let i = 0; const way = [0]; for (let r = 0; r < rows; r++) { const k = junctionAt(r, i); i += sw[k]; sw[k] = 1 - sw[k]; way.push(i); } return way; }
export function junctionRun(rows: number, sw: readonly number[], trains: number): number[][] { const q = [...sw], out: number[][] = []; for (let n = 0; n < trains; n++) out.push(pass(rows, q)); return out; }
const ends = (rows: number, sw: readonly number[], n: number): number[] => junctionRun(rows, sw, n).map((w) => w[rows]);
/** Züge, die an ihrem Bahnhof ankommen */
export const junctionHits = (rows: number, sw: readonly number[], to: readonly number[]): number => ends(rows, sw, to.length).filter((e, k) => e === to[k]).length;
/** Ziele der Züge und Stellung der Weichen am Anfang einer Runde: lösbar, höchstens ein Zug fährt schon richtig, und die Züge wollen nicht alle zum selben Bahnhof */
export function junctionDeal(seed: number, round: number): { sw: number[]; to: number[] } {
  let q = 0; const [rows, n] = JUNCTION_PLAN[round], size = junctionAt(rows, 0), bit = (): number => { let h = Math.imul(seed + round * 131 + 5, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 7) & 1; };
  const deal = (): number[] => Array.from({ length: size }, bit);
  for (let i = 0; i < 300; i++) { const to = ends(rows, deal(), n), sw = deal(); if (new Set(to).size > 1 && junctionHits(rows, sw, to) < 2 && !(n === 2 && junctionHits(rows, sw, to))) return { sw, to }; }
  const sw = Array<number>(size).fill(0); return { sw, to: ends(rows, sw.map(() => 1), n) };
}
export const junctionOpen = (s: GameState): boolean => !!s.junction && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openJunction(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'junction'); const kit = (s.junctionKit = s.junctionKit === 0 ? 1 : 0); // Lazarettzüge und Rohrpost wechseln sich ab
  s.junction = { ...(kit ? { kit } : {}), until: s.day + JUNCTION_DAYS, foe, seed, round: 0, miss: 0, ...junctionDeal(seed, 0) }; s.junctionNext = s.day + JUNCTION_GAP + jitter(s, 409, JUNCTION_SPREAD); s.events.push({ type: 'junction', how: 'start', foe, kit });
}
export const junctionScore = (done: boolean, miss: number): number => (!done ? 0 : miss < 1 ? 3 : miss < 3 ? 2 : 1);
/** Weiche at umstellen, 'go': Abfahrt, 'no': der Stellwerker macht es allein */
export function junctionGo(s: GameState, at: number | 'go' | 'no'): boolean {
  if (!junctionOpen(s)) return false;
  const x = s.junction!; if (at === 'no') { delete s.junction; return true; }
  if (at !== 'go') { if (!Number.isInteger(at) || at < 0 || at >= x.sw.length) return false; x.sw[at] = 1 - x.sw[at]; return true; }
  if (junctionHits(JUNCTION_PLAN[x.round][0], x.sw, x.to) === x.to.length) { if (++x.round < JUNCTION_ROUNDS) { Object.assign(x, junctionDeal(x.seed, x.round)); return true; } } else if (++x.miss < JUNCTION_MISS) return true;
  const n = junctionScore(x.round >= JUNCTION_ROUNDS, x.miss); delete s.junction; addStab(s, s.player, JUNCTION_STAB[n]); s.events.push({ type: 'junction', how: 'done', kit: x.kit, foe: x.foe, n: Math.max(1, n) }); return true;
}
export function junctionStep(s: GameState): void {
  const p = s.player;
  if (s.junction) { if (!junctionOpen(s) || s.day > s.junction.until || !enemiesOf(s, p).length) delete s.junction; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.junctionNext ?? JUNCTION_FIRST) || s.day % 5 !== 3 || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.veil || s.still || s.span || s.cargo || s.coup?.night) return;
  const w = s.wars.find((q) => (q.a === p || q.b === p) && s.day - q.start >= JUNCTION_WAR); if (!w || !adventure(s, 'junction')) return;
  openJunction(s, w.a === p ? w.b : w.a);
}
