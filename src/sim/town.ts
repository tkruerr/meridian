// Stadtplanung (nur Spieler): Nach der Gründung zeichnet der Spieler den Kern der neuen Stadt. Acht Bauten auf neun Felder, auf einem liegt ein Teich.
// Nachbarn freuen oder ärgern sich. Der Plan bleibt an der Stadt gespeichert, ein guter lässt sie schneller wachsen. Ohne Zufallsstrom.

import { asking } from './pace';
import { addStab } from './realm';
import type { GameState, TownJob } from './types';

/** 0 Wohnhäuser, 1 Park, 2 Schule, 3 Markt, 4 Bahnhof, 5 Fabrik, 8 Teich, -1 frei */
export const TOWN_POND = 8, TOWN_PARTS = [0, 0, 0, 1, 2, 3, 4, 5] as const, TOWN_DAYS = 30, TOWN_GROW = [0, 60, 120, 180] as const, TOWN_STAB = [0, 1, 2, 3] as const;
/** Wer sich neben wem freut (+1) oder ärgert (-1); die kleinere Nummer zuerst. */
export const TOWN_LIKES: Record<string, 1 | -1> = { '0-1': 1, '0-2': 1, '0-8': 1, '3-4': 1, '4-5': 1, '0-5': -1, '2-5': -1 };
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b1, 0x9e3779b1) ^ Math.imul(b + 0x4a9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export const townFeel = (a: number, b: number): 0 | 1 | -1 => TOWN_LIKES[`${Math.min(a, b)}-${Math.max(a, b)}`] ?? 0;
/** Alle zwölf Nachbarschaften im Drei-mal-drei-Feld. */
export const TOWN_EDGES: readonly (readonly [number, number])[] = Array.from({ length: 9 }, (_, i) => [...(i % 3 < 2 ? [[i, i + 1] as const] : []), ...(i < 6 ? [[i, i + 3] as const] : [])]).flat();
export const townScore = (cells: readonly number[]): number => TOWN_EDGES.reduce((a, [i, j]) => a + (cells[i] < 0 || cells[j] < 0 ? 0 : townFeel(cells[i], cells[j])), 0);
export const townPond = (seed: number): number => mix(seed, 1) % 9;
/** Reihenfolge, in der die Bauten geliefert werden. */
export function townQueue(seed: number): number[] { const l: number[] = [...TOWN_PARTS]; for (let i = l.length - 1; i > 0; i--) { const j = mix(seed, i + 7) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
const best = new Map<number, number>();
/** Beste erreichbare Wertung, wenn der Teich auf Feld pond liegt. */
export function townBest(pond: number): number {
  const known = best.get(pond); if (known !== undefined) return known;
  const cells = Array<number>(9).fill(-1), left = [3, 1, 1, 1, 1, 1]; let top = -99; cells[pond] = TOWN_POND;
  const go = (i: number, sum: number): void => {
    if (i === 9) { top = Math.max(top, sum); return; }
    const put = (v: number) => { cells[i] = v; go(i + 1, sum + (i % 3 ? townFeel(v, cells[i - 1]) : 0) + (i > 2 ? townFeel(v, cells[i - 3]) : 0)); };
    if (i === pond) { put(TOWN_POND); return; }
    for (let v = 0; v < 6; v++) if (left[v]) { left[v]--; put(v); left[v]++; }
  };
  go(0, 0); best.set(pond, top); return top;
}
export const townLeft = (x: Pick<TownJob, 'seed' | 'cells'>): number[] => townQueue(x.seed).slice(x.cells.filter((v) => v >= 0 && v !== TOWN_POND).length);
export function townStars(cells: readonly number[]): number { const q = townScore(cells) / townBest(cells.indexOf(TOWN_POND)); return q >= 1 ? 3 : q >= 0.75 ? 2 : q >= 0.5 ? 1 : 0; }
const blank = (seed: number): number[] => { const l = Array<number>(9).fill(-1); l[townPond(seed)] = TOWN_POND; return l; };
export const townOpen = (s: GameState): boolean => !!s.town && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.cities?.[s.town.city] && s.owner[s.cities[s.town.city].cell] === s.player;
export function openTown(s: GameState, city: number, seed = s.day * 61 + city + (s.relSeed ?? 0)): void {
  asking(s); s.town = { city, until: s.day + TOWN_DAYS, seed, cells: blank(seed) };
  s.events.push({ type: 'town', how: 'start', city });
}
/** at: Feld 0 bis 8 für den nächsten Bau, -1: den Architekten überlassen, -2: von vorn */
export function townPut(s: GameState, at: number): boolean {
  if (!townOpen(s)) return false;
  const x = s.town!;
  if (at === -1) { delete s.town; return true; }
  if (at === -2) { x.cells = blank(x.seed); return true; }
  if (!Number.isInteger(at) || x.cells[at] !== -1) return false;
  x.cells[at] = townLeft(x)[0]; if (x.cells.includes(-1)) return true;
  const n = townStars(x.cells), c = s.cities![x.city]; delete s.town;
  c.plan = x.cells; if (c.grow !== undefined) c.grow += TOWN_GROW[n];
  addStab(s, s.player, TOWN_STAB[n]); s.events.push({ type: 'town', how: 'done', city: x.city, n });
  return true;
}
export function townStep(s: GameState): void { if (s.town && (!townOpen(s) || s.day > s.town.until)) delete s.town; }
