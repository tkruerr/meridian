// Der Tierturm (nur Spieler, im Frieden): Im Zirkus sollen die Tiere einen Turm bauen. Jedes wiegt etwas und trägt nur eine bestimmte Last, und stark ist
// nicht immer, wer groß ist. Der Spieler stellt sie von unten nach oben auf. Trägt eines zu viel, purzeln alle ins Heu. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Elefant, Bär, Ziege, Hund, Katze, Hahn */
export const CIRCUS_WEIGHT = [9, 7, 5, 4, 3, 1] as const;
/** Je Turm: Tiere und wie viele Reihenfolgen höchstens halten */
export const CIRCUS_TOWERS = [[4, 3], [5, 5]] as const, CIRCUS_ROUNDS = 2, CIRCUS_FALLS = 3;
export const CIRCUS_FIRST = 45, CIRCUS_GAP = 440, CIRCUS_SPREAD = 160, CIRCUS_DAYS = 12, CIRCUS_STAB = [1, 1, 2, 4] as const;
export interface CircusBeast { kind: number; weight: number; power: number }
/** So viel kann jedes Tier im Turm noch tragen, von unten nach oben */
export const circusLeft = (cast: readonly CircusBeast[], order: readonly number[]): number[] => order.map((b, i) => cast[b].power - order.slice(i + 1).reduce((n, q) => n + cast[q].weight, 0));
export const circusHolds = (cast: readonly CircusBeast[], order: readonly number[]): boolean => circusLeft(cast, order).every((n) => n >= 0);
/** Alle Reihenfolgen von unten nach oben, die halten */
export function circusWays(cast: readonly CircusBeast[], order: readonly number[] = []): number[][] {
  if (!circusHolds(cast, order)) return [];
  return order.length === cast.length ? [[...order]] : cast.flatMap((_, i) => (order.includes(i) ? [] : circusWays(cast, [...order, i])));
}
const made = new Map<string, CircusBeast[]>();
export function circusCast(seed: number, round: number): CircusBeast[] {
  const id = `${seed}.${round}`, old = made.get(id); if (old) return old;
  const [n, ways] = CIRCUS_TOWERS[round]; let z = 0;
  const rnd = (m: number): number => { let h = Math.imul(seed + 37 * round + 3, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % m; };
  const mix = (l: number[]): number[] => { for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  for (let k = 0; ; k++) {
    const tower = mix(CIRCUS_WEIGHT.map((_, i) => i)).slice(0, n); let load = 0; const cast: CircusBeast[] = [];
    for (const kind of [...tower].reverse()) { cast.push({ kind, weight: CIRCUS_WEIGHT[kind], power: load + (load ? rnd(2) : rnd(5)) }); load += CIRCUS_WEIGHT[kind]; }
    cast.sort((a, b) => a.kind - b.kind); const big = cast.map((_, i) => i), strong = [...big].sort((a, b) => cast[b].power - cast[a].power || a - b);
    if (k > 300 || (circusWays(cast).length <= ways && !circusHolds(cast, big) && (round === 0 || !circusHolds(cast, strong)))) { if (made.size > 20) made.clear(); made.set(id, cast); return cast; }
  }
}
export const circusScore = (falls: number): number => (falls ? (falls < CIRCUS_FALLS ? 2 : 1) : 3);
export const circusOpen = (s: GameState): boolean => !!s.circus && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCircus(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'circus'); const kit = (s.circusKit = s.circusKit === 0 ? 1 : 0); // Zirkus und Palastküche wechseln sich ab
  s.circus = { ...(kit ? { kit } : {}), until: s.day + CIRCUS_DAYS, seed, round: 0, order: [], falls: 0 }; s.circusNext = s.day + CIRCUS_GAP + jitter(s, 471, CIRCUS_SPREAD); s.events.push({ type: 'circus', how: 'start', kit });
}
/** Das nächste Tier von unten nach oben, -1: nur zuschauen */
export function circusGo(s: GameState, beast: number): boolean {
  if (!circusOpen(s)) return false;
  const x = s.circus!; if (beast === -1) { delete s.circus; return true; }
  const cast = circusCast(x.seed, x.round); if (!Number.isInteger(beast) || !cast[beast] || x.order.includes(beast)) return false;
  x.order.push(beast); if (!circusHolds(cast, x.order)) { x.order = []; x.falls++; } else if (x.order.length === cast.length) { x.order = []; x.round++; }
  if (x.falls < CIRCUS_FALLS && x.round < CIRCUS_ROUNDS) return true;
  const n = circusScore(x.falls); delete s.circus; addStab(s, s.player, CIRCUS_STAB[n]); s.events.push({ type: 'circus', how: 'done', n, kit: x.kit }); return true;
}
export function circusStep(s: GameState): void {
  const p = s.player;
  if (s.circus) { if (!circusOpen(s) || s.day > s.circus.until) delete s.circus; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.circusNext ?? CIRCUS_FIRST) || s.day % 5 !== 2 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'circus')) return;
  openCircus(s);
}
