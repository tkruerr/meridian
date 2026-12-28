// Zerschnittener Bauplan (nur Spieler): Ein Plan aus der laufenden Forschung ist im Reißwolf gelandet. Der Spieler tauscht neun Streifen, bis das Bild
// stimmt. Je weniger Tausche, desto größer der Sprung für die Forschung. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import type { GameState, ShredJob } from './types';

export const SHRED_N = 9, SHRED_PLANS = 5, SHRED_FIRST = 90, SHRED_GAP = 480, SHRED_SPREAD = 160, SHRED_DAYS = 20, SHRED_JUMP = [0, 0.1, 0.2, 0.3] as const, SHRED_SPARE = [1, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b1, 0x9e3779b1) ^ Math.imul(b + 0x4d7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** So viele Tausche sind mindestens nötig: Streifen minus Kreise der Vertauschung. */
export function shredPar(order: readonly number[]): number {
  const seen = new Set<number>(); let rings = 0;
  for (let i = 0; i < order.length; i++) { if (seen.has(i)) continue; rings++; for (let j = i; !seen.has(j); j = order[j]) seen.add(j); }
  return order.length - rings;
}
/** Gemischte Streifen: Keiner liegt richtig, kein Paar passt schon zusammen, und es braucht sechs oder sieben Tausche. */
export function shredMix(seed: number): number[] {
  for (let salt = 0; ; salt++) {
    const l = Array.from({ length: SHRED_N }, (_, i) => i); for (let i = SHRED_N - 1; i > 0; i--) { const j = mix(seed + salt * 389, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    const n = shredPar(l); if (n >= 6 && n <= 7 && l.every((v, i) => v !== i && l[i + 1] !== v + 1)) return l;
  }
}
export const shredPlan = (seed: number): number => mix(seed, 77) % SHRED_PLANS;
export const shredStars = (x: Pick<ShredJob, 'n' | 'par'>): number => (x.n <= x.par + SHRED_SPARE[0] ? 3 : x.n <= x.par + SHRED_SPARE[1] ? 2 : 1);
export const shredOpen = (s: GameState): boolean => !!s.shred && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openShred(s: GameState, seed = s.day * 43 + (s.relSeed ?? 0)): void {
  const order = shredMix(seed), kit = (s.shredKit = s.shredKit === 0 ? 1 : 0); began(s, 'shred'); // Labor und Schule wechseln sich ab
  s.shred = { ...(kit ? { kit } : {}), until: s.day + SHRED_DAYS, plan: shredPlan(seed), order, n: 0, par: shredPar(order) }; s.shredNext = s.day + SHRED_GAP + jitter(s, 191, SHRED_SPREAD);
  s.events.push({ type: 'shred', how: 'start', kit });
}
/** Tauscht die Streifen an den Plätzen a und b; a = -1: liegen lassen */
export function shredSwap(s: GameState, a: number, b: number): boolean {
  if (!shredOpen(s)) return false;
  const x = s.shred!, ok = (i: number) => Number.isInteger(i) && i >= 0 && i < SHRED_N;
  if (a === -1) { delete s.shred; return true; }
  if (!ok(a) || !ok(b) || a === b) return false;
  [x.order[a], x.order[b]] = [x.order[b], x.order[a]]; x.n++;
  if (x.order.some((v, i) => v !== i)) return true;
  const n = shredStars(x), r = s.countries[s.player].research; delete s.shred;
  if (r) r.left = Math.max(r.total * 0.02, r.left - r.total * SHRED_JUMP[n]);
  s.events.push({ type: 'shred', how: 'done', n, kit: x.kit });
  return true;
}
export function shredStep(s: GameState): void {
  const p = s.player;
  if (s.shred) { if (!shredOpen(s) || s.day > s.shred.until) delete s.shred; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.shredNext ?? SHRED_FIRST) || s.day % 5 !== 4 || !adventure(s, 'shred') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion) return;
  const r = s.countries[p].research; if (r && r.left > r.total * 0.3) openShred(s); // der Sprung soll nicht verpuffen
}
