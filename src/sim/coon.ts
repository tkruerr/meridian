// Wer war am Schreibtisch? (nur Spieler): Drei Nächte lang verschwindet oder wandert etwas auf dem Schreibtisch des Regierungschefs. Der Spieler prägt sich
// die Dinge ein und zeigt am Morgen, wo sich etwas geändert hat. Am Ende führt die Spur zu einem Waschbären, einer Elster oder einem Äffchen. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { CoonJob, GameState } from './types';

export const COON_THINGS = 13, COON_SPOTS = 10, COON_N = 3, COON_KINDS = 3, COON_FIRST = 45, COON_GAP = 500, COON_SPREAD = 160, COON_DAYS = 20, COON_STAB = [0, 1, 2, 3] as const, COON_PAY = [0, 0, 3, 8] as const;
const COUNT = [6, 7, 9] as const; // so viele Dinge stehen in Nacht 1, 2 und 3 auf den zehn Plätzen
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x71f, 0x9e3779b1) ^ Math.imul(b + 0x3c5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffled = (n: number, seed: number): number[] => { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = mix(seed, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Nacht i: Abend und Morgen (Ding je Platz, -1 leer) und die richtigen Plätze. 0: etwas fehlt, 1: etwas ist ausgetauscht, 2: zwei haben getauscht. */
export function coonDesk(seed: number, i: number): { was: number[]; now: number[]; ok: number[] } {
  const k = seed * 7 + i * 101, things = shuffled(COON_THINGS, k), spots = shuffled(COON_SPOTS, k + 50), was = Array<number>(COON_SPOTS).fill(-1);
  for (let j = 0; j < COUNT[i]; j++) was[spots[j]] = things[j];
  const now = [...was], a = spots[0], b = spots[1];
  if (i === 0) now[a] = -1; else if (i === 1) now[a] = things[COUNT[i]]; else [now[a], now[b]] = [now[b], now[a]];
  return { was, now, ok: i === 2 ? [a, b] : [a] };
}
export const coonHits = (x: Pick<CoonJob, 'seed' | 'picks'>): number => x.picks.filter((v, i) => coonDesk(x.seed, i).ok.includes(v)).length;
export const coonOpen = (s: GameState): boolean => !!s.coon && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const coonPay = (s: GameState, n: number): number => Math.max(0, s.stats[s.player].income) * COON_PAY[n];
export function openCoon(s: GameState, seed = s.day * 37 + (s.relSeed ?? 0)): void {
  began(s, 'coon'); s.coonWho = ((s.coonWho ?? -1) + 1) % COON_KINDS; s.coon = { ...(s.coonWho ? { who: s.coonWho } : {}), until: s.day + COON_DAYS, seed, picks: [] }; s.coonNext = s.day + COON_GAP + jitter(s, 211, COON_SPREAD); s.events.push({ type: 'coon', how: 'start' });
}
/** at: Platz, an dem sich etwas geändert hat; -1: nicht so wichtig */
export function coonPick(s: GameState, at: number): boolean {
  if (!coonOpen(s)) return false;
  const x = s.coon!;
  if (at === -1) { delete s.coon; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= COON_SPOTS) return false;
  x.picks.push(at); if (x.picks.length < COON_N) return true;
  const n = coonHits(x); delete s.coon; addStab(s, s.player, COON_STAB[n]); s.countries[s.player].treasury += coonPay(s, n); s.events.push({ type: 'coon', how: 'done', n, who: x.who });
  return true;
}
export function coonStep(s: GameState): void {
  const p = s.player;
  if (s.coon) { if (!coonOpen(s) || s.day > s.coon.until) delete s.coon; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.coonNext ?? COON_FIRST) || s.day % 5 !== 0 || !adventure(s, 'coon') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred) return;
  openCoon(s);
}
