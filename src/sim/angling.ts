// Wettangeln (nur Spieler, im Frieden): Der Schwimmer zuckt, wenn ein Fisch nur knabbert, und taucht ganz unter, wenn einer anbeißt. Wer dann schnell zieht, hat ihn. Beim
// fünften Wurf kommt der große Hecht und zählt doppelt. Der Befehl nennt nur die Zeit seit dem Auswerfen. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const ANGLING_N = 5, ANGLING_NEAR = [520, 850, 1300] as const, ANGLING_REST = 2600, ANGLING_NIB = 420, ANGLING_TOP = 13, ANGLING_GOOD = 6, ANGLING_FIRST = 65, ANGLING_GAP = 520, ANGLING_SPREAD = 160, ANGLING_DAYS = 12, ANGLING_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2f1, 0x9e3779b1) ^ Math.imul(b + 0x6a7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Zeiten in Millisekunden seit dem Auswerfen: wann es nur knabbert und wann der Fisch anbeißt; danach beginnt alles nach lap von vorn */
export function anglingPlan(seed: number, r: number): { nibs: number[]; bite: number; lap: number } {
  const k = seed * 23 + r * 137, n = r ? 1 + (mix(k, 1) % 3) : 1, nibs: number[] = []; let t = 1500;
  for (let i = 0; i < n; i++) { nibs.push(t); t += 1000 + (mix(k, 2 + i) % 900); }
  return { nibs, bite: t, lap: t + ANGLING_REST };
}
/** 3 sofort gezogen, 0 zu früh oder zu spät; im zweiten Anlauf ist der Fisch misstrauisch und bringt höchstens 2 */
export function anglingHit(seed: number, r: number, ms: number): number {
  const p = anglingPlan(seed, r), late = (ms % p.lap) - p.bite; if (late < 0) return 0;
  const i = ANGLING_NEAR.findIndex((n) => late <= n); return i < 0 ? 0 : Math.min(ms < p.lap ? 3 : 2, 3 - i);
}
/** Der letzte Fang zählt doppelt */
export const anglingSum = (got: readonly number[]): number => got.reduce((a, h, i) => a + h * (i === ANGLING_N - 1 ? 2 : 1), 0);
export const anglingScore = (sum: number): number => (sum >= ANGLING_TOP ? 3 : sum >= ANGLING_GOOD ? 2 : 1);
export const anglingOpen = (s: GameState): boolean => !!s.angling && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openAngling(s: GameState, seed = (s.day * 113 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'angling'); const kit = (s.anglingKit = s.anglingKit === 0 ? 1 : 0); // Waldsee und Polarstation wechseln sich ab
  s.angling = { ...(kit ? { kit } : {}), until: s.day + ANGLING_DAYS, seed, got: [] }; s.anglingNext = s.day + ANGLING_GAP + jitter(s, 501, ANGLING_SPREAD); s.events.push({ type: 'angling', how: 'start', kit });
}
/** ms: Zeit seit dem Auswerfen, null vor dem ersten Wurf abgesagt */
export function anglingGo(s: GameState, ms: number | null): boolean {
  if (!anglingOpen(s)) return false; const x = s.angling!; if (ms === null) { if (x.got.length) return false; delete s.angling; return true; }
  if (!Number.isInteger(ms) || ms < 0 || ms > 3.6e6) return false; x.got.push(anglingHit(x.seed, x.got.length, ms)); if (x.got.length < ANGLING_N) return true;
  const n = anglingScore(anglingSum(x.got)); x.done = n; delete s.angling; addStab(s, s.player, ANGLING_STAB[n]); s.events.push({ type: 'angling', how: 'done', n, kit: x.kit }); return true;
}
export function anglingStep(s: GameState): void {
  const p = s.player;
  if (s.angling) { if (!anglingOpen(s) || s.day > s.angling.until) delete s.angling; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.anglingNext ?? ANGLING_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'angling')) return;
  openAngling(s);
}
