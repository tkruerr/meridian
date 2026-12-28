// Bautrupps: Für Gold wirbt ein Land dauerhaft bis zu vier weitere Trupps an, jeder schafft eine Baustelle mehr. Jeder kostet
// mehr als der vorige. Lohnt sich, wenn in allen Städten schon gebaut wird und noch viel zu tun ist. Ohne Zufallsstrom.

import { buildJobs, buildSlots, citiesOf, harborCell, MAX_LEVEL } from './cities';
import type { GameState } from './types';

export const CREW_MAX = 4, CREW_COST = 15; // Tage Einkommen für den ersten Trupp, je weiterem Trupp ebenso viel mehr
export const CREW_WORK = 6; // so viele offene Ausbaustufen je Baustelle sollten es sein, damit sich ein Trupp noch lohnt
export const CREW_IDLE = 120; // so viele Tage Einkommen müssen danach noch in der Kasse liegen: Ein Ausbau zahlt sich erst nach Jahren aus, knappes Gold ist woanders besser angelegt
export const crewsOf = (s: GameState, c: number): number => s.countries[c].crews ?? 0;
export const crewCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * CREW_COST * (1 + crewsOf(s, c));
export type CrewBlock = '' | 'full' | 'towns' | 'gold';
/** Warum gerade kein Trupp angeworben werden kann. towns: Mehr Baustellen als Städte nützen nichts. */
export function crewBlock(s: GameState, c: number): CrewBlock {
  if (crewsOf(s, c) >= CREW_MAX) return 'full';
  if (!s.cities || buildSlots(s, c) >= (s.stats[c].cityCount ?? 0)) return 'towns';
  return s.countries[c].treasury < crewCost(s, c) ? 'gold' : '';
}
export function hireCrew(s: GameState, c: number): boolean {
  if (crewBlock(s, c) !== '') return false;
  const k = s.countries[c];
  k.treasury -= crewCost(s, c);
  k.crews = crewsOf(s, c) + 1;
  return true;
}
/** Lohnt sich ein weiterer Trupp? Nur wenn alle Baustellen belegt sind, noch viel offen ist und sonst Gold ungenutzt herumläge. */
export function crewCounsel(s: GameState, c: number): number | null {
  if (crewBlock(s, c) !== '' || buildJobs(s, c) < buildSlots(s, c)) return null;
  const cost = crewCost(s, c), k = s.countries[c];
  if (k.treasury < cost + CREW_IDLE * Math.max(0.05, s.stats[c].income)) return null;
  let open = 0;
  for (const i of citiesOf(s, c)) {
    const b = s.cities![i].b;
    for (const x of ['factory', 'university', 'barracks'] as const) open += MAX_LEVEL - (b[x] ?? 0);
    if (harborCell(s, i) >= 0) open += MAX_LEVEL - (b.port ?? 0);
  }
  return open >= CREW_WORK * (buildSlots(s, c) + 1) ? cost : null;
}
