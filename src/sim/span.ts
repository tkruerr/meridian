// Brückenbau (nur Spieler, im Krieg): Pioniere legen drei Brücken aus fertigen Teilen. Die Teile müssen den Fluss genau füllen. Ist eins zu lang,
// kippt es ins Wasser, und die Brücke beginnt von vorn. Mit dem längsten Teil anzufangen geht ab der zweiten Brücke immer schief. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SPAN_ROUNDS = 3, SPAN_PARTS = 5, SPAN_OOPS = 5, SPAN_FIRST = 60, SPAN_GAP = 420, SPAN_SPREAD = 160, SPAN_DAYS = 12, SPAN_WAR = 8, SPAN_STAB = [1, 1, 2, 3] as const;
/** Breite der Flüsse, von bis */
const WIDE = [[8, 10], [10, 12], [14, 16]] as const;
export interface SpanRiver { wide: number; parts: number[] }
/** Alle Teile-Auswahlen (als Bits), die den Fluss genau füllen */
export const spanWays = (r: SpanRiver): number[] => Array.from({ length: 1 << r.parts.length }, (_, m) => m).filter((m) => r.parts.reduce((a, v, i) => a + (m & (1 << i) ? v : 0), 0) === r.wide);
export function spanRiver(seed: number, round: number): SpanRiver {
  let q = 0; const roll = (n: number): number => { let h = Math.imul(seed + round * 131 + 7, 0x9e3779b1) ^ Math.imul(++q, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % n; }, [a, b] = WIDE[round];
  for (let i = 0; i < 500; i++) {
    const pool = [3, 4, 5, 6, 7, 8, 9], parts: number[] = []; while (parts.length < SPAN_PARTS) parts.push(...pool.splice(roll(pool.length), 1));
    const r = { wide: a + roll(b - a + 1), parts }, w = spanWays(r), top = 1 << parts.indexOf(Math.max(...parts)); if (w.length && w.length <= 2 && (!round || w.every((m) => !(m & top)))) return r;
  }
  return { wide: WIDE[round][0], parts: [[3, 5, 6, 7, 4], [4, 6, 8, 5, 9], [3, 4, 7, 9, 8]][round] };
}
export const spanFill = (r: SpanRiver, laid: readonly number[]): number => laid.reduce((a, i) => a + r.parts[i], 0);
export const spanOpen = (s: GameState): boolean => !!s.span && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openSpan(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'span'); const kit = (s.spanKit = s.spanKit === 0 ? 1 : 0); // Brückenteile und Dackel wechseln sich ab
  s.span = { ...(kit ? { kit } : {}), until: s.day + SPAN_DAYS, foe, seed, round: 0, laid: [], oops: 0 }; s.spanNext = s.day + SPAN_GAP + jitter(s, 379, SPAN_SPREAD); s.events.push({ type: 'span', how: 'start', foe, kit });
}
export const spanScore = (done: boolean, oops: number): number => (!done ? 0 : !oops ? 3 : oops < 3 ? 2 : 1);
/** pick: Teil 0 bis 4, -1: die Pioniere machen es allein */
export function spanGo(s: GameState, pick: number): boolean {
  if (!spanOpen(s)) return false;
  const x = s.span!; if (pick === -1) { delete s.span; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick >= SPAN_PARTS || x.laid.includes(pick)) return false;
  const r = spanRiver(x.seed, x.round), n = spanFill(r, [...x.laid, pick]);
  if (n > r.wide) { x.oops++; x.laid = []; } else if (n < r.wide) x.laid.push(pick); else { x.round++; x.laid = []; }
  if (x.round < SPAN_ROUNDS && x.oops < SPAN_OOPS) return true;
  const e = spanScore(x.round >= SPAN_ROUNDS, x.oops); delete s.span; addStab(s, s.player, SPAN_STAB[e]); s.events.push({ type: 'span', how: 'done', foe: x.foe, n: Math.max(1, e), kit: x.kit });
  return true;
}
export function spanStep(s: GameState): void {
  const p = s.player;
  if (s.span) { if (!spanOpen(s) || s.day > s.span.until || !enemiesOf(s, p).length) delete s.span; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.spanNext ?? SPAN_FIRST) || s.day % 5 !== 4 || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.veil || s.still || s.coup?.night) return;
  const w = s.wars.find((q) => (q.a === p || q.b === p) && s.day - q.start >= SPAN_WAR && s.stats[p].neighbors.includes(q.a === p ? q.b : q.a)); if (!w || !adventure(s, 'span')) return;
  openSpan(s, w.a === p ? w.b : w.a);
}
