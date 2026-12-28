// Reihenfolge der Städteliste: nach Größe, nach Ausbau oder nach der Nähe zur Grenze.

import { atWar, cellDistance, type GameState } from '../sim';
import { allied } from '../sim/diplomacy';
import { t } from './i18n';
import type { WinCtx } from './windows';

export const CITY_ORDERS = ['pop', 'built', 'free', 'edge'] as const;
export type CityOrder = (typeof CITY_ORDERS)[number];
const EDGE = 12; // Zellen (≈ 500 km): so weit sucht die Liste nach fremdem Land
export const levels = (s: GameState, i: number): number => Object.values(s.cities![i].b).reduce((n, x) => n + (x ?? 0), 0);
/** Entfernung zum nächsten Land eines anderen, in Zellen. Verbündete zählen doppelt so weit, Kriegsgegner halb so weit. */
export function edgeOf(s: GameState, i: number): number {
  const at = s.cities![i].cell, me = s.owner[at], x = at % s.W, y = (at / s.W) | 0;
  const far = new Map<number, number>();
  let best = Infinity;
  for (let dy = -EDGE; dy <= EDGE; dy++) if (y + dy >= 0 && y + dy < s.H) for (let dx = -EDGE; dx <= EDGE; dx++) {
    const j = (y + dy) * s.W + ((x + dx + s.W) % s.W), o = s.owner[j];
    if (o === me || o >= s.countries.length) continue; // Meer und Niemandsland zählen nicht
    let f = far.get(o);
    if (f === undefined) far.set(o, (f = atWar(s, me, o) ? 0.5 : allied(s, me, o) ? 2 : 1));
    best = Math.min(best, cellDistance(at, j, s.W) * f);
  }
  return best;
}
/** Sortiert eigene Städte; `own` kommt schon nach Größe sortiert, das entscheidet bei Gleichstand. */
export function orderCities(s: GameState, own: readonly number[], by: CityOrder): number[] {
  if (by === 'pop') return [...own];
  const v = new Map(own.map((i) => [i, by === 'edge' ? edgeOf(s, i) : (by === 'built' ? -1 : 1) * levels(s, i)]));
  return [...own].sort((a, b) => (v.get(a) === v.get(b) ? 0 : v.get(a)! - v.get(b)!));
}
/** Knöpfe über der Liste, nur bei mehr Städten, als auf einmal zu sehen sind. */
export const orderHtml = (c: WinCtx): string => `<div class="row order"><span class="lbl">${c.esc(t('cor'))}</span>${CITY_ORDERS.map((x, i) => `<button data-a="cityOrder" data-v="${i}" aria-pressed="${c.cityOrder === x}">${c.esc(t('cor_' + x))}</button>`).join('')}</div>`;
