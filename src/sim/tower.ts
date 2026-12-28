// Fluglotse (nur Spieler, im Frieden): Über dem Flughafen kreisen Flugzeuge, und jedes hat nur noch für ein paar Minuten Treibstoff. Drei Anflüge mit drei, vier und fünf
// Maschinen: Wer darf zuerst landen? Kleine brauchen die Bahn eine Minute, Jumbos drei. Wem der Treibstoff ausgeht, der weicht zum Nachbarflughafen aus. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const TOWER_N = [3, 4, 5] as const, TOWER_BIG = [0, 1, 1] as const, TOWER_LONG = 3, TOWER_FIRST = 75, TOWER_GAP = 560, TOWER_SPREAD = 160, TOWER_DAYS = 12, TOWER_STAB = [0, 1, 2, 4] as const, TOWER_ALL = 12;
export interface Plane { fuel: number; big: boolean }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2d9, 0x9e3779b1) ^ Math.imul(b + 0x41f, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffled = <T>(list: readonly T[], k: number): T[] => list.map((v, i) => [mix(k, i), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
export const planeTime = (p: Plane): number => (p.big ? TOWER_LONG : 1);
/** Stand nach diesen Landungen: verbleibende Minuten je Flugzeug, wer gelandet ist und wer ausweichen musste */
export function towerSky(planes: readonly Plane[], order: readonly number[]): { left: number[]; landed: number; away: boolean[]; open: number[] } {
  let time = 0; const away = planes.map(() => false); for (const i of order) { time += planeTime(planes[i]); planes.forEach((p, k) => { if (p.fuel <= time && !order.includes(k)) away[k] = true; }); }
  return { left: planes.map((p) => Math.max(0, p.fuel - time)), landed: order.length, away, open: planes.map((_, i) => i).filter((i) => !away[i] && !order.includes(i)) };
}
/** Der naheliegende Plan: immer die Maschine mit dem wenigsten Treibstoff */
export function towerGreedy(planes: readonly Plane[]): number {
  const order: number[] = []; for (;;) { const { open } = towerSky(planes, order); if (!open.length) return order.length; order.push(open.reduce((a, b) => (planes[b].fuel - planes[a].fuel || planeTime(planes[b]) - planeTime(planes[a])) < 0 ? b : a)); }
}
/** Flugzeuge eines Anflugs; es gibt immer eine Reihenfolge, in der alle landen, und ab dem zweiten reicht der naheliegende Plan nicht */
export function towerPlanes(seed: number, r: number): Plane[] {
  const n = TOWER_N[r]; for (let k = seed * 17 + r * 211; ; k += 7919) {
    const big = n - 1 - (mix(k, 90) % (n - 2)); let time = 0; const list: Plane[] = []; // der Jumbo kommt spät, aber nicht erst, wenn alles vorbei ist
    for (let i = 0; i < n; i++) { const b = TOWER_BIG[r] > 0 && i === big; list.push({ fuel: time + 1 + (TOWER_BIG[r] && i < big ? mix(k, i) % 4 : mix(k, i) % 3 ? 0 : 1), big: b }); time += b ? TOWER_LONG : 1; }
    if (!r || towerGreedy(list) < n) return shuffled(list, k + 5);
  }
}
export const towerScore = (hits: number): number => (hits >= TOWER_ALL ? 3 : hits >= 9 ? 2 : 1);
export const towerOpen = (s: GameState): boolean => !!s.tower && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openTower(s: GameState, seed = (s.day * 103 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'tower'); const kit = (s.towerKit = s.towerKit === 0 ? 1 : 0); // Flughafen und Gartenfest wechseln sich ab
  s.tower = { ...(kit ? { kit } : {}), until: s.day + TOWER_DAYS, seed, round: 0, order: [], hits: 0 }; s.towerNext = s.day + TOWER_GAP + jitter(s, 495, TOWER_SPREAD); s.events.push({ type: 'tower', how: 'start', kit });
}
/** Flugzeug zur Landung rufen; -1 vor der ersten Landung abgesagt */
export function towerGo(s: GameState, pick: number): boolean {
  if (!towerOpen(s) || !Number.isInteger(pick)) return false;
  const x = s.tower!; if (pick === -1) { if (x.round || x.order.length) return false; delete s.tower; return true; }
  const planes = towerPlanes(x.seed, x.round); if (!towerSky(planes, x.order).open.includes(pick)) return false;
  x.order.push(pick); x.hits++; if (towerSky(planes, x.order).open.length) return true; x.order = []; x.round++; if (x.round < TOWER_N.length) return true;
  const n = towerScore(x.hits); x.done = n; delete s.tower; addStab(s, s.player, TOWER_STAB[n]); s.events.push({ type: 'tower', how: 'done', n, kit: x.kit }); return true;
}
export function towerStep(s: GameState): void {
  const p = s.player;
  if (s.tower) { if (!towerOpen(s) || s.day > s.tower.until) delete s.tower; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.towerNext ?? TOWER_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'tower')) return;
  openTower(s);
}
