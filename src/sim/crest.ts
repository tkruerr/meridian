// Bündnisflagge (nur Spieler): Zum ersten Bündnis mit einem Land entwirft der Spieler die gemeinsame Flagge: Muster, Zeichen, Wahlspruch. Das andere Land
// verrät zu jedem Schritt einen Wunsch. Die Flagge bleibt und hängt danach in der Länderansicht. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { asking } from './pace';
import { addStab } from './realm';
import type { CrestJob, GameState } from './types';

export const CREST_PARTS = [6, 6, 3] as const, CREST_DAYS = 20, CREST_GAP = 90, CREST_REL = [2, 5, 8, 12] as const, CREST_STAB = [0, 1, 1, 2] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3b7, 0x9e3779b1) ^ Math.imul(b + 0x1d5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Was das andere Land in Schritt i am liebsten hätte. */
export const crestWish = (seed: number, i: number): number => mix(seed, i) % CREST_PARTS[i];
export const crestHits = (x: Pick<CrestJob, 'seed' | 'pick'>): number => x.pick.filter((v, i) => v === crestWish(x.seed, i)).length;
export const crestOpen = (s: GameState): boolean => !!s.crest && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.crest.foe]?.alive;
export function openCrest(s: GameState, foe: number, seed = s.day * 53 + foe * 7 + (s.relSeed ?? 0)): void {
  asking(s); s.crest = { foe, until: s.day + CREST_DAYS, seed, pick: [] }; s.crestNext = s.day + CREST_GAP;
  s.events.push({ type: 'crest', how: 'start', foe });
}
/** Nach einem neuen Bündnis zwischen a und b. */
export function crestCall(s: GameState, a: number, b: number): void {
  const foe = a === s.player ? b : b === s.player ? a : -1;
  if (foe < 0 || !s.cities || s.exile || s.crest || s.crests?.[foe] || s.day < (s.crestNext ?? 0)) return;
  openCrest(s, foe);
}
/** v: gewählte Möglichkeit im laufenden Schritt; -1: ohne Flagge */
export function crestPick(s: GameState, v: number): boolean {
  if (!crestOpen(s)) return false;
  const x = s.crest!;
  if (v === -1) { delete s.crest; return true; }
  if (!Number.isInteger(v) || v < 0 || v >= CREST_PARTS[x.pick.length]) return false;
  x.pick.push(v); if (x.pick.length < CREST_PARTS.length) return true;
  const n = crestHits(x); delete s.crest; (s.crests ??= {})[x.foe] = x.pick;
  addRelation(s, s.player, x.foe, CREST_REL[n]); addStab(s, s.player, CREST_STAB[n]); s.events.push({ type: 'crest', how: 'done', foe: x.foe, n });
  return true;
}
export function crestStep(s: GameState): void { if (s.crest && (!crestOpen(s) || s.day > s.crest.until)) delete s.crest; }
