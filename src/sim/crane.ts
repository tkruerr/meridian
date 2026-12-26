// Schlussstein (nur Spieler): Ist ein Weltwunder fertig, fehlt noch das Denkmal am Eingang. Fünf Steine hängen nacheinander am Kran und schwingen;
// was übersteht, bricht ab. Je breiter die Spitze, desto größer der Jubel. Das Wunder selbst steht in jedem Fall. Ohne Zufallsstrom.

import { asking } from './pace';
import { addStab } from './realm';
import type { CraneJob, GameState } from './types';

export const CRANE_ROWS = 5, CRANE_WIDE = 200, CRANE_SWING = 170, CRANE_SNAP = 12, CRANE_MISSES = 3, CRANE_DAYS = 12, CRANE_STAB = [0, 1, 2, 3] as const;
export const craneOpen = (s: GameState): boolean => !!s.crane && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Lage und Breite des obersten Steins; ganz unten der Sockel. */
export const craneTop = (x: Pick<CraneJob, 'rows'>): readonly [number, number] => x.rows.at(-1) ?? [0, CRANE_WIDE];
export const craneStars = (x: Pick<CraneJob, 'rows' | 'miss'>): number => { if (x.miss >= CRANE_MISSES) return 0; const w = craneTop(x)[1] / CRANE_WIDE; return Math.max(1, (w >= 0.75 ? 3 : w >= 0.45 ? 2 : 1) - x.miss); };
export function openCrane(s: GameState, id: string): void {
  asking(s); s.crane = { until: s.day + CRANE_DAYS, id, rows: [], miss: 0 };
  s.events.push({ type: 'crane', how: 'start', wonder: id });
}
/** at: Lage des Steins beim Loslassen, von der Mitte gemessen; null: den Kranführer machen lassen */
export function craneDrop(s: GameState, at: number | null): boolean {
  if (!craneOpen(s)) return false;
  const x = s.crane!;
  if (at === null) { delete s.crane; return true; }
  if (!Number.isInteger(at) || Math.abs(at) > CRANE_SWING) return false;
  const [cx, w] = craneTop(x), d = at - cx;
  if (Math.abs(d) <= CRANE_SNAP) x.rows.push([cx, w]); // sitzt genau
  else if (Math.abs(d) < w - 6) x.rows.push([Math.round(cx + d / 2), w - Math.abs(d)]);
  else x.miss++;
  if (x.rows.length >= CRANE_ROWS || x.miss >= CRANE_MISSES) { const n = craneStars(x); delete s.crane; addStab(s, s.player, CRANE_STAB[n]); s.events.push({ type: 'crane', how: 'done', wonder: x.id, n }); }
  return true;
}
export function craneStep(s: GameState): void { if (s.crane && (!craneOpen(s) || s.day > s.crane.until)) delete s.crane; }
