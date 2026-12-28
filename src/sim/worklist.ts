// Bauliste (nur Spieler): Ausbauten vormerken, solange alle Baustellen belegt sind, das Gold noch fehlt oder die Stadt gerade baut.
// Sobald es geht, beginnt der nächste Punkt von selbst, der Reihe nach. Bezahlt wird erst beim Baubeginn. Ohne Zufallsstrom.

import { BUILDINGS, buildBlock, buildInCity, MAX_LEVEL, type BuildBlock } from './cities';
import type { BuildingId, GameState } from './types';

export const WORK_MAX = 12;
const WAITS: readonly BuildBlock[] = ['', 'busy', 'slots', 'gold']; // davon löst sich jedes Hindernis mit der Zeit
const same = (x: { city: number; b: BuildingId }, city: number, b: BuildingId): boolean => x.city === city && x.b === b;
export const planned = (s: GameState, city: number, b: BuildingId): number => (s.works ?? []).filter((x) => same(x, city, b)).length;
/** Lässt sich dieser Ausbau vormerken? Laufende und schon vorgemerkte Stufen zählen mit. */
export function canPlan(s: GameState, city: number, b: BuildingId): boolean {
  const x = s.cities?.[city];
  if (!x || s.player < 0 || !BUILDINGS.includes(b) || (s.works?.length ?? 0) >= WORK_MAX || !WAITS.includes(buildBlock(s, s.player, city, b))) return false;
  return (x.b[b] ?? 0) + (x.job?.b === b ? 1 : 0) + planned(s, city, b) < MAX_LEVEL;
}
export function planWork(s: GameState, city: number, b: BuildingId): boolean {
  if (!canPlan(s, city, b)) return false;
  (s.works ??= []).push({ city, b });
  workStep(s); // vielleicht geht es sofort los
  return true;
}
/** Nimmt den Punkt an Stelle `at` von der Liste. */
export function dropWork(s: GameState, at: number): boolean {
  if (!s.works?.[at]) return false;
  s.works.splice(at, 1);
  if (!s.works.length) delete s.works;
  return true;
}
/** Beginnt, was gerade geht. Fehlt nur Gold, wird darauf gespart; baut die Stadt noch, kommt der nächste Punkt dran. */
export function workStep(s: GameState): void {
  if (!s.works) return;
  const p = s.player, left: NonNullable<GameState['works']> = [];
  let wait = p < 0 || !s.countries[p].alive;
  for (const x of s.works) {
    const why = p < 0 ? 'war' : buildBlock(s, p, x.city, x.b);
    if (!WAITS.includes(why)) continue; // Stadt verloren oder schon ganz ausgebaut
    if (!wait && why === '' && buildInCity(s, p, x.city, x.b)) continue;
    if (why === 'gold' || why === 'slots') wait = true;
    left.push(x);
  }
  if (left.length) s.works = left; else delete s.works;
}
