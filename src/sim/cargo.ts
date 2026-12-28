// Frachtflug (nur Spieler, im Krieg): Zwei Flugzeuge mit Hilfsgütern sind schief beladen. Zwei Kisten tauschen den Platz, bis die Maschine waagrecht steht.
// Wie auf der Wippe zählt Gewicht mal Abstand zur Mitte. Jede Beladung ist mit genau zwei Tauschen lösbar. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const CARGO_ROUNDS = 2, CARGO_BEST = 2, CARGO_MORE = 8, CARGO_FIRST = 75, CARGO_GAP = 430, CARGO_SPREAD = 160, CARGO_DAYS = 12, CARGO_WAR = 14, CARGO_STAB = [1, 1, 2, 3] as const;
/** Abstand der Plätze zur Mitte, vom Heck (minus) zur Nase */
export const CARGO_ARM = [[-2, -1, 1, 2], [-3, -2, -1, 1, 2, 3]] as const;
/** Schieflage: 0 im Gleichgewicht, über 0 ist die Nase zu schwer, darunter das Heck */
export const cargoTilt = (l: readonly number[]): number => { const arm = CARGO_ARM[l.length === 4 ? 0 : 1]; return l.reduce((a, w, i) => a + w * arm[i], 0); };
export const cargoSwap = (l: readonly number[], a: number, b: number): number[] => { const o = [...l]; [o[a], o[b]] = [o[b], o[a]]; return o; };
const swaps = (l: readonly number[]): number[][] => { const out: number[][] = []; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) out.push(cargoSwap(l, a, b)); return out; };
/** Wenigste Tausche bis zum Gleichgewicht, 3 steht für mehr als zwei */
export function cargoBest(l: readonly number[]): number { if (!cargoTilt(l)) return 0; const one = swaps(l); return one.some((q) => !cargoTilt(q)) ? 1 : one.some((q) => swaps(q).some((z) => !cargoTilt(z))) ? 2 : 3; }
/** Gewichte vom Heck zur Nase am Anfang einer Runde */
export function cargoLoad(seed: number, round: number): number[] {
  let q = 0; const n = CARGO_ARM[round].length, roll = (m: number): number => { let h = Math.imul(seed + round * 131 + 7, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  for (let i = 0; i < 500; i++) { const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9], l: number[] = []; while (l.length < n) l.push(...pool.splice(roll(pool.length), 1)); if (cargoBest(l) === CARGO_BEST) return l; }
  return round ? [9, 8, 1, 2, 3, 4] : [3, 6, 1, 2];
}
export const cargoOpen = (s: GameState): boolean => !!s.cargo && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCargo(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'cargo'); const kit = (s.cargoKit = s.cargoKit === 0 ? 1 : 0); // Flugzeug und Zooschiff wechseln sich ab
  s.cargo = { ...(kit ? { kit } : {}), until: s.day + CARGO_DAYS, foe, seed, round: 0, l: cargoLoad(seed, 0), n: 0 }; s.cargoNext = s.day + CARGO_GAP + jitter(s, 389, CARGO_SPREAD); s.events.push({ type: 'cargo', how: 'start', foe, kit });
}
export const cargoScore = (done: boolean, n: number): number => { const more = n - CARGO_BEST * CARGO_ROUNDS; return !done ? 0 : more < 2 ? 3 : more < 5 ? 2 : 1; };
/** Plätze a und b tauschen, a = -1: der Ladetrupp macht es allein */
export function cargoGo(s: GameState, a: number, b = -1): boolean {
  if (!cargoOpen(s)) return false;
  const x = s.cargo!; if (a === -1) { delete s.cargo; return true; }
  const ok = (i: number): boolean => Number.isInteger(i) && i >= 0 && i < x.l.length; if (!ok(a) || !ok(b) || a === b) return false;
  x.l = cargoSwap(x.l, a, b); x.n++; if (!cargoTilt(x.l) && ++x.round < CARGO_ROUNDS) x.l = cargoLoad(x.seed, x.round);
  const done = x.round >= CARGO_ROUNDS; if (!done && x.n < CARGO_BEST * CARGO_ROUNDS + CARGO_MORE) return true;
  const e = cargoScore(done, x.n); delete s.cargo; addStab(s, s.player, CARGO_STAB[e]); s.events.push({ type: 'cargo', how: 'done', kit: x.kit, foe: x.foe, n: Math.max(1, e) }); return true;
}
export function cargoStep(s: GameState): void {
  const p = s.player;
  if (s.cargo) { if (!cargoOpen(s) || s.day > s.cargo.until || !enemiesOf(s, p).length) delete s.cargo; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.cargoNext ?? CARGO_FIRST) || s.day % 5 !== 2 || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.veil || s.still || s.span || s.coup?.night) return;
  const w = s.wars.find((q) => (q.a === p || q.b === p) && s.day - q.start >= CARGO_WAR); if (!w || !adventure(s, 'cargo')) return;
  openCargo(s, w.a === p ? w.b : w.a);
}
