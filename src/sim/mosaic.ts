// Das alte Mosaik (nur Spieler, im Frieden): Im Palastkeller kommt ein Bodenbild ans Licht, von dem nur die Zahlen am Rand geblieben sind. Sie sagen, wie viele Steine
// in jeder Reihe und Spalte nebeneinander liegen. Jedes Bild ist allein mit Nachdenken zu lösen. Der Film meldet nur die Fehlgriffe. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const MOSAIC_N = 5, MOSAIC_PICS = 2, MOSAIC_FIRST = 115, MOSAIC_GAP = 540, MOSAIC_SPREAD = 170, MOSAIC_DAYS = 14, MOSAIC_STAB = [0, 1, 2, 4] as const;
export type MosaicId = 'crown' | 'tree' | 'cup' | 'fish' | 'plane' | 'flag' | 'heart' | 'house' | 'anchor' | 'mushroom' | 'umbrella' | 'cat' | 'bell' | 'key' | 'duck' | 'note';
/** Je Bild fünf Zeilen, # ist ein Stein */
export const MOSAICS: Record<MosaicId, string> = {
  crown: '#.#.#/#.#.#/#####/#####/.....', tree: '..#../.###./#####/..#../.###.', cup: '####./#####/####./.##../####.', fish: '...../.##.#/#####/.##.#/.....', plane: '..#../#####/..#../.###./.....', flag: '####./#####/####./#..../#....',
  heart: '.#.#./#####/#####/.###./..#..', house: '..#../.###./#####/.#.#./.###.', anchor: '..#../.###./#.#.#/#.#.#/.###.', mushroom: '.###./#####/#.#.#/..#../.###.', umbrella: '.###./#####/..#../#.#../.##..', cat: '#...#/#####/#.#.#/#####/.###.', bell: '..#../.###./.###./#####/..#..', key: '.##../#..#./.##../..#../..##.', duck: '.##../###../.####/.####/..##.', note: '..##./..#.#/..#../###../###..',
};
const EASY: readonly MosaicId[] = ['crown', 'tree', 'cup', 'fish', 'plane', 'flag'], HARD: readonly MosaicId[] = ['heart', 'house', 'anchor', 'mushroom', 'umbrella', 'cat', 'bell', 'key', 'duck', 'note'];
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x83d, 0x9e3779b1) ^ Math.imul(b + 0x1c7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Erst ein leichtes, dann ein kniffliges Bild */
export const mosaicPics = (seed: number): readonly [MosaicId, MosaicId] => [EASY[mix(seed, 1) % EASY.length], HARD[mix(seed, 2) % HARD.length]];
/** Felder zeilenweise, wahr ist ein Stein */
export const mosaicCells = (id: MosaicId): boolean[] => [...MOSAICS[id].replaceAll('/', '')].map((q) => q === '#');
const runs = (l: boolean[]): number[] => { const r = l.map((v) => (v ? '#' : '.')).join('').split('.').filter(Boolean).map((q) => q.length); return r.length ? r : [0]; };
export const mosaicRow = (cells: readonly boolean[], y: number): number[] => runs(cells.slice(y * MOSAIC_N, (y + 1) * MOSAIC_N));
export const mosaicCol = (cells: readonly boolean[], x: number): number[] => runs(cells.filter((_, i) => i % MOSAIC_N === x));
export const mosaicScore = (oops: number): number => (oops <= 1 ? 3 : oops <= 5 ? 2 : 1);
export const mosaicOpen = (s: GameState): boolean => !!s.mosaic && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMosaic(s: GameState, seed = (s.day * 227 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'mosaic'); const kit = (s.mosaicKit = s.mosaicKit === 0 ? 1 : 0); // Palastkeller und Hochhaus wechseln sich ab
  s.mosaic = { ...(kit ? { kit } : {}), until: s.day + MOSAIC_DAYS, seed }; s.mosaicNext = s.day + MOSAIC_GAP + jitter(s, 571, MOSAIC_SPREAD); s.events.push({ type: 'mosaic', how: 'start', kit });
}
/** oops: Fehlgriffe in beiden Bildern, null abgesagt */
export function mosaicGo(s: GameState, oops: number | null): boolean {
  if (!mosaicOpen(s)) return false; const x = s.mosaic!; if (oops === null) { delete s.mosaic; return true; } if (!Number.isInteger(oops) || oops < 0 || oops > 50) return false;
  const n = (x.done = mosaicScore(oops)); delete s.mosaic; addStab(s, s.player, MOSAIC_STAB[n]); s.events.push({ type: 'mosaic', how: 'done', n, kit: x.kit }); return true;
}
export function mosaicStep(s: GameState): void {
  const p = s.player;
  if (s.mosaic) { if (!mosaicOpen(s) || s.day > s.mosaic.until) delete s.mosaic; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.mosaicNext ?? MOSAIC_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'mosaic')) return;
  openMosaic(s);
}
