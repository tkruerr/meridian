// Brot für alle (nur Spieler, im Krieg): Nach dem Angriff warten die Leute im Dorf auf Brot. Der Lieferwagen soll an jedem Haus genau einmal vorbeikommen,
// denn die Straßen sind nach ihm wieder voller Schutt. Umkehren geht nur ein paar Mal. Jede Route geht auf. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Je Dorf: Breite, Höhe, Häuser samt Startfeld */
export const LOAF_TOWNS = [[4, 3, 10], [5, 4, 16]] as const, LOAF_ROUNDS = 2, LOAF_BACKS = 6, LOAF_FINE = 1;
export const LOAF_WAR = 10, LOAF_GAP = 420, LOAF_SPREAD = 160, LOAF_DAYS = 12, LOAF_STAB = [1, 1, 2, 4] as const;
export interface LoafTown { w: number; h: number; start: number; homes: number[]; way: number[] }
const near = (w: number, h: number, c: number): number[] => { const x = c % w, y = Math.floor(c / w); return [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, y > 0 ? c - w : -1, y < h - 1 ? c + w : -1].filter((n) => n >= 0); };
const made = new Map<string, LoafTown>();
/** Ein Dorf aus einer zufälligen Fahrt: Was sie nicht berührt, ist Schutt */
export function loafTown(seed: number, round: number): LoafTown {
  const id = `${seed}.${round}`, old = made.get(id); if (old) return old;
  const [w, h, len] = LOAF_TOWNS[round]; let z = 0;
  const rnd = (m: number): number => { let q = Math.imul(seed + 41 * round + 7, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); q = Math.imul(q ^ (q >>> 15), 0xc2b2ae35); return ((q ^ (q >>> 13)) >>> 0) % m; };
  for (;;) {
    const way = [rnd(w * h)]; for (;;) { const next = near(w, h, way[way.length - 1]).filter((c) => !way.includes(c)); if (!next.length || way.length === len) break; way.push(next[rnd(next.length)]); }
    if (way.length < len) continue;
    const town = { w, h, start: way[0], homes: way.slice(1).sort((a, b) => a - b), way }; if (made.size > 20) made.clear(); made.set(id, town); return town;
  }
}
/** Diese Felder kann der Wagen jetzt anfahren, geradeaus auch mehrere auf einmal */
export function loafNext(g: LoafTown, path: readonly number[]): number[] {
  const at = path[path.length - 1], out: number[] = [];
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (let x = (at % g.w) + dx, y = Math.floor(at / g.w) + dy; x >= 0 && y >= 0 && x < g.w && y < g.h; x += dx, y += dy) { const c = y * g.w + x; if (!g.homes.includes(c) || path.includes(c)) break; out.push(c); }
  return out;
}
/** Der Weg danach: weiter geradeaus oder zurück auf ein schon befahrenes Feld; null, wenn es nicht geht */
export function loafDrive(g: LoafTown, path: readonly number[], cell: number): number[] | null {
  const i = path.indexOf(cell); if (i >= 0) return i < path.length - 1 ? path.slice(0, i + 1) : null;
  if (!loafNext(g, path).includes(cell)) return null;
  const at = path[path.length - 1], step = Math.floor(at / g.w) === Math.floor(cell / g.w) ? Math.sign(cell - at) : Math.sign(cell - at) * g.w, out = [...path]; for (let c = at; c !== cell;) out.push((c += step)); return out;
}
/** Rat: das nächste Feld, von dem aus noch jedes Haus erreichbar ist; -1, wenn es so nicht mehr aufgeht */
export function loafTip(g: LoafTown, path: readonly number[]): number {
  const go = (p: number[]): boolean => loafAll(g, p) || steps(p).some((c) => go([...p, c])), steps = (p: readonly number[]): number[] => near(g.w, g.h, p[p.length - 1]).filter((c) => g.homes.includes(c) && !p.includes(c));
  return steps(path).find((c) => go([...path, c])) ?? -1;
}
/** Rat in der Sackgasse: so viele Häuser zurück, bis es wieder aufgeht */
export function loafUndo(g: LoafTown, path: readonly number[]): number { let n = 0; while (n < path.length - 1 && loafTip(g, path.slice(0, path.length - n)) < 0) n++; return n; }
export const loafAll = (g: LoafTown, path: readonly number[]): boolean => path.length > g.homes.length;
/** Es geht nicht weiter, und umkehren ist auch nicht mehr drin */
export const loafStuck = (g: LoafTown, path: readonly number[], backs: number): boolean => !loafAll(g, path) && backs >= LOAF_BACKS && !loafNext(g, path).length;
export const loafScore = (towns: number, backs: number): number => (towns < LOAF_ROUNDS ? 1 : backs <= LOAF_FINE ? 3 : 2);
export const loafOpen = (s: GameState): boolean => !!s.loaf && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openLoaf(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'loaf'); const kit = (s.loafKit = s.loafKit === 0 ? 1 : 0); // Brot und Schulhof wechseln sich ab
  s.loaf = { ...(kit ? { kit } : {}), until: s.day + LOAF_DAYS, seed, round: 0, path: [loafTown(seed, 0).start], backs: 0 }; s.loafNext = s.day + LOAF_GAP + jitter(s, 473, LOAF_SPREAD); s.events.push({ type: 'loaf', how: 'start', kit });
}
/** Feld, zu dem der Wagen fährt, -1: die Nachbarn machen lassen */
export function loafGo(s: GameState, cell: number): boolean {
  if (!loafOpen(s)) return false;
  const x = s.loaf!; if (cell === -1) { delete s.loaf; return true; }
  const g = loafTown(x.seed, x.round), to = loafDrive(g, x.path, cell), back = !!to && to.length < x.path.length; if (!to || (back && x.backs >= LOAF_BACKS)) return false;
  x.path = to; if (back) x.backs++;
  const all = loafAll(g, to); if (!all && !loafStuck(g, to, x.backs)) return true;
  if (all) { x.round++; if (x.round < LOAF_ROUNDS) { x.path = [loafTown(x.seed, x.round).start]; return true; } }
  const n = loafScore(x.round, x.backs); delete s.loaf; addStab(s, s.player, LOAF_STAB[n]); s.events.push({ type: 'loaf', how: 'done', n, kit: x.kit }); return true;
}
export function loafStep(s: GameState): void {
  const p = s.player;
  if (s.loaf) { if (!loafOpen(s) || s.day > s.loaf.until) delete s.loaf; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.loafNext ?? 0) || s.day % 5 !== 0 || !enemiesOf(s, p).length || !s.wars.some((w) => (w.a === p || w.b === p) && s.day - w.start >= LOAF_WAR) || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need || s.coup?.night || !adventure(s, 'loaf')) return;
  openLoaf(s);
}
