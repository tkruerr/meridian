// Konfetti-Alarm (nur Spieler): Nach dem großen Fest liegt die Stadt voller Konfetti. Die Kehrmaschine fährt immer geradeaus bis zum nächsten Haus
// oder bis zu einer Straße, die schon glänzt. Wer die Reihenfolge klug wählt, putzt alles in einem Zug. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, SweepJob } from './types';

export const SWEEP_W = 7, SWEEP_H = 4, SWEEP_CELLS = SWEEP_W * SWEEP_H, SWEEP_ROUNDS = 3, SWEEP_TRIES = 3, SWEEP_FIRST = 135, SWEEP_GAP = 500, SWEEP_SPREAD = 160, SWEEP_DAYS = 12, SWEEP_STAB = [0, 1, 2, 3] as const, SWEEP_MOOD = 3;
const RUNS = [4, 6, 8] as const, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const; // oben, rechts, unten, links
export type SweepMap = Pick<SweepJob, 'house' | 'done'>;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x7b5, 0x9e3779b1) ^ Math.imul(b + 0x1cf, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const next = (k: number, d: number): number => { const x = (k % SWEEP_W) + DIRS[d][0], y = Math.floor(k / SWEEP_W) + DIRS[d][1]; return x < 0 || x >= SWEEP_W || y < 0 || y >= SWEEP_H ? -1 : y * SWEEP_W + x; };
/** Felder, die eine Fahrt in Richtung d putzt; leer, wenn es dort nicht weitergeht */
export function sweepRun(x: SweepMap, d: number): number[] {
  const out: number[] = [];
  for (let k = next(x.done.at(-1)!, d); k >= 0 && !x.house.includes(k) && !x.done.includes(k); k = next(k, d)) out.push(k);
  return out;
}
export const sweepLeft = (x: SweepMap): number => SWEEP_CELLS - x.house.length - x.done.length;
export const sweepStuck = (x: SweepMap): boolean => sweepLeft(x) > 0 && [0, 1, 2, 3].every((d) => !sweepRun(x, d).length);
/** Eine Folge von Richtungen, die alles putzt, sonst null */
export function sweepWay(x: SweepMap): number[] | null {
  if (!sweepLeft(x)) return [];
  for (let d = 0; d < 4; d++) { const run = sweepRun(x, d); if (!run.length) continue; const way = sweepWay({ house: x.house, done: [...x.done, ...run] }); if (way) return [d, ...way]; }
  return null;
}
/** Wie viele Wege gibt es, und wie viele davon enden in einer Sackgasse? */
export function sweepEnds(x: SweepMap): { good: number; bad: number } {
  if (!sweepLeft(x)) return { good: 1, bad: 0 };
  let good = 0, bad = 0, any = false;
  for (let d = 0; d < 4; d++) { const run = sweepRun(x, d); if (!run.length) continue; any = true; const e = sweepEnds({ house: x.house, done: [...x.done, ...run] }); good += e.good; bad += e.bad; }
  return any ? { good, bad } : { good: 0, bad: 1 };
}
/** Erst eine Fahrt durch die leere Stadt erfinden, dann alles, was sie nicht berührt, mit Häusern füllen: So geht es immer auf. */
export function sweepMap(seed: number, round: number): { house: number[]; start: number } {
  for (let i = 0; ; i++) {
    const roll = (n: number): number => mix(seed + round * 37 + i * 101, n), start = roll(0) % SWEEP_CELLS, done = [start], wall = new Set<number>(); let last = -1, runs = 0;
    for (let n = 1; runs < RUNS[round] && n < 60; n++) {
      const d = roll(n * 3) % 4; if (last >= 0 && d % 2 === last % 2) continue;
      const run = sweepRun({ house: [...wall], done }, d); if (!run.length) continue;
      const len = 1 + (roll(n * 3 + 1) % run.length), stop = run[len]; if (stop !== undefined) wall.add(stop); // dahinter ein Haus, damit die Fahrt hier endet
      done.push(...run.slice(0, len)); last = d; runs++;
    }
    if (runs < RUNS[round]) continue;
    const house = Array.from({ length: SWEEP_CELLS }, (_, k) => k).filter((k) => !done.includes(k)), e = sweepEnds({ house, done: [start] });
    if (done.length >= 9 + round * 3 && e.bad >= e.good * (1 + round) || i > 500) return { house, start };
  }
}
export const sweepStars = (resets: number): number => (resets <= 1 ? 3 : resets <= 3 ? 2 : 1);
export const sweepOpen = (s: GameState): boolean => !!s.sweep && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
const fresh = (seed: number, round: number): Pick<SweepJob, 'house' | 'done' | 'tries'> => { const m = sweepMap(seed, round); return { house: m.house, done: [m.start], tries: 0 }; };
export function openSweep(s: GameState, seed = s.day * 79 + (s.relSeed ?? 0)): void {
  began(s, 'sweep'); const kit = (s.sweepKit = s.sweepKit === 0 ? 1 : 0); // Konfetti und Schaum wechseln sich ab
  s.sweep = { ...(kit ? { kit } : {}), until: s.day + SWEEP_DAYS, seed, round: 0, resets: 0, ...fresh(seed, 0) }; s.sweepNext = s.day + SWEEP_GAP + jitter(s, 251, SWEEP_SPREAD); s.events.push({ type: 'sweep', how: 'start', kit });
}
/** dir: 0 oben, 1 rechts, 2 unten, 3 links; -1: die Stadtreinigung machen lassen */
export function sweepGo(s: GameState, dir: number): boolean {
  if (!sweepOpen(s)) return false;
  const x = s.sweep!; if (dir === -1) { delete s.sweep; return true; }
  if (![0, 1, 2, 3].includes(dir)) return false;
  const run = sweepRun(x, dir); if (!run.length) return false;
  x.done.push(...run); if (sweepStuck(x)) { x.resets++; if (++x.tries < SWEEP_TRIES) { x.done = [x.done[0]]; return true; } } else if (sweepLeft(x)) return true;
  if (++x.round < SWEEP_ROUNDS) { Object.assign(x, fresh(x.seed, x.round)); return true; }
  const n = sweepStars(x.resets); delete s.sweep; addStab(s, s.player, SWEEP_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + SWEEP_MOOD);
  s.events.push({ type: 'sweep', how: 'done', n, kit: x.kit });
  return true;
}
export function sweepStep(s: GameState): void {
  const p = s.player;
  if (s.sweep) { if (!sweepOpen(s) || s.day > s.sweep.until) delete s.sweep; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.sweepNext ?? SWEEP_FIRST) || s.day % 5 !== 0 || !adventure(s, 'sweep') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest) return;
  openSweep(s);
}
