// Hochwasser (nur Spieler): Fünf Familien sitzen auf ihren Dächern, und ein Rettungsboot holt sie ab. Jedes Dach hält nur noch einige Minuten, jede Fahrt
// kostet welche: Die Reihenfolge entscheidet. Wer zu spät dran ist, wird von Fischern geholt, es kommt also niemand zu Schaden. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { BoatJob, GameState } from './types';

export const BOAT_N = 5, BOAT_SLOTS = 15, BOAT_FIRST = 125, BOAT_GAP = 500, BOAT_SPREAD = 160, BOAT_DAYS = 14, BOAT_STAB = [0, 1, 2, 3] as const, BOAT_MOOD = 4;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5a7, 0x9e3779b1) ^ Math.imul(b + 0x1d3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Platz im Bild (1000 breit): fünf Spalten, drei Reihen, etwas versetzt */
export const boatAt = (k: number): [number, number] => [288 + (k % 5) * 106, 136 + Math.floor(k / 5) * 82 + (k % 2) * 10];
/** Minuten von Platz zu Platz */
export const boatWay = (a: number, b: number): number => { const [x, y] = boatAt(a), [u, v] = boatAt(b); return Math.max(1, Math.round(Math.hypot(x - u, y - v) / 40)); };
type Town = Pick<BoatJob, 'start' | 'at' | 'left'>;
/** So viele Dächer erreicht diese Reihenfolge rechtzeitig. */
export function boatRun(x: Town, order: readonly number[]): number { let pos = x.start, clock = 0, n = 0; for (const i of order) { const c = clock + boatWay(pos, x.at[i]); if (clock > x.left[i]) continue; clock = c; pos = x.at[i]; if (clock <= x.left[i]) n++; } return n; }
const ORDERS: number[][] = []; (function all(l: number[], rest: number[]): void { if (!rest.length) ORDERS.push(l); for (const v of rest) all([...l, v], rest.filter((w) => w !== v)); })([], [0, 1, 2, 3, 4]);
export const boatWays = (x: Town): number => ORDERS.filter((o) => boatRun(x, o) === BOAT_N).length;
/** Immer das nächste offene Dach oder immer das eiligste: beides soll nicht reichen. */
function lazy(x: Town, near: boolean): number { const left = [0, 1, 2, 3, 4], out: number[] = []; let pos = x.start; while (left.length) { const i = [...left].sort((a, b) => (near ? boatWay(pos, x.at[a]) - boatWay(pos, x.at[b]) : x.left[a] - x.left[b]) || a - b)[0]; out.push(i); pos = x.at[i]; left.splice(left.indexOf(i), 1); } return boatRun(x, out); }
export function boatTown(seed: number): Town {
  for (let salt = 0; ; salt++) {
    const k = seed * 13 + salt * 389, l = Array.from({ length: BOAT_SLOTS }, (_, i) => i); for (let i = BOAT_SLOTS - 1; i > 0; i--) { const j = mix(k, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    if (l.slice(0, 1 + BOAT_N).some((a, _i, q) => q.includes(a + 5))) continue; // sonst verdeckt ein Haus die Uhr des anderen
    const x = { start: l[0], at: l.slice(1, 1 + BOAT_N), left: [] as number[] }; let pos = x.start, clock = 0;
    for (let i = 0; i < BOAT_N; i++) { clock += boatWay(pos, x.at[i]); pos = x.at[i]; x.left.push(clock + (mix(k, 40 + i) % 4)); }
    const w = boatWays(x), a = lazy(x, true) < BOAT_N, b = lazy(x, false) < BOAT_N; if (w <= 4 && (a && b || (salt > 300 && (a || b)) || salt > 1500)) { const p = [0, 1, 2, 3, 4].sort((a, b) => x.at[a] - x.at[b]); return { start: x.start, at: p.map((i) => x.at[i]), left: p.map((i) => x.left[i]) }; }
  }
}
export const boatStars = (n: number): number => Math.max(0, n - 2);
export const boatOpen = (s: GameState): boolean => !!s.boat && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openBoat(s: GameState, seed = s.day * 53 + (s.relSeed ?? 0)): void {
  began(s, 'boat'); const q = boatTown(seed), kit = (s.boatKit = s.boatKit === 0 ? 1 : 0); // Hochwasser und Hitzewelle wechseln sich ab
  s.boat = { ...(kit ? { kit } : {}), until: s.day + BOAT_DAYS, ...q, clock: 0, pos: q.start, got: [], gone: [] }; s.boatNext = s.day + BOAT_GAP + jitter(s, 223, BOAT_SPREAD); s.events.push({ type: 'boat', how: 'start', kit });
}
/** at: Haus 0 bis 4; -1: die Feuerwehr machen lassen */
export function boatGo(s: GameState, at: number): boolean {
  if (!boatOpen(s)) return false;
  const x = s.boat!; if (at === -1) { delete s.boat; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= BOAT_N || x.got.includes(at) || x.gone.includes(at)) return false;
  x.clock += boatWay(x.pos, x.at[at]); x.pos = x.at[at]; (x.clock <= x.left[at] ? x.got : x.gone).push(at);
  for (let i = 0; i < BOAT_N; i++) if (x.left[i] < x.clock && !x.got.includes(i) && !x.gone.includes(i)) x.gone.push(i);
  if (x.got.length + x.gone.length < BOAT_N) return true;
  const n = boatStars(x.got.length); delete s.boat; addStab(s, s.player, BOAT_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + BOAT_MOOD);
  s.events.push({ type: 'boat', how: 'done', n, kit: x.kit });
  return true;
}
export function boatStep(s: GameState): void {
  const p = s.player;
  if (s.boat) { if (!boatOpen(s) || s.day > s.boat.until) delete s.boat; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.boatNext ?? BOAT_FIRST) || s.day % 5 !== 2 || !adventure(s, 'boat') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon) return;
  openBoat(s);
}
