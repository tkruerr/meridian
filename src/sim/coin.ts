// Falschgeld (nur Spieler): In jedem Beutel steckt eine falsche Münze, sie ist etwas leichter. Mit einer Balkenwaage und wenigen Versuchen
// lässt sie sich sicher finden, wenn man klug teilt. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { CoinJob, GameState } from './types';

export const COIN_BAGS = [3, 6, 9] as const, COIN_WEIGHS = [1, 2, 2] as const, COIN_FIRST = 150, COIN_GAP = 520, COIN_SPREAD = 160, COIN_DAYS = 12, COIN_STAB = [1, 1, 2, 3] as const, COIN_MOOD = 3;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3d7, 0x9e3779b1) ^ Math.imul(b + 0x2ab, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export const coinFake = (seed: number, round: number): number => mix(seed, round * 7 + 1) % COIN_BAGS[round];
/** -1: linke Schale leichter, 1: rechte leichter, 0: gleich */
export const coinTilt = (fake: number, left: readonly number[], right: readonly number[]): -1 | 0 | 1 => (left.includes(fake) ? -1 : right.includes(fake) ? 1 : 0);
/** Münzen, die nach allen bisherigen Wägungen noch falsch sein können */
export function coinLeft(x: Pick<CoinJob, 'round' | 'log'>): number[] {
  return Array.from({ length: COIN_BAGS[x.round] }, (_, i) => i).filter((i) => x.log.every((w) => coinTilt(i, w.l, w.r) === w.tilt));
}
export const coinOpen = (s: GameState): boolean => !!s.coin && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCoin(s: GameState, seed = s.day * 83 + (s.relSeed ?? 0)): void {
  began(s, 'coin'); const kit = (s.coinKit = s.coinKit === 0 ? 1 : 0); // Münzen und Eier wechseln sich ab
  s.coin = { ...(kit ? { kit } : {}), until: s.day + COIN_DAYS, seed, round: 0, right: 0, log: [] }; s.coinNext = s.day + COIN_GAP + jitter(s, 263, COIN_SPREAD); s.events.push({ type: 'coin', how: 'start', kit });
}
/** l und r: wiegen; pick: diese Münze ist es, -1 überlässt die Sache der Bank */
export function coinGo(s: GameState, a: { l?: number[]; r?: number[]; pick?: number }): boolean {
  if (!coinOpen(s)) return false;
  const x = s.coin!, n = COIN_BAGS[x.round], fake = coinFake(x.seed, x.round); if (a.pick === -1) { delete s.coin; return true; }
  if (a.l && a.r) {
    const all = [...a.l, ...a.r];
    if (x.log.length >= COIN_WEIGHS[x.round] || !a.l.length || a.l.length !== a.r.length || new Set(all).size !== all.length || all.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) return false;
    x.log.push({ l: [...a.l], r: [...a.r], tilt: coinTilt(fake, a.l, a.r) }); return true;
  }
  if (a.pick === undefined || !Number.isInteger(a.pick) || a.pick < 0 || a.pick >= n || !x.log.length) return false;
  if (a.pick === fake) x.right++;
  if (++x.round < COIN_BAGS.length) { x.log = []; return true; }
  const k = x.right; delete s.coin; addStab(s, s.player, COIN_STAB[k]); if (k === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + COIN_MOOD);
  s.events.push({ type: 'coin', how: 'done', n: Math.max(1, k), kit: x.kit });
  return true;
}
export function coinStep(s: GameState): void {
  const p = s.player;
  if (s.coin) { if (!coinOpen(s) || s.day > s.coin.until) delete s.coin; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.coinNext ?? COIN_FIRST) || s.day % 5 !== 0 || !adventure(s, 'coin') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep) return;
  openCoin(s);
}
