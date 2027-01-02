// Kunstschätze retten (nur Spieler): In der eroberten Hauptstadt ist das Museumsdach undicht, und es gibt nur einen Lastwagen. Acht Stücke, elf Plätze:
// Der Spieler belädt ihn so, dass den Menschen dort möglichst viel erhalten bleibt. Alles kommt später zurück. Ohne Zufallsstrom.

import { addRelation, addThreat } from './diplomacy';
import { asking, quiet } from './pace';
import { addStab } from './realm';
import type { GameState, MuseumJob } from './types';

export const MUSEUM_N = 8, MUSEUM_ROOM = 11, MUSEUM_WAIT = 5, MUSEUM_LATEST = 20, MUSEUM_DAYS = 14, MUSEUM_GAP = 200, MUSEUM_STAB = [0, 1, 2, 3] as const, MUSEUM_REL = [3, 6, 9, 14] as const, MUSEUM_THREAT = [0, 1, 2, 4] as const;
/** Plätze je Stück: Statue, Gemälde, Vase, Saurier, Flügel, Krone, Globus, Bücher */
export const MUSEUM_SIZE = [4, 2, 1, 5, 4, 1, 2, 3] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2c9, 0x9e3779b1) ^ Math.imul(b + 0x8f3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const sum = (l: readonly number[], pack: number): number => l.reduce((a, v, i) => a + (pack >> i & 1 ? v : 0), 0);
export const museumRoom = (pack: number): number => sum(MUSEUM_SIZE, pack);
const fits = Array.from({ length: 1 << MUSEUM_N }, (_, i) => i).filter((i) => museumRoom(i) <= MUSEUM_ROOM);
export const museumWorth = (hearts: readonly number[], pack: number): number => sum(hearts, pack);
export const museumBest = (hearts: readonly number[]): number => fits.reduce((a, p) => Math.max(a, museumWorth(hearts, p)), 0);
/** Wer nur nach den meisten Herzen greift, kommt nicht auf das Beste. */
function grab(hearts: readonly number[]): number {
  let pack = 0; for (const i of hearts.map((_, k) => k).sort((a, b) => hearts[b] - hearts[a] || a - b)) if (museumRoom(pack | 1 << i) <= MUSEUM_ROOM) pack |= 1 << i;
  return museumWorth(hearts, pack);
}
/** Herzen je Stück, 1 bis 9. */
export function museumHearts(seed: number): number[] {
  let l: number[] = [];
  for (let k = 0; k < 60; k++) { l = MUSEUM_SIZE.map((n, i) => Math.max(1, Math.min(9, n + (mix(seed + k * 131, i) % 5)))); if (grab(l) < museumBest(l) * 0.95) break; }
  return l;
}
export function museumStars(hearts: readonly number[], pack: number): number { const q = museumWorth(hearts, pack) / museumBest(hearts); return q >= 1 ? 3 : q >= 0.88 ? 2 : q >= 0.6 ? 1 : 0; }
const holds = (s: GameState, x: MuseumJob): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[x.foe]?.alive && s.owner[s.cities![x.city].cell] === s.player;
export const museumOpen = (s: GameState): boolean => !!s.museum?.until && !!s.cities && holds(s, s.museum);
/** Aus noteCapture: Eine feindliche Hauptstadt ist gefallen. */
export function noteMuseum(s: GameState, city: number, foe: number): void {
  if (s.museum || s.day < (s.museumNext ?? 0)) return;
  s.museum = { city, foe, from: s.day + MUSEUM_WAIT, seed: s.day * 59 + city + (s.relSeed ?? 0) };
}
export function openMuseum(s: GameState): void {
  const x = s.museum!, kit = (s.museumKit = s.museumKit === 0 ? 1 : 0); if (kit) x.kit = kit; asking(s); // Museum und Zoo wechseln sich ab
  x.until = s.day + MUSEUM_DAYS; s.museumNext = s.day + MUSEUM_GAP;
  s.events.push({ type: 'museum', how: 'start', foe: x.foe, city: x.city, kit });
}
/** pack: ein Bit je Stück; -1: anderen überlassen */
export function museumPack(s: GameState, pack: number): boolean {
  if (!museumOpen(s)) return false;
  const x = s.museum!;
  if (pack === -1) { delete s.museum; return true; }
  if (!Number.isInteger(pack) || pack < 1 || pack >= 1 << MUSEUM_N || museumRoom(pack) > MUSEUM_ROOM) return false;
  const n = museumStars(museumHearts(x.seed), pack); delete s.museum;
  addStab(s, s.player, MUSEUM_STAB[n]); addRelation(s, s.player, x.foe, MUSEUM_REL[n]); addThreat(s, s.player, -MUSEUM_THREAT[n]); s.events.push({ type: 'museum', how: 'done', foe: x.foe, city: x.city, n, kit: x.kit });
  return true;
}
export function museumStep(s: GameState): void {
  const x = s.museum; if (!x) return;
  if (!s.cities || !holds(s, x) || (x.until !== undefined ? s.day > x.until : s.day > x.from + MUSEUM_LATEST)) { delete s.museum; return; }
  if (x.until === undefined && s.day >= x.from && quiet(s)) openMuseum(s);
}
