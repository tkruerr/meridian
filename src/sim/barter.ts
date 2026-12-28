// Der Tauschmarkt (nur Spieler, im Frieden): Geld gilt hier nicht. Aus einem Knopf soll ein Fahrrad werden, aus einem Glas Marmelade ein Klavier. Jeder Stand
// nimmt genau eine Sache und gibt genau eine andere. Vor dem Schlussgong bleiben nur wenige Tausche, Umwege sind also nicht drin. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Knopf, Marmelade, Fahrrad, Klavier, dann Hut, Buch, Teekanne, Ball, Lampe, Gitarre, Huhn, Wecker, Schirm, Käse */
export const BARTER_THINGS = 14;
/** Je Markt: Anfang, Ziel, Sachen dazwischen, Stände, Tausche bis zum Ziel */
export const BARTER_MARKETS = [{ from: 0, to: 2, mids: 5, stalls: 6, steps: 4 }, { from: 1, to: 3, mids: 6, stalls: 8, steps: 5 }] as const, BARTER_ROUNDS = 2, BARTER_FAILS = 3;
export const BARTER_FIRST = 35, BARTER_GAP = 440, BARTER_SPREAD = 160, BARTER_DAYS = 12, BARTER_STAB = [1, 1, 2, 4] as const;
export interface BarterStall { want: number; give: number }
export interface BarterMarket { from: number; to: number; steps: number; stalls: BarterStall[] }
export const barterHeld = (m: BarterMarket, way: readonly number[]): number => (way.length ? m.stalls[way[way.length - 1]].give : m.from);
/** Alle Wege ans Ziel, die mit den Tauschen auskommen */
export function barterWays(m: BarterMarket, way: readonly number[] = []): number[][] {
  const held = barterHeld(m, way); if (held === m.to) return [[...way]];
  return way.length >= m.steps ? [] : m.stalls.flatMap((q, i) => (q.want === held ? barterWays(m, [...way, i]) : []));
}
/** Wie oft käme jemand ans Ziel, der nur rät? */
export function barterLuck(m: BarterMarket, way: readonly number[] = []): number {
  const held = barterHeld(m, way); if (held === m.to) return 1; if (way.length >= m.steps) return 0;
  const next = m.stalls.flatMap((q, i) => (q.want === held ? [i] : [])); return next.reduce((n, i) => n + barterLuck(m, [...way, i]), 0) / (next.length || 1);
}
/** Nichts geht mehr: keine Tausche übrig, oder niemand will die Sache */
export const barterStuck = (m: BarterMarket, way: readonly number[]): boolean => { const held = barterHeld(m, way); return held !== m.to && (way.length >= m.steps || !m.stalls.some((q) => q.want === held)); };
const made = new Map<string, BarterMarket>();
export function barterMarket(seed: number, round: number): BarterMarket {
  const id = `${seed}.${round}`, old = made.get(id); if (old) return old;
  const { from, to, mids, stalls: count, steps } = BARTER_MARKETS[round]; let z = 0;
  const rnd = (m: number): number => { let h = Math.imul(seed + 41 * round + 5, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  const mix = <T>(l: T[]): T[] => { for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  for (let k = 0; ; k++) {
    const mid = mix(Array.from({ length: BARTER_THINGS - 4 }, (_, i) => i + 4)).slice(0, mids), chain = [from, ...mid.slice(0, steps - 1), to], stalls: BarterStall[] = chain.slice(1).map((give, i) => ({ want: chain[i], give }));
    stalls.push({ want: from, give: mid[1 + rnd(mids - 1)] }); // schon beim ersten Tausch gibt es eine Wahl
    for (let g = 0; stalls.length < count && g < 60; g++) { const want = mid[rnd(mids)], give = rnd(4) ? mid[rnd(mids)] : to; if (want !== give && !stalls.some((q) => q.want === want && q.give === give)) stalls.push({ want, give }); }
    const m = { from, to, steps, stalls: mix(stalls) };
    if (k > 900 || (stalls.length === count && barterWays(m).length === 1 && barterWays(m)[0].length === steps && barterLuck(m) <= 0.26)) { if (made.size > 20) made.clear(); made.set(id, m); return m; }
  }
}
export const barterScore = (fails: number): number => (fails ? (fails < BARTER_FAILS ? 2 : 1) : 3);
export const barterOpen = (s: GameState): boolean => !!s.barter && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openBarter(s: GameState, seed = s.day * 89 + (s.relSeed ?? 0)): void {
  began(s, 'barter'); const kit = (s.barterKit = s.barterKit === 0 ? 1 : 0); // Markt und Zauberturm wechseln sich ab
  s.barter = { ...(kit ? { kit } : {}), until: s.day + BARTER_DAYS, seed, round: 0, way: [], fails: 0 }; s.barterNext = s.day + BARTER_GAP + jitter(s, 475, BARTER_SPREAD); s.events.push({ type: 'barter', how: 'start', kit });
}
/** Am Stand tauschen, -1: nur bummeln */
export function barterGo(s: GameState, stall: number): boolean {
  if (!barterOpen(s)) return false;
  const x = s.barter!; if (stall === -1) { delete s.barter; return true; }
  const m = barterMarket(x.seed, x.round); if (!Number.isInteger(stall) || m.stalls[stall]?.want !== barterHeld(m, x.way)) return false;
  x.way.push(stall); if (barterHeld(m, x.way) === m.to) { x.way = []; x.round++; } else if (barterStuck(m, x.way)) { x.way = []; x.fails++; }
  if (x.fails < BARTER_FAILS && x.round < BARTER_ROUNDS) return true;
  const n = barterScore(x.fails); delete s.barter; addStab(s, s.player, BARTER_STAB[n]); s.events.push({ type: 'barter', how: 'done', n, kit: x.kit }); return true;
}
export function barterStep(s: GameState): void {
  const p = s.player;
  if (s.barter) { if (!barterOpen(s) || s.day > s.barter.until) delete s.barter; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.barterNext ?? BARTER_FIRST) || s.day % 5 !== 3 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'barter')) return;
  openBarter(s);
}
