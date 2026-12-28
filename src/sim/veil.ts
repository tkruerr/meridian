// Tarnnetze (nur Spieler, nur im Krieg): Ein feindliches Aufklärungsflugzeug ist unterwegs. Für drei Fahrzeuge sucht man das Netz,
// das in Muster und Farben zum Boden passt. Ohne Zufallsstrom.

import { enemiesOf } from './state';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const VEIL_ROUNDS = 3, VEIL_NETS = 4, VEIL_SHAPES = 3, VEIL_FIRST = 60, VEIL_GAP = 420, VEIL_SPREAD = 140, VEIL_DAYS = 8, VEIL_STAB = [0, 1, 2, 3] as const;
/** Muster (0 Flecken, 1 Streifen, 2 Scherben) und drei Farben aus einer Palette von zehn */
export interface VeilNet { shape: number; col: readonly [number, number, number] }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4c5, 0x9e3779b1) ^ Math.imul(b + 0x17b, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Böden: Waldrand, Steppe, Schnee, Trümmer, Heide */
export const VEIL_LANDS: readonly VeilNet[] = [{ shape: 0, col: [0, 1, 2] }, { shape: 1, col: [3, 4, 2] }, { shape: 0, col: [5, 6, 7] }, { shape: 2, col: [6, 7, 8] }, { shape: 1, col: [9, 1, 4] }];
/** Ähnliche Farben, mit denen sich die falschen Netze verraten: Grün, Hellgrün, Braun, Sand, Ocker, Weiß, Hellgrau, Dunkelgrau, Ziegel, Violett */
const ALIKE = [1, 0, 8, 4, 3, 6, 5, 2, 9, 8] as const;
export const veilLand = (seed: number, round: number): number => { const l = VEIL_LANDS.map((_, i) => i).sort((a, b) => mix(seed, a) - mix(seed, b)); return l[round]; };
const same = (a: VeilNet, b: VeilNet): boolean => a.shape === b.shape && [...a.col].sort().join() === [...b.col].sort().join();
/** Vier Netze, genau eins passt. Zuerst sind die falschen ganz anders, später weicht nur eine Farbe oder nur das Muster ab. */
export function veilNets(seed: number, round: number): { nets: VeilNet[]; ok: number } {
  const own = veilLand(seed, round), land = VEIL_LANDS[own], nets: VeilNet[] = [land], add = (n: VeilNet): void => { if (nets.length < VEIL_NETS && new Set(n.col).size === 3 && !nets.some((x) => same(x, n))) nets.push(n); };
  const far = VEIL_LANDS.map((_, i) => i).filter((i) => i !== own).sort((a, b) => mix(seed + 5, a) - mix(seed + 5, b)), swap = (i: number): VeilNet => { const col = [...land.col] as [number, number, number]; let c: number = ALIKE[col[i]]; while (col.includes(c)) c = (c + 1) % 10; col[i] = c; return { shape: land.shape, col }; };
  const near = [0, 1, 2].sort((a, b) => mix(seed + 9, a) - mix(seed + 9, b));
  if (round > 0) add(swap(near[0])); if (round > 0) add({ shape: (land.shape + 1 + (mix(seed, 77) % 2)) % VEIL_SHAPES, col: land.col }); if (round > 1) add(swap(near[1])); for (const i of far) add(VEIL_LANDS[i]);
  const list = nets.map((n, i) => ({ n, i, k: mix(seed + round * 19, i + 40) })).sort((a, b) => a.k - b.k);
  return { nets: list.map((x) => x.n), ok: list.findIndex((x) => x.i === 0) };
}
export const veilOpen = (s: GameState): boolean => !!s.veil && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openVeil(s: GameState, foe: number, seed = s.day * 89 + (s.relSeed ?? 0)): void {
  began(s, 'veil'); const kit = (s.veilKit = s.veilKit === 0 ? 1 : 0); // Netze und Chamäleons wechseln sich ab
  s.veil = { ...(kit ? { kit } : {}), until: s.day + VEIL_DAYS, seed, foe, picks: [] }; s.veilNext = s.day + VEIL_GAP + jitter(s, 271, VEIL_SPREAD); s.events.push({ type: 'veil', how: 'start', foe, kit });
}
/** pick: Nummer des Netzes; -1: den Trupp allein machen lassen */
export function veilGo(s: GameState, pick: number): boolean {
  if (!veilOpen(s)) return false;
  const x = s.veil!; if (pick === -1) { delete s.veil; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick >= VEIL_NETS) return false;
  x.picks.push(pick); if (x.picks.length < VEIL_ROUNDS) return true;
  const n = x.picks.filter((v, i) => v === veilNets(x.seed, i).ok).length; delete s.veil; addStab(s, s.player, VEIL_STAB[n]); s.events.push({ type: 'veil', how: 'done', foe: x.foe, n, kit: x.kit });
  return true;
}
export function veilStep(s: GameState): void {
  const p = s.player;
  if (s.veil) { if (!veilOpen(s) || s.day > s.veil.until || !enemiesOf(s, p).length) delete s.veil; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.veilNext ?? VEIL_FIRST) || s.day % 5 !== 2 || s.dilemma || s.summit || s.showdown || s.speech || s.clash) return;
  const foe = enemiesOf(s, p).find((c) => s.stats[p].neighbors.includes(c)); if (foe === undefined || !adventure(s, 'veil')) return;
  openVeil(s, foe);
}
