// Schatztauchen (nur Spieler, im Frieden): sechs Stufen hinab zum Meeresgrund, auf jeder liegt ein Fund. Tiefer liegt Wertvolleres, aber jede Stufe kostet hinab und hinauf
// je 1 Luft, und jedes Stück im Netz kostet auf dem Rückweg so viel Luft, wie es wiegt. Reicht sie nicht, reißt unterwegs das Schwerste ein Loch und sinkt zurück. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export interface DiveFind { id: string; tier: 0 | 1 | 2; pts: number; kg: number }
const D = (id: string, tier: 0 | 1 | 2, pts: number, kg: number): DiveFind => ({ id, tier, pts, kg });
export const DIVE_FINDS: readonly DiveFind[] = [D('boot', 0, 1, 1), D('post', 0, 3, 1), D('trike', 0, 3, 3), D('bell', 0, 4, 3), D('pot', 1, 5, 2), D('helm', 1, 5, 3), D('phone', 1, 4, 1), D('anchor', 1, 7, 4), D('chest', 2, 10, 4), D('crown', 2, 8, 2), D('plug', 2, 7, 1), D('lady', 2, 9, 3)];
export const DIVE_DEEP = 6, DIVE_AIR = 19, DIVE_SLACK = 2, DIVE_FIRST = 60, DIVE_GAP = 540, DIVE_SPREAD = 160, DIVE_DAYS = 12, DIVE_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5e9, 0x9e3779b1) ^ Math.imul(b + 0x1b7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Fund je Stufe, von oben nach unten; je zwei Stufen teilen sich eine Güte */
export const diveMap = (seed: number): number[] => ([0, 1, 2] as const).flatMap((q) => DIVE_FINDS.map((_, i) => i).filter((i) => DIVE_FINDS[i].tier === q).sort((a, b) => mix(seed, a) - mix(seed, b)).slice(0, 2));
export const divePts = (bag: readonly number[]): number => bag.reduce((n, i) => n + DIVE_FINDS[i].pts, 0);
/** Luft für den Rückweg aus dieser Tiefe mit diesem Netz */
export const diveHome = (deep: number, bag: readonly number[]): number => deep + bag.reduce((n, i) => n + DIVE_FINDS[i].kg, 0);
export const diveAir = (deep: number): number => DIVE_AIR - deep;
/** Was oben ankommt: Solange die Luft nicht reicht, sinkt das Schwerste zurück, bei Gleichstand das Wertvollere */
export function diveKeep(deep: number, bag: readonly number[]): number[] { const b = [...bag]; while (b.length && diveHome(deep, b) > diveAir(deep)) { const top = b.reduce((m, i) => (DIVE_FINDS[i].kg * 100 + DIVE_FINDS[i].pts > DIVE_FINDS[m].kg * 100 + DIVE_FINDS[m].pts ? i : m), b[0]); b.splice(b.indexOf(top), 1); } return b; }
/** Meiste Punkte, die mit dieser Karte möglich sind */
export function diveBest(seed: number): number { const m = diveMap(seed); let top = 0; for (let d = 1; d <= DIVE_DEEP; d++) for (let k = 0; k < 1 << d; k++) { const bag = m.slice(0, d).filter((_, i) => k & (1 << i)); if (diveHome(d, bag) <= diveAir(d)) top = Math.max(top, divePts(bag)); } return top; }
export const diveGoal = (seed: number): number => diveBest(seed) - DIVE_SLACK;
export const diveScore = (pts: number, goal: number): number => (pts >= goal ? 3 : pts >= goal * 0.6 ? 2 : 1);
export const diveOpen = (s: GameState): boolean => !!s.dive && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openDive(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'dive'); s.dive = { until: s.day + DIVE_DAYS, seed, deep: 0, seen: true, bag: [] }; s.diveNext = s.day + DIVE_GAP + jitter(s, 485, DIVE_SPREAD); s.events.push({ type: 'dive', how: 'start' });
}
/** Vor einem Fund (seen falsch): 1 einpacken, 0 liegen lassen. Danach: 1 tiefer, 0 auftauchen. -1: gar nicht erst ins Wasser */
export function diveGo(s: GameState, pick: number): boolean {
  if (!diveOpen(s)) return false;
  const x = s.dive!; if (pick === -1) { if (x.deep) return false; delete s.dive; return true; }
  if (pick !== 0 && pick !== 1) return false;
  if (!x.seen) { if (pick) x.bag.push(diveMap(x.seed)[x.deep - 1]); x.seen = true; return true; }
  if (pick) { if (x.deep >= DIVE_DEEP) return false; x.deep++; x.seen = false; return true; }
  if (!x.deep) return false;
  const all = x.bag; x.bag = diveKeep(x.deep, all); x.lost = all.filter((i) => !x.bag.includes(i));
  const n = diveScore(divePts(x.bag), diveGoal(x.seed)); x.done = n; delete s.dive; addStab(s, s.player, DIVE_STAB[n]); s.events.push({ type: 'dive', how: 'done', n }); return true;
}
export function diveStep(s: GameState): void {
  const p = s.player;
  if (s.dive) { if (!diveOpen(s) || s.day > s.dive.until) delete s.dive; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.diveNext ?? DIVE_FIRST) || s.day % 5 !== 1 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'dive')) return;
  openDive(s);
}
