// Stau an der Grenze (nur Spieler, im Frieden): Zwischen Lastern und Autos steckt der Krankenwagen fest. Jedes Fahrzeug fährt nur vor und zurück, bis die Ausfahrt rechts frei ist.
// Beim zweiten Mal ist es ein Hafen, und das Rettungsboot muss hinaus. Alle Lagen sind geprüft lösbar, der kürzeste Weg wird ausgerechnet. Der Film meldet nur die Züge. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const GRID_N = 6, GRID_ROUNDS = 2, GRID_FIRST = 125, GRID_GAP = 550, GRID_SPREAD = 170, GRID_DAYS = 14, GRID_STAB = [0, 1, 2, 4] as const;
/** Zeilenweise sechs mal sechs Felder, A steht in der dritten Zeile und muss nach rechts hinaus */
export const GRIDS: readonly (readonly string[])[] = [
  ['E.GGC.EH..C.EHAAJ..FDDJB.F..JB.F.III', 'G.JJH.G..LHFAA.LCFEEKKC.B.....BDD.II', '...B..IIIBEHAAC.EHGLC.FFGLKKK.DD.JJ.', '..EEII..F.D.AAFBD.GGGB....C..H..C..H', '..IDD.FFI.B.AAJ.B.EEJ.CC.G.HH..G....', 'I...BBIHHD.KIAAD.KLLLDG.EFJJG.EF..CC', 'EF..B.EFIIBH..AA.H.....H.GDCCC.GD...', '.FDDJJIF...GIFAA.G.H.BB.EH...CE.KK.C'],
  ['.BBJJD.FF.KD.EAAKD.EIGGG.HICCC.H....', '.JHH...JGDEEAAGDC..FF.C..I.BBB.I....', 'F.I.E.F.IDE..AADE...JG....JGBB.CC.HH', 'FFF.....IGE.AAIGE...IJJ...HHC.BBDDC.', 'FDDD..F...H.AAB.HIG.B..IGJJEEI.CCC..', 'GGG...EE.IIIDAA.LBD.F.LBD.FCHHKKKCJJ', '....BBDD......AA.HEECCCH.GF..H.GFIII', 'JGGG..JFFH.EJAAH.E.DDD.E.CKKII.CBBB.'],
];
/** len Felder lang, down: steht senkrecht; das erste ist der Krankenwagen */
export interface GridCar { len: number; down: boolean }
export interface GridLevel { cars: readonly GridCar[]; start: readonly number[]; best: number }
const step = (q: GridCar): number => (q.down ? GRID_N : 1);
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3b5, 0x9e3779b1) ^ Math.imul(b + 0x2f3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export function gridParse(board: string): Omit<GridLevel, 'best'> {
  const m = new Map<string, number[]>(); [...board].forEach((q, i) => { if (q !== '.') m.set(q, [...(m.get(q) ?? []), i]); }); const l = [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((e) => e[1]);
  return { cars: l.map((q) => ({ len: q.length, down: q[1] - q[0] === GRID_N })), start: l.map((q) => q[0]) };
}
/** Alle Felder (das vorderste oben oder links), auf die Fahrzeug i fahren kann */
export function gridGo(cars: readonly GridCar[], at: readonly number[], i: number): number[] {
  const full = new Set<number>(); cars.forEach((q, k) => { if (k !== i) for (let j = 0; j < q.len; j++) full.add(at[k] + j * step(q)); });
  const q = cars[i], w = step(q), row = q.down ? Math.floor(at[i] / GRID_N) : at[i] % GRID_N, r: number[] = [];
  for (let d = 1; row - d >= 0 && !full.has(at[i] - d * w); d++) r.push(at[i] - d * w);
  for (let d = 1; row + q.len - 1 + d < GRID_N && !full.has(at[i] + (q.len - 1 + d) * w); d++) r.push(at[i] + d * w);
  return r;
}
export const gridFree = (at: readonly number[]): boolean => at[0] === 3 * GRID_N - 2;
/** Wie viele Fahrzeuge zwischen Krankenwagen und Ausfahrt stehen */
export const gridBlock = (cars: readonly GridCar[], at: readonly number[]): number => cars.filter((q, i) => i > 0 && Array.from({ length: q.len }, (_, j) => at[i] + j * step(q)).some((c) => Math.floor(c / GRID_N) === 2 && c > at[0])).length;
const key = (at: readonly number[]): string => String.fromCharCode(...at.map((q) => 48 + q)), maps = new Map<string, Map<string, number>>();
/** Zu jeder erreichbaren Lage: wie viele Züge es noch mindestens sind. Einmal je Brett ausgerechnet */
function reach(board: string): Map<string, number> {
  const had = maps.get(board); if (had) return had; const { cars, start } = gridParse(board), all = [start], idx = new Map([[key(start), 0]]), next: number[][] = [];
  for (let i = 0; i < all.length; i++) { const e: number[] = []; cars.forEach((_, k) => { for (const to of gridGo(cars, all[i], k)) { const q = all[i].slice(); q[k] = to; const id = key(q); let j = idx.get(id); if (j === undefined) { j = all.length; idx.set(id, j); all.push(q); } e.push(j); } }); next.push(e); }
  const far: number[] = all.map((q) => (gridFree(q) ? 0 : -1)); let wave = far.flatMap((v, i) => (v ? [] : [i])); while (wave.length) { const n: number[] = []; for (const i of wave) for (const j of next[i]) if (far[j] < 0) { far[j] = far[i] + 1; n.push(j); } wave = n; }
  const r = new Map([...idx].map(([id, i]) => [id, far[i]])); if (maps.size > 3) maps.clear(); maps.set(board, r); return r;
}
export const gridBoard = (seed: number, round: number): string => GRIDS[round][mix(seed, round) % GRIDS[round].length];
export function gridLevel(board: string): GridLevel { const l = gridParse(board); return { ...l, best: reach(board).get(key(l.start)) ?? 0 }; }
/** Ein guter nächster Zug: Fahrzeug und Ziel */
export function gridTip(board: string, at: readonly number[]): readonly [number, number] | null {
  const m = reach(board), { cars } = gridParse(board), now = m.get(key(at)) ?? 0; if (!now) return null;
  for (let i = 0; i < cars.length; i++) for (const to of gridGo(cars, at, i)) { const q = at.slice(); q[i] = to; if (m.get(key(q)) === now - 1) return [i, to]; } return null;
}
/** Danach dirigiert der Schupo alle beiseite */
export const gridMax = (best: number): number => best + 16;
/** over: Züge über dem kürzesten Weg, beide Runden zusammen; jam: so oft musste der Schupo helfen */
export const gridScore = (over: number, jam: number): number => (jam ? 1 : over <= 4 ? 3 : over <= 12 ? 2 : 1);
export const gridOpen = (s: GameState): boolean => !!s.gridlock && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openGridlock(s: GameState, seed = (s.day * 233 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'gridlock'); const kit = (s.gridlockKit = s.gridlockKit === 0 ? 1 : 0); // Grenze und Hafen wechseln sich ab
  s.gridlock = { ...(kit ? { kit } : {}), until: s.day + GRID_DAYS, seed }; s.gridlockNext = s.day + GRID_GAP + jitter(s, 577, GRID_SPREAD); s.events.push({ type: 'gridlock', how: 'start', kit });
}
/** over: Züge über dem kürzesten Weg, null abgesagt */
export function gridlockGo(s: GameState, over: number | null, jam = 0): boolean {
  if (!gridOpen(s)) return false; const x = s.gridlock!; if (over === null) { delete s.gridlock; return true; } if (!Number.isInteger(over) || over < 0 || over > 99 || !Number.isInteger(jam) || jam < 0 || jam > GRID_ROUNDS) return false;
  const n = (x.done = gridScore(over, jam)); delete s.gridlock; addStab(s, s.player, GRID_STAB[n]); s.events.push({ type: 'gridlock', how: 'done', n, kit: x.kit }); return true;
}
export function gridlockStep(s: GameState): void {
  const p = s.player;
  if (s.gridlock) { if (!gridOpen(s) || s.day > s.gridlock.until) delete s.gridlock; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.gridlockNext ?? GRID_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'gridlock')) return;
  openGridlock(s);
}
