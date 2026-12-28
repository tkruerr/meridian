// Inkognito (nur Spieler): Einen Tag lang verkleidet durchs eigene Land. Erst eine Verkleidung, dann fünf Begegnungen mit je drei Antworten:
// herzlich, mutig, vorsichtig. Herzen sammeln, ohne dass der Verdacht voll wird. Die Verkleidung hilft bei ihrer Art von Begegnung.
// Was eine Antwort bringt, steht dabei; was noch kommt, nicht. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** 0 Anpacken, 1 Kinder und Tiere, 2 Plaudern: dieselbe Nummer trägt die Verkleidung, die dort hilft */
export type IncogKind = 0 | 1 | 2;
export interface IncogMeet { id: string; kind: IncogKind; acts: readonly [number, number][] } // je Antwort Herzen und Verdacht
const M = (id: string, kind: IncogKind, ...acts: [number, number][]): IncogMeet => ({ id, kind, acts });
export const INCOG_MEETS: readonly IncogMeet[] = [
  M('bake', 0, [1, 1], [3, 3], [0, -1]), M('ball', 1, [1, 1], [2, 2], [0, -1]), M('bus', 2, [1, 1], [3, 3], [0, -1]), M('hair', 2, [1, 1], [2, 2], [0, -1]),
  M('apple', 0, [2, 2], [3, 3], [0, 0]), M('sing', 2, [1, 1], [3, 2], [0, -1]), M('work', 1, [1, 1], [2, 2], [0, -1]), M('weed', 0, [1, 1], [2, 2], [0, -1]),
  M('cop', 2, [1, 2], [2, 3], [0, 0]), M('dog', 1, [2, 1], [3, 3], [0, 0]), M('cafe', 2, [1, 1], [3, 3], [0, -1]), M('bust', 1, [1, 1], [3, 2], [0, -1]),
  M('paint', 0, [1, 1], [3, 3], [0, -1]), M('tyre', 0, [2, 2], [3, 3], [0, 0]), M('duck', 1, [1, 1], [3, 3], [0, -1]), M('kite', 1, [2, 1], [3, 3], [0, 0]), M('chess', 2, [1, 1], [2, 2], [0, -1]), M('queue', 2, [1, 1], [3, 2], [0, -1]),
];
export const INCOG_STOPS = 5, INCOG_FULL = 6, INCOG_LOOKS = 3, INCOG_HELP = 1, INCOG_FIRST = 30, INCOG_GAP = 470, INCOG_SPREAD = 150, INCOG_DAYS = 12, INCOG_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b3, 0x9e3779b1) ^ Math.imul(b + 0x2d9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Fünf verschiedene Begegnungen, von jeder Art mindestens eine */
export function incogDay(seed: number): number[] {
  const all = INCOG_MEETS.map((_, i) => i).sort((a, b) => mix(seed, a) - mix(seed, b)), first = ([0, 1, 2] as const).map((k) => all.find((i) => INCOG_MEETS[i].kind === k)!);
  return [...first, ...all.filter((i) => !first.includes(i)).slice(0, INCOG_STOPS - 3)].sort((a, b) => mix(seed + 9, a) - mix(seed + 9, b));
}
/** Was eine Antwort in dieser Verkleidung bringt */
export function incogGain(meet: number, act: number, look: number): [number, number] { const m = INCOG_MEETS[meet], [h, v] = m.acts[act]; return [h, v > 0 && m.kind === look ? v - INCOG_HELP : v]; }
/** Meiste Herzen, die an diesem Tag ohne Entdeckung möglich sind */
export function incogBest(day: readonly number[], look: number, at = 0, sus = 0): number {
  if (at >= day.length) return 0;
  let top = 0; for (let a = 0; a < 3; a++) { const [h, v] = incogGain(day[at], a, look), n = Math.max(0, sus + v); if (n < INCOG_FULL) top = Math.max(top, h + incogBest(day, look, at + 1, n)); } return top;
}
/** Herzen für drei Sterne: eins weniger als mit der besten Verkleidung möglich */
export const incogGoal = (day: readonly number[]): number => Math.max(...[0, 1, 2].map((l) => incogBest(day, l))) - 1;
export const incogScore = (hearts: number, goal: number, caught: boolean): number => (caught ? 1 : hearts >= goal ? 3 : hearts >= goal / 2 ? 2 : 1);
export const incogOpen = (s: GameState): boolean => !!s.incog && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openIncog(s: GameState, seed = s.day * 83 + (s.relSeed ?? 0)): void {
  began(s, 'incog'); s.incog = { until: s.day + INCOG_DAYS, seed, look: -1, at: 0, hearts: 0, sus: 0 }; s.incogNext = s.day + INCOG_GAP + jitter(s, 481, INCOG_SPREAD); s.events.push({ type: 'incog', how: 'start' });
}
/** Erst Verkleidung 0 bis 2, danach je Begegnung Antwort 0 bis 2; -1: heute lieber nicht */
export function incogGo(s: GameState, pick: number): boolean {
  if (!incogOpen(s)) return false;
  const x = s.incog!; if (pick === -1) { delete s.incog; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick > 2) return false;
  if (x.look < 0) { x.look = pick; return true; }
  const day = incogDay(x.seed), [h, v] = incogGain(day[x.at], pick, x.look); x.sus = Math.max(0, x.sus + v); const caught = x.sus >= INCOG_FULL; if (!caught) x.hearts += h;
  if (!caught && ++x.at < INCOG_STOPS) return true;
  const n = incogScore(x.hearts, incogGoal(day), caught); x.done = n; delete s.incog; addStab(s, s.player, INCOG_STAB[n]); s.events.push({ type: 'incog', how: 'done', n }); return true;
}
export function incogStep(s: GameState): void {
  const p = s.player;
  if (s.incog) { if (!incogOpen(s) || s.day > s.incog.until) delete s.incog; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.incogNext ?? INCOG_FIRST) || s.day % 5 !== 2 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'incog')) return;
  openIncog(s);
}
