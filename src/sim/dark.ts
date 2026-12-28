// Licht aus! (nur Spieler, im Krieg): Fliegeralarm, das Dorf muss dunkel sein. Wer an ein Haus klopft, schaltet dort und bei den direkten Nachbarn das Licht um.
// Jedes Dorf hat genau eine Lösung ohne Umweg, und bis das Flugzeug kommt, bleiben ein paar Klopfer mehr. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Je Dorf: Spalten, Reihen, Klopfer der Lösung, Klopfer übrig */
export const DARK_TOWNS = [{ w: 3, h: 3, best: 3, spare: 3 }, { w: 4, h: 3, best: 4, spare: 3 }] as const, DARK_ROUNDS = 2, DARK_FAILS = 3;
export const DARK_WAR = 12, DARK_GAP = 440, DARK_SPREAD = 160, DARK_DAYS = 12, DARK_STAB = [1, 1, 2, 4] as const;
export interface DarkTown { w: number; h: number; knocks: number; lit: boolean[]; way: number[] }
/** Das Haus und seine direkten Nachbarn */
export const darkNear = (g: { w: number; h: number }, i: number): number[] => { const x = i % g.w, y = Math.floor(i / g.w); return [i, ...(x ? [i - 1] : []), ...(x < g.w - 1 ? [i + 1] : []), ...(y ? [i - g.w] : []), ...(y < g.h - 1 ? [i + g.w] : [])]; };
export function darkLit(g: { w: number; h: number; lit: readonly boolean[] }, taps: readonly number[]): boolean[] {
  const l = [...g.lit]; for (const i of taps) for (const q of darkNear(g, i)) l[q] = !l[q]; return l;
}
/** Klopfer, die von hier aus noch fehlen: Doppeltes hebt sich auf */
export const darkLeft = (g: DarkTown, taps: readonly number[]): number[] => g.lit.map((_, i) => i).filter((i) => (g.way.includes(i) ? 1 : 0) !== taps.filter((q) => q === i).length % 2);
const made = new Map<string, DarkTown>();
export function darkTown(seed: number, round: number): DarkTown {
  const id = `${seed}.${round}`, old = made.get(id); if (old) return old;
  const { w, h, best, spare } = DARK_TOWNS[round]; let z = 0;
  const rnd = (m: number): number => { let q = Math.imul(seed + 43 * round + 7, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); q = Math.imul(q ^ (q >>> 15), 0xc2b2ae35); return ((q ^ (q >>> 13)) >>> 0) % m; };
  for (let k = 0; ; k++) {
    const way: number[] = []; while (way.length < best) { const i = rnd(w * h); if (!way.includes(i)) way.push(i); }
    const lit = darkLit({ w, h, lit: Array<boolean>(w * h).fill(false) }, way), n = lit.filter(Boolean).length;
    if (k > 200 || (n >= 4 && n <= 8 && way.some((i) => !lit[i]))) { const g = { w, h, knocks: best + spare, lit, way }; if (made.size > 20) made.clear(); made.set(id, g); return g; } // mindestens einmal muss man an ein dunkles Haus
  }
}
export const darkDone = (g: DarkTown, taps: readonly number[]): boolean => !darkLit(g, taps).some(Boolean);
export const darkScore = (fails: number): number => (fails ? (fails < DARK_FAILS ? 2 : 1) : 3);
export const darkOpen = (s: GameState): boolean => !!s.dark && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openDark(s: GameState, seed = s.day * 83 + (s.relSeed ?? 0)): void {
  began(s, 'dark'); const kit = (s.darkKit = s.darkKit === 0 ? 1 : 0); // Dorf und Froschteich wechseln sich ab
  s.dark = { ...(kit ? { kit } : {}), until: s.day + DARK_DAYS, seed, round: 0, taps: [], fails: 0 }; s.darkNext = s.day + DARK_GAP + jitter(s, 477, DARK_SPREAD); s.events.push({ type: 'dark', how: 'start', kit });
}
/** An ein Haus klopfen, -1: anderen überlassen */
export function darkGo(s: GameState, house: number): boolean {
  if (!darkOpen(s)) return false;
  const x = s.dark!; if (house === -1) { delete s.dark; return true; }
  const g = darkTown(x.seed, x.round); if (!Number.isInteger(house) || house < 0 || house >= g.lit.length) return false;
  x.taps.push(house); if (darkDone(g, x.taps)) { x.taps = []; x.round++; } else if (x.taps.length >= g.knocks) { x.taps = []; x.fails++; }
  if (x.fails < DARK_FAILS && x.round < DARK_ROUNDS) return true;
  const n = darkScore(x.fails); delete s.dark; addStab(s, s.player, DARK_STAB[n]); s.events.push({ type: 'dark', how: 'done', n, kit: x.kit }); return true;
}
export function darkStep(s: GameState): void {
  const p = s.player;
  if (s.dark) { if (!darkOpen(s) || s.day > s.dark.until) delete s.dark; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.darkNext ?? 0) || s.day % 5 !== 1 || !enemiesOf(s, p).length || !s.wars.some((w) => (w.a === p || w.b === p) && s.day - w.start >= DARK_WAR) || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need || s.coup?.night || !adventure(s, 'dark')) return;
  openDark(s);
}
