// Das große Radrennen (nur Spieler, im Frieden): sechs Abschnitte über Berg und Tal gegen das Team eines Nachbarn. In jedem Abschnitt entscheidet
// der Spieler: ausruhen, treten oder Vollgas. Bergab erholt man sich, am Berg bringt Vollgas am meisten. Ohne Zufallsstrom.

import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { addRelation } from './diplomacy';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** 0 flach, 1 Berg, 2 bergab; je Tempo [Meter, Kraft] */
export const BIKE_RULES = [[[1, 2], [2, -1], [3, -3]], [[0, 1], [1, -2], [3, -4]], [[2, 2], [3, -1], [4, -4]]] as const;
export const BIKE_START = 5, BIKE_MAX = 8, BIKE_LEN = 6, BIKE_EDGE = 2;
export const BIKE_FIRST = 45, BIKE_GAP = 430, BIKE_SPREAD = 160, BIKE_DAYS = 12, BIKE_REL = 6, BIKE_STAB = [1, 1, 2, 4] as const;
export function bikeRoute(seed: number): number[] {
  let z = 0; const l = [0, 0, 1, 1, 2, 2]; for (let i = l.length - 1; i > 0; i--) { let h = Math.imul(seed + 17, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); const k = ((h ^ (h >>> 13)) >>> 0) % (i + 1); [l[i], l[k]] = [l[k], l[i]]; }
  return l;
}
export interface BikeRun { way: number; power: number }
/** Ein Abschnitt; null, wenn die Kraft nicht reicht */
export function bikeLeg(r: BikeRun, land: number, pace: number): BikeRun | null {
  const [m, k] = BIKE_RULES[land][pace], power = Math.min(BIKE_MAX, r.power + k); return power < 0 ? null : { way: r.way + m, power };
}
export function bikeRun(route: readonly number[], paces: readonly number[]): BikeRun {
  let r: BikeRun = { way: 0, power: BIKE_START }; paces.forEach((p, i) => { r = bikeLeg(r, route[i], p) ?? r; }); return r;
}
export function bikeBest(route: readonly number[], i = 0, power = BIKE_START): number {
  if (i === route.length) return 0;
  return Math.max(...[0, 1, 2].map((p) => { const r = bikeLeg({ way: 0, power }, route[i], p); return r ? r.way + bikeBest(route, i + 1, r.power) : -99; }));
}
/** So weit ist das andere Team nach i Abschnitten: knapp hinter der besten Fahrt */
export const bikeRival = (route: readonly number[], i: number): number => Math.round(((bikeBest(route) - BIKE_EDGE) * i) / BIKE_LEN);
export const bikeScore = (lead: number): number => (lead > 0 ? 3 : lead === 0 ? 2 : 1);
export const bikeOpen = (s: GameState): boolean => !!s.bike && s.player >= 0 && !!s.countries[s.player]?.alive && !!s.countries[s.bike.foe]?.alive && !s.exile && !enemiesOf(s, s.player).includes(s.bike.foe);
export function openBike(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'bike'); const kit = (s.bikeKit = s.bikeKit === 0 ? 1 : 0); // Landstraße und Savanne wechseln sich ab
  s.bike = { ...(kit ? { kit } : {}), until: s.day + BIKE_DAYS, foe, seed, paces: [] }; s.bikeNext = s.day + BIKE_GAP + jitter(s, 467, BIKE_SPREAD); s.events.push({ type: 'bike', how: 'start', foe, kit });
}
/** Tempo 0 bis 2 für den nächsten Abschnitt, -1: nur zuschauen */
export function bikeGo(s: GameState, pace: number): boolean {
  if (!bikeOpen(s)) return false;
  const x = s.bike!; if (pace === -1) { delete s.bike; return true; }
  if (pace !== 0 && pace !== 1 && pace !== 2) return false;
  const route = bikeRoute(x.seed); if (!bikeLeg(bikeRun(route, x.paces), route[x.paces.length], pace)) return false;
  x.paces.push(pace); if (x.paces.length < BIKE_LEN) return true;
  const n = bikeScore(bikeRun(route, x.paces).way - bikeRival(route, BIKE_LEN)); delete s.bike; addStab(s, s.player, BIKE_STAB[n]); addRelation(s, s.player, x.foe, BIKE_REL); s.events.push({ type: 'bike', how: 'done', foe: x.foe, n, kit: x.kit }); return true;
}
export function bikeStep(s: GameState): void {
  const p = s.player;
  if (s.bike) { if (!bikeOpen(s) || s.day > s.bike.until) delete s.bike; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.bikeNext ?? BIKE_FIRST) || s.day % 5 !== 1 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'bike')) return;
  const foe = kickFoe(s); if (foe >= 0) openBike(s, foe);
}
