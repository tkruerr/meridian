// TV-Duell (nur Spieler): Zwei Wochen vor der Wahl stichelt der Gegenkandidat fünfmal, und nur eine von drei Antworten sitzt wirklich.
// Wer die Pointe erkennt, gewinnt Stimmen. Wer nicht hingeht, verliert nichts. Ohne Zufallsstrom.

import { asking, quiet } from './pace';
import type { GameState, TvDuel } from './types';

export const DUEL_JABS = 14, DUEL_ROUNDS = 5, DUEL_PICKS = 3, DUEL_BEFORE = 14, DUEL_GAIN = [-3, -1, 1, 3, 4, 6] as const;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x2b9, 0x9e3779b1) ^ Math.imul(b + 0x8d1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const draw = (pool: number[], seed: number, k: number): number => pool.splice(Math.floor(frac(seed, k) * pool.length), 1)[0];
export const duelOpen = (s: GameState): boolean => !!s.vote?.tv && !s.vote.lost && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Drei Antworten zur laufenden Stichelei, eine davon passt; die anderen gehören zu Sprüchen, die heute Abend nicht fallen. */
export function duelPicks(x: TvDuel): number[] {
  const jab = x.jabs[Math.min(x.at, DUEL_ROUNDS - 1)], pool = Array.from({ length: DUEL_JABS }, (_, i) => i).filter((i) => !x.jabs.includes(i)), l = [jab];
  while (l.length < DUEL_PICKS) l.push(draw(pool, x.seed, 20 + x.at * 10 + l.length));
  const out: number[] = []; while (l.length) out.push(draw(l, x.seed, 100 + x.at * 10 + l.length));
  return out;
}
export function openDuel(s: GameState, seed = s.day * 37 + (s.relSeed ?? 0)): void {
  const v = s.vote; if (!v) return;
  asking(s); const pool = Array.from({ length: DUEL_JABS }, (_, i) => i);
  v.tv = { seed, jabs: Array.from({ length: DUEL_ROUNDS }, (_, i) => draw(pool, seed, i)), at: 0, good: [] }; v.aired = true;
  s.events.push({ type: 'tvduel', how: 'start' });
}
/** pick: Nummer der Antwort, -1: nicht hingehen oder früher gehen */
export function duelSay(s: GameState, pick: number): boolean {
  if (!duelOpen(s)) return false;
  const v = s.vote!, x = v.tv!;
  if (pick === -1) { if (x.at) finish(s, x); else delete v.tv; return true; }
  if (!duelPicks(x).includes(pick)) return false;
  x.good.push(pick === x.jabs[x.at]); x.at++;
  if (x.at >= DUEL_ROUNDS) finish(s, x);
  return true;
}
function finish(s: GameState, x: TvDuel): void {
  const n = x.good.filter(Boolean).length; delete s.vote!.tv; s.vote!.all += DUEL_GAIN[n];
  s.events.push({ type: 'tvduel', how: 'done', n });
}
export function duelStep(s: GameState): void {
  const v = s.vote; if (!v || !s.cities || v.lost || v.aired || v.tv || s.player < 0 || !s.countries[s.player]?.alive || s.exile) return;
  if (s.day >= v.on - DUEL_BEFORE && s.day < v.on - 2 && s.asked !== s.day && (quiet(s) || s.day >= v.on - 6) && !s.dilemma && !s.summit && !s.showdown && !s.speech) openDuel(s);
}
