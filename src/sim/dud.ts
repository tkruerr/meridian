// Der Blindgänger (nur Spieler, im Frieden): Im Stadtpark liegt eine alte Bombe mit drei Zündern. Das vergilbte Handbuch gibt Hinweise,
// die zusammen genau einen Draht übrig lassen. Ein falscher Schnitt macht nur Rauch und Schrecken. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Drähte und Hinweise je Zünder */
export const DUD_PLAN = [[4, 2], [5, 3], [6, 3]] as const, DUD_COLORS = 6;
export const DUD_FIRST = 60, DUD_GAP = 440, DUD_SPREAD = 160, DUD_DAYS = 12, DUD_STAB = [1, 1, 2, 4] as const;
export type DudKind = 'not' | 'left' | 'right' | 'near' | 'far' | 'edge' | 'mid';
export interface DudClue { k: DudKind; c: number }
/** wires: Farben von links nach rechts, at: der richtige Platz */
export interface DudFuse { wires: number[]; at: number; clues: DudClue[] }
/** Passt Platz i zum Hinweis? */
export function dudFits(wires: readonly number[], i: number, q: DudClue): boolean {
  const d = i - wires.indexOf(q.c), out = i === 0 || i === wires.length - 1;
  switch (q.k) { case 'not': return d !== 0; case 'left': return d < 0; case 'right': return d > 0; case 'near': return Math.abs(d) === 1; case 'far': return Math.abs(d) !== 1; case 'edge': return out; case 'mid': return !out; }
}
export const dudLeft = (wires: readonly number[], clues: readonly DudClue[]): number[] => wires.map((_, i) => i).filter((i) => clues.every((q) => dudFits(wires, i, q)));
export function dudFuse(seed: number, round: number): DudFuse {
  let z = 0; const [n, m] = DUD_PLAN[round], roll = (k: number): number => { let h = Math.imul(seed + round * 131 + 3, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % k; };
  const pool = Array.from({ length: DUD_COLORS }, (_, i) => i), wires = Array.from({ length: n }, () => pool.splice(roll(pool.length), 1)[0]), at = roll(n);
  const all: DudClue[] = [{ k: 'edge', c: wires[0] }, { k: 'mid', c: wires[0] }]; for (const c of wires) for (const k of ['not', 'left', 'right', 'near', 'far'] as const) all.push({ k, c });
  const ok = all.filter((q) => dudFits(wires, at, q) && !(q.c === wires[at] && q.k === 'far'));
  for (let i = ok.length - 1; i > 0; i--) { const k = roll(i + 1); [ok[i], ok[k]] = [ok[k], ok[i]]; }
  // Alle Kombinationen in gemischter Reihenfolge: möglichst verschiedene Arten von Hinweisen, und jeder wird gebraucht
  for (const mixed of [true, false]) {
    const pick = (from: number, got: DudClue[]): DudClue[] | null => {
      if (got.length === m) return dudLeft(wires, got).length === 1 && got.every((q) => dudLeft(wires, got.filter((x) => x !== q)).length > 1) ? got : null;
      for (let i = from; i < ok.length; i++) { if (mixed && got.some((q) => q.k === ok[i].k)) continue; const r = pick(i + 1, [...got, ok[i]]); if (r) return r; }
      return null;
    }, clues = pick(0, []);
    if (clues) return { wires, at, clues };
  }
  return { wires, at: 0, clues: [{ k: 'edge', c: wires[0] }, { k: 'not', c: wires[n - 1] }] };
}
export const dudScore = (ok: number): number => Math.max(1, ok);
export const dudOpen = (s: GameState): boolean => !!s.dud && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openDud(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'dud'); const kit = (s.dudKit = s.dudKit === 0 ? 1 : 0); // Stadtpark und Museum wechseln sich ab
  s.dud = { ...(kit ? { kit } : {}), until: s.day + DUD_DAYS, seed, round: 0, ok: 0 }; s.dudNext = s.day + DUD_GAP + jitter(s, 461, DUD_SPREAD); s.events.push({ type: 'dud', how: 'start', kit });
}
/** Draht an Platz at durchschneiden, -1: die Feuerwerker machen es allein */
export function dudGo(s: GameState, at: number): boolean {
  if (!dudOpen(s)) return false;
  const x = s.dud!; if (at === -1) { delete s.dud; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= DUD_PLAN[x.round][0]) return false;
  if (dudFuse(x.seed, x.round).at === at) x.ok++;
  if (++x.round < DUD_PLAN.length) return true;
  const n = dudScore(x.ok); delete s.dud; addStab(s, s.player, DUD_STAB[n]); s.events.push({ type: 'dud', how: 'done', n, kit: x.kit }); return true;
}
export function dudStep(s: GameState): void {
  const p = s.player;
  if (s.dud) { if (!dudOpen(s) || s.day > s.dud.until) delete s.dud; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.dudNext ?? DUD_FIRST) || s.day % 5 !== 3 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'dud')) return;
  openDud(s);
}
