// Pfannkuchen-Frühstück (nur Spieler, im Frieden): Ein schiefer Stapel soll nach Größe geordnet werden, der größte nach unten.
// Der Wender greift unter einen Pfannkuchen und dreht ihn mit allem darüber um. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Pfannkuchen und wenigste Wendungen je Runde */
export const PANCAKE_PLAN = [[4, 3], [5, 4], [6, 5]] as const, PANCAKE_BEST = 12, PANCAKE_MORE = 14;
export const PANCAKE_ROUNDS = 3, PANCAKE_FIRST = 55, PANCAKE_GAP = 400, PANCAKE_SPREAD = 160, PANCAKE_DAYS = 12, PANCAKE_STAB = [1, 1, 2, 3] as const;
/** Stapel von oben nach unten, 0 ist der kleinste. Der Wender greift unter Platz k */
export const pancakeFlip = (l: readonly number[], k: number): number[] => [...l.slice(0, k + 1).reverse(), ...l.slice(k + 1)];
export const pancakeDone = (l: readonly number[]): boolean => l.every((v, i) => v === i);
const maps = new Map<number, Map<string, number>>();
/** Wenigste Wendungen, bis der Stapel stimmt */
export function pancakeBest(l: readonly number[]): number {
  const n = l.length; let m = maps.get(n);
  if (!m) { const go = Array.from({ length: n }, (_, i) => i), todo = [go]; m = new Map([[go.join(''), 0]]); for (const q of todo) for (let k = 1; k < n; k++) { const z = pancakeFlip(q, k), id = z.join(''); if (!m.has(id)) { m.set(id, m.get(q.join(''))! + 1); todo.push(z); } } maps.set(n, m); }
  return m.get(l.join('')) ?? 99;
}
/** Unter welchem Platz wenden, um dem fertigen Stapel näher zu kommen; -1, wenn er schon stimmt */
export const pancakeTip = (l: readonly number[]): number => l.findIndex((_, k) => k > 0 && pancakeBest(pancakeFlip(l, k)) < pancakeBest(l));
/** So viele Wendungen hätten bis zum Ende dieser Runde gereicht */
export const pancakePar = (round: number): number => PANCAKE_PLAN.slice(0, round + 1).reduce((a, [, n]) => a + n, 0);
export function pancakeDeal(seed: number, round: number): number[] {
  let q = 0; const [n, best] = PANCAKE_PLAN[round], roll = (m: number): number => { let h = Math.imul(seed + round * 131 + 9, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  for (let i = 0; i < 400; i++) { const pool = Array.from({ length: n }, (_, k) => k), l: number[] = []; while (pool.length) l.push(...pool.splice(roll(pool.length), 1)); if (pancakeBest(l) === best) return l; }
  return [[2, 0, 3, 1], [3, 0, 2, 4, 1], [3, 5, 0, 2, 4, 1]][round];
}
export const pancakeOpen = (s: GameState): boolean => !!s.pancake && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openPancake(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'pancake'); const kit = (s.pancakeKit = s.pancakeKit === 0 ? 1 : 0); // Pfannkuchen und Matratzen wechseln sich ab
  s.pancake = { ...(kit ? { kit } : {}), until: s.day + PANCAKE_DAYS, seed, round: 0, n: 0, l: pancakeDeal(seed, 0) }; s.pancakeNext = s.day + PANCAKE_GAP + jitter(s, 419, PANCAKE_SPREAD); s.events.push({ type: 'pancake', how: 'start', kit });
}
export const pancakeScore = (done: boolean, n: number): number => { const more = n - PANCAKE_BEST; return !done ? 0 : more < 3 ? 3 : more < 8 ? 2 : 1; };
/** Unter Platz at wenden, -1: der Koch macht es allein */
export function pancakeGo(s: GameState, at: number): boolean {
  if (!pancakeOpen(s)) return false;
  const x = s.pancake!; if (at === -1) { delete s.pancake; return true; }
  if (!Number.isInteger(at) || at < 1 || at >= x.l.length) return false;
  x.l = pancakeFlip(x.l, at); x.n++; if (pancakeDone(x.l) && ++x.round < PANCAKE_ROUNDS) x.l = pancakeDeal(x.seed, x.round);
  const done = x.round >= PANCAKE_ROUNDS; if (!done && x.n < PANCAKE_BEST + PANCAKE_MORE) return true;
  const n = pancakeScore(done, x.n); delete s.pancake; addStab(s, s.player, PANCAKE_STAB[n]); s.events.push({ type: 'pancake', how: 'done', n: Math.max(1, n), kit: x.kit }); return true;
}
export function pancakeStep(s: GameState): void {
  const p = s.player;
  if (s.pancake) { if (!pancakeOpen(s) || s.day > s.pancake.until) delete s.pancake; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.pancakeNext ?? PANCAKE_FIRST) || s.day % 5 !== 4 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'pancake')) return;
  openPancake(s);
}
