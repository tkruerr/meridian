// Schafe auf der Landebahn (nur Spieler, im Frieden): Der Hund bellt von einer Seite, und alle Schafe rennen weg, bis sie etwas aufhält. Wer durch den
// Anhänger läuft, ist drin. Zwei Wiesen, je mit begrenzten Bellern. Jede Wiese ist lösbar, die kürzeste Lösung wird vorher gesucht. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SHEEP_W = 6, SHEEP_H = 4, SHEEP_ROUNDS = 2, SHEEP_SPARE = 4, SHEEP_FINE = 2;
/** Je Wiese: Schafe, Hindernisse, kürzeste Lösung von bis */
export const SHEEP_FIELDS = [[2, 4, 3, 3], [3, 5, 4, 6]] as const;
export const SHEEP_FIRST = 45, SHEEP_GAP = 440, SHEEP_SPREAD = 160, SHEEP_DAYS = 12, SHEEP_STAB = [1, 1, 2, 4] as const;
/** Laufrichtung der Schafe: links, rechts, hoch, runter */
export const SHEEP_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;
export interface SheepField { sheep: number[]; rocks: number[]; gate: number; par: number }
/** Alle laufen in eine Richtung. at: Feld je Schaf, -1 heißt im Anhänger */
export function sheepRun(f: Pick<SheepField, 'rocks' | 'gate'>, at: readonly number[], dir: number): number[] {
  const [dx, dy] = SHEEP_DIRS[dir], out = [...at], rank = (c: number): number => (c % SHEEP_W) * dx + Math.floor(c / SHEEP_W) * dy;
  for (const i of at.map((_, k) => k).filter((k) => at[k] >= 0).sort((a, b) => rank(at[b]) - rank(at[a]))) {
    for (;;) {
      const x = (out[i] % SHEEP_W) + dx, y = Math.floor(out[i] / SHEEP_W) + dy, to = y * SHEEP_W + x;
      if (x < 0 || y < 0 || x >= SHEEP_W || y >= SHEEP_H || f.rocks.includes(to) || out.includes(to)) break;
      if (to === f.gate) { out[i] = -1; break; }
      out[i] = to;
    }
  }
  return out;
}
const key = (at: readonly number[]): string => [...at].sort((a, b) => a - b).join();
export const sheepIn = (at: readonly number[]): boolean => at.every((c) => c < 0);
/** Kürzeste Folge von Bellern, bis alle drin sind; null, wenn es nicht geht */
export function sheepSolve(f: Pick<SheepField, 'rocks' | 'gate'>, from: readonly number[]): number[] | null {
  const seen = new Set([key(from)]); let edge: { at: number[]; way: number[] }[] = [{ at: [...from], way: [] }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { at, way } of edge) { if (sheepIn(at)) return way; for (let d = 0; d < 4; d++) { const to = sheepRun(f, at, d), k = key(to); if (!seen.has(k)) { seen.add(k); next.push({ at: to, way: [...way, d] }); } } }
    edge = next;
  }
  return null;
}
const made = new Map<string, SheepField>();
export function sheepField(seed: number, round: number): SheepField {
  const id = `${seed}.${round}`, old = made.get(id); if (old) return old;
  const [n, rocks, lo, hi] = SHEEP_FIELDS[round]; let z = 0;
  const rnd = (m: number): number => { let h = Math.imul(seed + 31 * round + 5, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  for (let k = 0; ; k++) {
    const cells = Array.from({ length: SHEEP_W * SHEEP_H }, (_, i) => i); for (let i = cells.length - 1; i > 0; i--) { const j = rnd(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const f = { gate: cells[0], sheep: cells.slice(1, 1 + n), rocks: cells.slice(1 + n, 1 + n + rocks) }, way = sheepSolve(f, f.sheep);
    if (way && ((way.length >= lo && way.length <= hi) || (k > 400 && way.length > 1))) { const out = { ...f, par: way.length }; if (made.size > 20) made.clear(); made.set(id, out); return out; }
  }
}
export const sheepAt = (f: SheepField, barks: readonly number[]): number[] => barks.reduce((at, d) => sheepRun(f, at, d), [...f.sheep]);
/** So oft darf der Hund auf dieser Wiese noch bellen */
export const sheepLeft = (f: SheepField, barks: readonly number[]): number => f.par + SHEEP_SPARE - barks.length;
export const sheepScore = (home: number, extra: number): number => (home < SHEEP_ROUNDS ? 1 : extra <= SHEEP_FINE ? 3 : 2);
export const sheepOpen = (s: GameState): boolean => !!s.sheep && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openSheep(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'sheep'); const kit = (s.sheepKit = s.sheepKit === 0 ? 1 : 0); // Schafe und Pinguine wechseln sich ab
  s.sheep = { ...(kit ? { kit } : {}), until: s.day + SHEEP_DAYS, seed, round: 0, barks: [], home: 0, extra: 0 }; s.sheepNext = s.day + SHEEP_GAP + jitter(s, 469, SHEEP_SPREAD); s.events.push({ type: 'sheep', how: 'start', kit });
}
/** Richtung 0 bis 3, in die alle laufen, -1: den Schäfer machen lassen */
export function sheepGo(s: GameState, dir: number): boolean {
  if (!sheepOpen(s)) return false;
  const x = s.sheep!; if (dir === -1) { delete s.sheep; return true; }
  if (!Number.isInteger(dir) || dir < 0 || dir > 3) return false;
  const f = sheepField(x.seed, x.round), was = sheepAt(f, x.barks), at = sheepRun(f, was, dir); if (key(at) === key(was)) return false;
  x.barks.push(dir); const all = sheepIn(at); if (!all && sheepLeft(f, x.barks) > 0) return true;
  if (all) { x.home++; x.extra += x.barks.length - f.par; } x.round++; x.barks = []; if (x.round < SHEEP_ROUNDS) return true;
  const n = sheepScore(x.home, x.extra); delete s.sheep; addStab(s, s.player, SHEEP_STAB[n]); s.events.push({ type: 'sheep', how: 'done', n, kit: x.kit }); return true;
}
export function sheepStep(s: GameState): void {
  const p = s.player;
  if (s.sheep) { if (!sheepOpen(s) || s.day > s.sheep.until) delete s.sheep; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.sheepNext ?? SHEEP_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'sheep')) return;
  openSheep(s);
}
