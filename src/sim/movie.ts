// Film ab! (nur Spieler): Ein Studio verfilmt die eigene Regierungszeit. Fünf Szenen, für jede drei Arten zu drehen: lustig, spannend, fürs Herz.
// Beifall und Kosten stehen dabei. Zwei gleiche Szenen hintereinander langweilen, das Publikum des Abends hat eine Lieblingsart, das Geld ist knapp. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** 0 lustig, 1 spannend, 2 fürs Herz */
export interface MovieScene { id: string; takes: readonly [number, number][] } // je Art Beifall und Kosten
const S = (id: string, ...takes: [number, number][]): MovieScene => ({ id, takes });
/** Die letzte Szene ist immer das Finale; je Szene ist eine Art umsonst */
export const MOVIE_SCENES: readonly MovieScene[] = [
  S('day', [1, 0], [5, 4], [3, 2]), S('foe', [3, 1], [5, 3], [2, 0]), S('car', [3, 2], [6, 4], [2, 0]), S('sea', [4, 3], [5, 3], [1, 0]), S('talk', [2, 0], [4, 3], [4, 2]), S('ghost', [4, 2], [3, 1], [2, 0]),
  S('sand', [2, 0], [5, 4], [3, 1]), S('rail', [3, 1], [6, 4], [2, 0]), S('robot', [4, 2], [5, 4], [2, 0]), S('moon', [2, 0], [5, 3], [5, 3]),
  S('jungle', [3, 1], [6, 4], [2, 0]), S('dive', [2, 0], [5, 3], [4, 2]), S('wild', [4, 2], [5, 3], [1, 0]), S('dino', [4, 2], [6, 4], [2, 0]), S('dance', [2, 0], [5, 4], [4, 2]), S('end', [4, 2], [6, 4], [2, 0]),
];
export const MOVIE_CUTS = 5, MOVIE_CASH = 9, MOVIE_LOVE = 1, MOVIE_BORE = 2, MOVIE_FIRST = 45, MOVIE_GAP = 520, MOVIE_SPREAD = 160, MOVIE_DAYS = 12, MOVIE_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3c5, 0x9e3779b1) ^ Math.imul(b + 0x7a1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Vier verschiedene Szenen und das Finale */
export function movieBook(seed: number): number[] { const end = MOVIE_SCENES.length - 1; return [...MOVIE_SCENES.map((_, i) => i).slice(0, end).sort((a, b) => mix(seed, a) - mix(seed, b)).slice(0, MOVIE_CUTS - 1), end]; }
/** Lieblingsart des Publikums: 0 Kinder, 1 Jugendliche, 2 Großeltern */
export const movieCrowd = (seed: number): number => mix(seed, 77) % 3;
/** Beifall und Kosten einer Art, last: Art der Szene davor (-1 keine) */
export function movieTake(scene: number, how: number, last: number, crowd: number): [number, number] { const [a, k] = MOVIE_SCENES[scene].takes[how]; return [Math.max(0, a + (how === crowd ? MOVIE_LOVE : 0) - (how === last ? MOVIE_BORE : 0)), k]; }
/** Beifall und übriges Geld nach den gedrehten Szenen */
export function movieSum(seed: number, cuts: readonly number[]): { claps: number; cash: number } { const b = movieBook(seed), w = movieCrowd(seed); let claps = 0, cash = MOVIE_CASH; cuts.forEach((h, i) => { const [a, k] = movieTake(b[i], h, cuts[i - 1] ?? -1, w); claps += a; cash -= k; }); return { claps, cash }; }
/** Meister Beifall, der mit dem Geld möglich ist */
export function movieBest(seed: number, cuts: readonly number[] = []): number {
  const { claps, cash } = movieSum(seed, cuts); if (cash < 0) return -1; if (cuts.length >= MOVIE_CUTS) return claps;
  return Math.max(...[0, 1, 2].map((h) => movieBest(seed, [...cuts, h])));
}
/** Beifall für drei Sterne: einer weniger als höchstens möglich */
export const movieGoal = (seed: number): number => movieBest(seed) - 1;
export const movieScore = (claps: number, goal: number): number => (claps >= goal ? 3 : claps >= goal * 0.7 ? 2 : 1);
/** Die häufigste Art gibt dem Film seinen Titel, 3: bunt gemischt */
export function movieKind(cuts: readonly number[]): number { const n = [0, 1, 2].map((h) => cuts.filter((c) => c === h).length), top = Math.max(...n); return n.filter((v) => v === top).length > 1 ? 3 : n.indexOf(top); }
export const movieOpen = (s: GameState): boolean => !!s.movie && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMovie(s: GameState, seed = s.day * 89 + (s.relSeed ?? 0)): void {
  began(s, 'movie'); s.movie = { until: s.day + MOVIE_DAYS, seed, cuts: [] }; s.movieNext = s.day + MOVIE_GAP + jitter(s, 483, MOVIE_SPREAD); s.events.push({ type: 'movie', how: 'start' });
}
/** Art der nächsten Szene 0 bis 2; -1: kein Film */
export function movieGo(s: GameState, pick: number): boolean {
  if (!movieOpen(s)) return false;
  const x = s.movie!; if (pick === -1) { delete s.movie; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick > 2) return false;
  const next = [...x.cuts, pick], { claps, cash } = movieSum(x.seed, next); if (cash < 0) return false;
  x.cuts = next; if (next.length < MOVIE_CUTS) return true;
  const n = movieScore(claps, movieGoal(x.seed)); x.done = n; delete s.movie; addStab(s, s.player, MOVIE_STAB[n]); s.events.push({ type: 'movie', how: 'done', n }); return true;
}
export function movieStep(s: GameState): void {
  const p = s.player;
  if (s.movie) { if (!movieOpen(s) || s.day > s.movie.until) delete s.movie; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.movieNext ?? MOVIE_FIRST) || s.day % 5 !== 3 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'movie')) return;
  openMovie(s);
}
