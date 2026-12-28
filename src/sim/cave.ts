// Kristallhöhle (nur Spieler, im Frieden): drei Höhlen, in jeder zwölf Gänge in verborgener Reihenfolge. Sechs bergen Edelsteine, sechs sind Warnungen, je zwei Mal
// Fledermäuse, Wasser und Steine. Kommt dieselbe Warnung zum zweiten Mal, läuft man mit leeren Taschen hinaus. Umkehren sichert die Steine. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const CAVE_ROUNDS = 3, CAVE_FIRST = 45, CAVE_GAP = 440, CAVE_SPREAD = 160, CAVE_DAYS = 14, CAVE_GOOD = 12, CAVE_TOP = 20, CAVE_ALL = 21, CAVE_STAB = [1, 1, 2, 3] as const;
/** 1 bis 6: so viele Edelsteine, -1 Fledermäuse, -2 Wasser, -3 Steine */
const DECK = [1, 2, 3, 4, 5, 6, -1, -1, -2, -2, -3, -3] as const;
/** Reihenfolge der Gänge */
export function caveWay(seed: number, round: number): number[] {
  let q = 0; const l: number[] = [...DECK], roll = (n: number): number => { let h = Math.imul(seed + round * 131 + 7, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % n; };
  for (let i = l.length - 1; i; i--) { const j = roll(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l;
}
/** Stand nach `deep` Gängen: Steine in der Tasche, gesehene Warnungen, ob es schiefging, und wie viele der übrigen Gänge gefährlich sind */
export function caveState(way: readonly number[], deep: number): { pot: number; seen: number[]; bust: boolean; left: number; risk: number } {
  let pot = 0, bust = false; const seen: number[] = []; for (const c of way.slice(0, deep)) if (c > 0) pot += c; else if (seen.includes(c)) bust = true; else seen.push(c);
  return { pot, seen, bust, left: way.length - deep, risk: seen.length };
}
export const caveOpen = (s: GameState): boolean => !!s.cave && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCave(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'cave'); const kit = (s.caveKit = s.caveKit === 0 ? 1 : 0); // Höhle und Palastküche wechseln sich ab
  s.cave = { ...(kit ? { kit } : {}), until: s.day + CAVE_DAYS, seed, round: 0, deep: 1, got: [] }; s.caveNext = s.day + CAVE_GAP + jitter(s, 397, CAVE_SPREAD); s.events.push({ type: 'cave', how: 'start', kit });
}
export const caveSum = (got: readonly number[]): number => got.reduce((a, b) => a + b, 0);
export const caveScore = (sum: number): number => (sum >= CAVE_TOP ? 3 : sum >= CAVE_GOOD ? 2 : 1);
/** act 1: einen Gang tiefer, 0: umkehren, -1: gar nicht erst hinein */
export function caveGo(s: GameState, act: number): boolean {
  if (!caveOpen(s)) return false;
  const x = s.cave!; if (act === -1) { delete s.cave; return true; } if (act !== 0 && act !== 1) return false;
  if (act) x.deep++;
  const q = caveState(caveWay(x.seed, x.round), x.deep); if (act && !q.bust && q.pot < CAVE_ALL) return true;
  x.got.push(q.bust ? 0 : q.pot); x.round++; x.deep = 1; if (x.round < CAVE_ROUNDS) return true;
  const n = caveScore(caveSum(x.got)); delete s.cave; addStab(s, s.player, CAVE_STAB[n]); s.events.push({ type: 'cave', how: 'done', n, kit: x.kit }); return true;
}
export function caveStep(s: GameState): void {
  const p = s.player;
  if (s.cave) { if (!caveOpen(s) || s.day > s.cave.until) delete s.cave; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.caveNext ?? CAVE_FIRST) || s.day % 5 !== 3 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'cave')) return;
  openCave(s);
}
