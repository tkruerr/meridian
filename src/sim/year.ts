// Jahresbilanz (nur Spieler): Einmal im Jahr vergleicht das Land sich mit dem Vorjahr, und der Spieler gibt für das
// neue Jahr eine Losung aus. Dieselbe Losung gilt nie zweimal hintereinander.

import type { Fx } from './mods';
import { ranking } from './victory';
import type { GameState, MottoId, YearMark } from './types';

export const MOTTOS: readonly MottoId[] = ['work', 'unity', 'guard', 'mind'];
export const MOTTO_FX: Record<MottoId, Fx> = { work: { income: 0.05 }, unity: { stab: 6 }, guard: { def: 0.06, upkeep: -0.04 }, mind: { research: 0.1 } };
export const YEAR_PICK = 60; // so lange lässt sich die Losung ausgeben

const mark = (s: GameState): YearMark => {
  const p = s.player, st = s.stats[p];
  return { rank: ranking(s).findIndex((r) => r.id === p) + 1, cells: st.cells, income: st.income, army: st.armyStrength, techs: s.countries[p].techs?.length ?? 0 };
};
export function yearStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) { s.year = undefined; return; }
  if (!s.year) { s.year = { now: mark(s), start: s.day }; return; }
  if (s.day % 365) return;
  s.year = { prev: s.year.now, now: mark(s), start: s.day, last: s.year.motto ?? s.year.last };
  s.events.push({ type: 'year', from: s.year.prev!.rank, to: s.year.now.rank });
}
/** Steht eine Losung aus? */
export const mottoOpen = (s: GameState): boolean => !!s.year?.prev && !s.year.motto && !s.year.skip && s.day <= s.year.start + YEAR_PICK && !s.exile;
export function setMotto(s: GameState, id: MottoId | 'none'): boolean {
  if (!mottoOpen(s)) return false;
  if (id === 'none') { s.year!.skip = true; return true; }
  if (!MOTTOS.includes(id) || id === s.year!.last) return false;
  s.year!.motto = id;
  return true;
}
export const mottoFx = (s: GameState): Fx | null => (s.year?.motto ? MOTTO_FX[s.year.motto] : null);
