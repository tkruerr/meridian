// Jahrmarkt (nur Spieler, im Frieden): drei von sechs Buden, an denen es auf den richtigen Augenblick ankommt.
// Der Befehl nennt nur, wie weit man daneben lag (-100 bis 100). Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const FAIR_ROUNDS = 3, FAIR_FIRST = 45, FAIR_GAP = 400, FAIR_SPREAD = 160, FAIR_DAYS = 12, FAIR_NEAR = [12, 30, 55] as const, FAIR_TOP = 7, FAIR_GOOD = 4, FAIR_STAB = [1, 1, 2, 3] as const;
/** Punkte je Bude: 3 genau getroffen, 0 weit daneben */
export const fairPoints = (off: number): number => { const i = FAIR_NEAR.findIndex((n) => Math.abs(off) <= n); return i < 0 ? 0 : 3 - i; };
/** Hau den Lukas, Entenangeln, Dosenwerfen, Torte für Otto, Zuckerwatte, Froschhüpfen */
export const FAIR_BOOTHS = 6;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2f1, 0x9e3779b1) ^ Math.imul(b + 0x51d, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Die drei Buden dieses Jahrmarkts, ohne seed (alter Spielstand) die ersten drei */
export const fairBooths = (seed?: number): number[] => { const all = Array.from({ length: FAIR_BOOTHS }, (_, i) => i); return (seed === undefined ? all : all.sort((a, b) => mix(seed, a) - mix(seed, b))).slice(0, FAIR_ROUNDS); };
export const fairSum = (got: readonly number[]): number => got.reduce((a, b) => a + b, 0);
export const fairScore = (sum: number): number => (sum >= FAIR_TOP ? 3 : sum >= FAIR_GOOD ? 2 : 1);
export const fairOpen = (s: GameState): boolean => !!s.fair && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openFair(s: GameState, seed = s.day * 73 + (s.relSeed ?? 0)): void {
  began(s, 'fair'); s.fair = { until: s.day + FAIR_DAYS, got: [], seed }; s.fairNext = s.day + FAIR_GAP + jitter(s, 401, FAIR_SPREAD); s.events.push({ type: 'fair', how: 'start' });
}
/** off: Abstand vom besten Augenblick, null: heute kein Jahrmarkt */
export function fairGo(s: GameState, off: number | null): boolean {
  if (!fairOpen(s)) return false;
  const x = s.fair!; if (off === null) { delete s.fair; return true; }
  if (!Number.isInteger(off) || Math.abs(off) > 100) return false;
  x.got.push(fairPoints(off)); if (x.got.length < FAIR_ROUNDS) return true;
  const n = fairScore(fairSum(x.got)); delete s.fair; addStab(s, s.player, FAIR_STAB[n]); s.events.push({ type: 'fair', how: 'done', n }); return true;
}
export function fairStep(s: GameState): void {
  const p = s.player;
  if (s.fair) { if (!fairOpen(s) || s.day > s.fair.until) delete s.fair; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.fairNext ?? FAIR_FIRST) || s.day % 5 !== 1 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'fair')) return;
  openFair(s);
}
