// Der Zaunkönig (nur Spieler, im Frieden): Eine gemeinsame Weide wird aufgeteilt. Reihum setzt jeder ein Stück Zaun zwischen zwei Pfosten. Wer ein Feld schließt, dem gehört es,
// und der ist gleich noch einmal dran. Beim zweiten Mal geht es um Liegeplätze am Strand. Der Film meldet nur, wie viele Felder dem Spieler gehören. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const FENCE_W = 5, FENCE_H = 3, FENCE_ALL = FENCE_W * FENCE_H, FENCE_FIRST = 135, FENCE_GAP = 560, FENCE_SPREAD = 170, FENCE_DAYS = 14, FENCE_STAB = [0, 1, 2, 4] as const;
const FLAT = FENCE_W * (FENCE_H + 1), EDGES = FLAT + (FENCE_W + 1) * FENCE_H, SET = 7;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4c7, 0x9e3779b1) ^ Math.imul(b + 0x2b9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Lage eines Zaunstücks: linker oder oberer Pfosten, down: senkrecht */
export const fenceAt = (e: number): { x: number; y: number; down: boolean } => (e < FLAT ? { x: e % FENCE_W, y: Math.floor(e / FENCE_W), down: false } : { x: (e - FLAT) % (FENCE_W + 1), y: Math.floor((e - FLAT) / (FENCE_W + 1)), down: true });
/** Die vier Zaunstücke um ein Feld */
export const fenceSides = (b: number): number[] => { const x = b % FENCE_W, y = Math.floor(b / FENCE_W), v = FLAT + y * (FENCE_W + 1) + x; return [b, b + FENCE_W, v, v + 1]; };
const NEAR: readonly (readonly number[])[] = Array.from({ length: EDGES }, (_, e) => Array.from({ length: FENCE_ALL }, (_, b) => b).filter((b) => fenceSides(b).includes(e)));
const sides = (set: ReadonlySet<number>, b: number): number => fenceSides(b).filter((e) => set.has(e)).length;
export const fenceOpen = (set: ReadonlySet<number>): number[] => Array.from({ length: EDGES }, (_, e) => e).filter((e) => !set.has(e));
/** Felder, die dieses Stück schließen würde */
export const fenceWins = (set: ReadonlySet<number>, e: number): number[] => NEAR[e].filter((b) => sides(set, b) === 3);
/** Verschenkt dieses Stück ein Feld an den anderen? */
export const fenceRisk = (set: ReadonlySet<number>, e: number): boolean => NEAR[e].some((b) => sides(set, b) === 2);
/** Ein paar Stücke stehen schon, aber um jedes Feld höchstens eines */
export function fenceStart(seed: number): number[] {
  const set = new Set<number>(); for (let i = 0; i < 90 && set.size < SET; i++) { const e = mix(seed, i) % EDGES; if (!set.has(e) && NEAR[e].every((b) => !sides(set, b))) set.add(e); } return [...set];
}
/** Wie viele Felder der andere nach diesem Stück am Stück einsammeln kann */
function gives(set: ReadonlySet<number>, e: number): number { const q = new Set(set).add(e); let n = 0; for (let go = true; go; ) { go = false; for (const x of fenceOpen(q)) { const w = fenceWins(q, x).length; if (w) { q.add(x); n += w; go = true; } } } return n; }
/** Der Zug des Nachbarn: Er schließt, was geht, sonst passt er auf, und ab und zu träumt er */
export function fenceMove(set: ReadonlySet<number>, seed: number): number {
  const free = fenceOpen(set), v = mix(seed, 1000 + free.length), won = free.filter((e) => fenceWins(set, e).length); if (won.length) return won[v % won.length];
  const safe = free.filter((e) => !fenceRisk(set, e)), slip = free.filter((e) => fenceRisk(set, e) && gives(set, e) < 3);
  if (safe.length) return v % 100 < FENCE_NAP && slip.length ? slip[(v >>> 8) % slip.length] : safe[(v >>> 8) % safe.length];
  return free.reduce((a, e) => (gives(set, e) < gives(set, a) ? e : a), free[(v >>> 8) % free.length]);
}
const FENCE_NAP = 26;
export const fenceScore = (n: number): number => (n >= 10 ? 3 : n > FENCE_ALL / 2 ? 2 : 1);
export const fenceOn = (s: GameState): boolean => !!s.paddock && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openPaddock(s: GameState, seed = (s.day * 239 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'paddock'); const kit = (s.paddockKit = s.paddockKit === 0 ? 1 : 0); // Weide und Strand wechseln sich ab
  s.paddock = { ...(kit ? { kit } : {}), until: s.day + FENCE_DAYS, seed }; s.paddockNext = s.day + FENCE_GAP + jitter(s, 587, FENCE_SPREAD); s.events.push({ type: 'paddock', how: 'start', kit });
}
/** mine: eigene Felder, null abgesagt */
export function paddockGo(s: GameState, mine: number | null): boolean {
  if (!fenceOn(s)) return false; const x = s.paddock!; if (mine === null) { delete s.paddock; return true; } if (!Number.isInteger(mine) || mine < 0 || mine > FENCE_ALL) return false;
  const n = (x.done = fenceScore(mine)); delete s.paddock; addStab(s, s.player, FENCE_STAB[n]); s.events.push({ type: 'paddock', how: 'done', n, kit: x.kit }); return true;
}
export function paddockStep(s: GameState): void {
  const p = s.player;
  if (s.paddock) { if (!fenceOn(s) || s.day > s.paddock.until) delete s.paddock; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.paddockNext ?? FENCE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'paddock')) return;
  openPaddock(s);
}
