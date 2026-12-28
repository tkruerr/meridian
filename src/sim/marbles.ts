// Murmelbahn (nur Spieler, im Frieden): Eine Murmel fällt von oben durch ein Brett voller Rampen. Nur aus einem der fünf Löcher rollt sie in den Becher mit dem Stern.
// Vier Bretter, jedes höher als das letzte. Der Befehl nennt nur das Loch. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const MARBLES_N = 4, MARBLES_COLS = 5, MARBLES_ROWS = [4, 5, 6, 7] as const, MARBLES_FIRST = 40, MARBLES_GAP = 520, MARBLES_SPREAD = 160, MARBLES_DAYS = 12, MARBLES_STAB = [0, 1, 2, 4] as const;
/** ramps je Reihe und Spalte: -1 nach links, 1 nach rechts, 0 frei; goal: Becher mit dem Stern */
export interface MarbleBoard { ramps: number[][]; goal: number; best: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b3, 0x9e3779b1) ^ Math.imul(b + 0x92b, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Spalte über jeder Reihe und am Ende die Spalte des Bechers */
export function marblePath(ramps: readonly (readonly number[])[], from: number): number[] { const out = [from]; for (const r of ramps) out.push(out[out.length - 1] + r[out[out.length - 1]]); return out; }
export function marbleBoard(seed: number, round: number): MarbleBoard {
  for (let go = 0; ; go++) {
    const k = seed * 37 + round * 983 + go * 7907, ramps: number[][] = []; let c = 0;
    for (let y = 0; y < MARBLES_ROWS[round]; y++) { const row = Array<number>(MARBLES_COLS).fill(0); for (let n = 0; n < 9; n++) { const x = mix(k, ++c) % MARBLES_COLS, d = mix(k, ++c) % 2 ? 1 : -1, to = x + d; if (row[x] || to < 0 || to >= MARBLES_COLS || row[to] || (x > 0 && row[x - 1] === 1) || (x < MARBLES_COLS - 1 && row[x + 1] === -1)) continue; row[x] = d; } ramps.push(row); }
    const ends = Array.from({ length: MARBLES_COLS }, (_, i) => marblePath(ramps, i)), good = ends.flatMap((p, i) => (ends.filter((q) => q[q.length - 1] === p[p.length - 1]).length === 1 && p.filter((v, j) => j > 0 && v !== p[j - 1]).length >= 2 + Math.floor(round / 2) && p[p.length - 1] !== i ? [i] : []));
    if (!good.length) continue; const best = good[mix(k, 999) % good.length]; return { ramps, best, goal: ends[best][MARBLES_ROWS[round]] };
  }
}
export const marblesSum = (got: readonly boolean[]): number => got.filter(Boolean).length;
export const marblesScore = (sum: number): number => (sum >= MARBLES_N ? 3 : sum >= 2 ? 2 : 1);
export const marblesOpen = (s: GameState): boolean => !!s.marbles && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMarbles(s: GameState, seed = (s.day * 137 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'marbles'); const kit = (s.marblesKit = s.marblesKit === 0 ? 1 : 0); // Murmel und Hamster wechseln sich ab
  s.marbles = { ...(kit ? { kit } : {}), until: s.day + MARBLES_DAYS, seed, got: [] }; s.marblesNext = s.day + MARBLES_GAP + jitter(s, 507, MARBLES_SPREAD); s.events.push({ type: 'marbles', how: 'start', kit });
}
/** hole: Loch 0 bis 4, null vor der ersten Murmel abgesagt */
export function marblesGo(s: GameState, hole: number | null): boolean {
  if (!marblesOpen(s)) return false; const x = s.marbles!; if (hole === null) { if (x.got.length) return false; delete s.marbles; return true; }
  if (!Number.isInteger(hole) || hole < 0 || hole >= MARBLES_COLS) return false; x.got.push(hole === marbleBoard(x.seed, x.got.length).best); if (x.got.length < MARBLES_N) return true;
  const n = marblesScore(marblesSum(x.got)); x.done = n; delete s.marbles; addStab(s, s.player, MARBLES_STAB[n]); s.events.push({ type: 'marbles', how: 'done', n, kit: x.kit }); return true;
}
export function marblesStep(s: GameState): void {
  const p = s.player;
  if (s.marbles) { if (!marblesOpen(s) || s.day > s.marbles.until) delete s.marbles; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.marblesNext ?? MARBLES_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'marbles')) return;
  openMarbles(s);
}
