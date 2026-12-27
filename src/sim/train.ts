// Jungfernfahrt (nur Spieler): Reicht die Handelsroute bis zum Ziel, wartet am Rangierbahnhof der erste Zug. Fünf Wagen stehen durcheinander auf zwei
// Nebengleisen; bewegen lässt sich immer nur der äußerste. Je weniger Züge, desto größer das Fest. Die Route selbst steht in jedem Fall. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { asking } from './pace';
import { addStab } from './realm';
import type { GameState, TrainJob } from './types';

export const TRAIN_N = 5, TRAIN_DAYS = 14, TRAIN_STAB = [0, 1, 2, 3] as const, TRAIN_LIKE = 2, TRAIN_SPARE = [1, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3c5, 0x9e3779b1) ^ Math.imul(b + 0x2e9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
type Yard = readonly (readonly number[])[];
const key = (y: Yard): string => y.map((l) => l.join('')).join('|');
export const yardDone = (y: Yard): boolean => y[0].length === TRAIN_N && y[0].every((v, i) => v === i);
/** Zug mit dem äußersten Wagen von `from` nach `to`; null, wenn dort keiner steht. */
export function yardMove(y: Yard, from: number, to: number): number[][] | null {
  if (from === to || !y[from]?.length || !y[to]) return null;
  return y.map((l, i) => (i === from ? l.slice(0, -1) : i === to ? [...l, y[from].at(-1)!] : [...l]));
}
let far: Map<string, number> | null = null;
/** So viele Züge sind mindestens nötig: einmal vom fertigen Zug aus alle Stellungen ablaufen, jeder Zug lässt sich umkehren. */
export function yardPar(y: Yard): number {
  if (!far) {
    let edge: number[][][] = [[Array.from({ length: TRAIN_N }, (_, i) => i), [], []]]; far = new Map([[key(edge[0]), 0]]);
    for (let n = 1; edge.length; n++) { const next: number[][][] = []; for (const q of edge) for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) { const m = yardMove(q, a, b); if (m && !far.has(key(m))) { far.set(key(m), n); next.push(m); } } edge = next; }
  }
  return far.get(key(y)) ?? 0;
}
/** Der nächste Zug auf dem kürzesten Weg: von welchem Gleis auf welches */
export function yardTip(y: Yard): [number, number] | null {
  const now = yardPar(y); for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) { const m = yardMove(y, a, b); if (m && yardPar(m) < now) return [a, b]; }
  return null;
}
/** Zwei volle Nebengleise, das Gleis hinter der Lok ist leer, und es braucht acht bis zehn Züge. */
export function yardMix(seed: number): number[][] {
  for (let salt = 0; ; salt++) {
    const l = Array.from({ length: TRAIN_N }, (_, i) => i); for (let i = TRAIN_N - 1; i > 0; i--) { const j = mix(seed + salt * 389, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    const cut = 2 + (mix(seed + salt, 9) % 2), y = [[], l.slice(0, cut), l.slice(cut)], n = yardPar(y); if (n >= 8 && n <= 10) return y;
  }
}
export const trainStars = (x: Pick<TrainJob, 'n' | 'par'>): number => (x.n <= x.par + TRAIN_SPARE[0] ? 3 : x.n <= x.par + TRAIN_SPARE[1] ? 2 : 1);
export const trainOpen = (s: GameState): boolean => !!s.train && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.train.c]?.alive;
export function openTrain(s: GameState, c: number, seed = s.day * 47 + (s.relSeed ?? 0)): void {
  const yard = yardMix(seed); asking(s); s.train = { until: s.day + TRAIN_DAYS, c, yard, n: 0, par: yardPar(yard) };
  s.events.push({ type: 'train', how: 'start', c });
}
/** from -1: das Bahnhofsteam machen lassen, mitten im Rangieren zählt das noch als ein Stern */
export function trainMove(s: GameState, from: number, to: number): boolean {
  if (!trainOpen(s)) return false;
  const x = s.train!;
  if (from === -1) { if (x.n) finish(s, x, 1); else delete s.train; return true; }
  const y = yardMove(x.yard, from, to); if (!y) return false;
  x.yard = y; x.n++; if (yardDone(y)) finish(s, x, trainStars(x));
  return true;
}
function finish(s: GameState, x: TrainJob, n: number): void {
  delete s.train; addStab(s, s.player, TRAIN_STAB[n]);
  for (const c of new Set([...(s.road?.path ?? []), x.c])) if (c !== s.player && s.countries[c]?.alive) addRelation(s, s.player, c, n * TRAIN_LIKE);
  s.events.push({ type: 'train', how: 'done', c: x.c, n });
}
export function trainStep(s: GameState): void { if (s.train && (!trainOpen(s) || s.day > s.train.until)) delete s.train; }
