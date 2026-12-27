// Limonadenstand (nur Spieler): Einmal im Sommer hilft der Spieler Kindern am Strand. Vier Sorten Limonade liegen in Schichten durcheinander, und durch
// Umgießen soll am Ende in jedem Glas nur eine Sorte sein. Jede Mischung ist gelöst geprüft. Ohne Zufallsstrom.

import { ASK_GAPS, asking, festive, grim, rate } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SODA_KINDS = 4, SODA_FILL = 3, SODA_GLASS = 6, SODA_DAYS = 12, SODA_FIRST = 30, SODA_LOW = 7, SODA_MAX = 24;
/** Lohn; so viele Züge über dem kürzesten Weg sind für drei und zwei Sterne erlaubt */
export const SODA_STAB = [0, 1, 2, 3] as const, SODA_OVER = [99, 99, 5, 2] as const;
export type SodaGlasses = number[][]; // je Glas die Schichten von unten nach oben
const free = (g: readonly number[]): number => SODA_FILL - g.length;
/** Wie viele Schichten beim Gießen von a nach b wandern; 0: geht nicht */
export function sodaFlow(l: SodaGlasses, a: number, b: number): number {
  const p = l[a], q = l[b]; if (!p || !q || a === b || !p.length || !free(q)) return 0; const k = p[p.length - 1]; if (q.length && q[q.length - 1] !== k) return 0;
  let n = 0; while (n < p.length && p[p.length - 1 - n] === k) n++; return Math.min(n, free(q));
}
export function sodaPour(l: SodaGlasses, a: number, b: number): SodaGlasses { const n = sodaFlow(l, a, b); return l.map((g, i) => (i === a ? g.slice(0, g.length - n) : i === b ? [...g, ...l[a].slice(l[a].length - n)] : [...g])); }
export const sodaDone = (l: SodaGlasses): boolean => l.every((g) => !g.length || (g.length === SODA_FILL && g.every((k) => k === g[0])));
/** Kürzeste Zahl an Zügen, -1: unlösbar. Gläser sind austauschbar, deshalb zählt jede Anordnung nur einmal. */
export function sodaBest(start: SodaGlasses): number {
  const key = (l: SodaGlasses): string => l.map((g) => g.join('')).sort().join('|'), seen = new Set([key(start)]); let edge = [start];
  for (let d = 0; edge.length; d++) { const next: SodaGlasses[] = []; for (const l of edge) { if (sodaDone(l)) return d; for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) { if (!sodaFlow(l, a, b)) continue; const m = sodaPour(l, a, b), k = key(m); if (!seen.has(k)) { seen.add(k); next.push(m); } } } edge = next; }
  return -1;
}
/** Der nächste Zug auf dem kürzesten Weg; null: von hier aus nicht mehr zu schaffen */
export function sodaTip(start: SodaGlasses): [number, number] | null {
  const key = (l: SodaGlasses): string => l.map((g) => g.join('')).sort().join('|'), seen = new Set([key(start)]); let edge: { l: SodaGlasses; by: [number, number] | null }[] = [{ l: start, by: null }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { l, by } of edge) for (let a = 0; a < l.length; a++) for (let b = 0; b < l.length; b++) {
      if (!sodaFlow(l, a, b)) continue; const m = sodaPour(l, a, b), k = key(m), at = by ?? ([a, b] as [number, number]); if (seen.has(k)) continue;
      if (sodaDone(m)) return at; seen.add(k); next.push({ l: m, by: at });
    }
    edge = next;
  }
  return null;
}
const memo = new Map<number, { start: SodaGlasses; best: number }>();
/** Ausgangslage: gut gemischt, kein Glas schon fertig, mindestens SODA_LOW Züge */
export function sodaStart(seed: number): { start: SodaGlasses; best: number } {
  const old = memo.get(seed); if (old) return old;
  let h = (Math.imul(seed + 53, 0x9e3779b1) ^ 0x2545f491) >>> 0; const roll = (n: number): number => { h = (Math.imul(h ^ (h >>> 15), 0x85ebca77) + 0x6d2b79f5) >>> 0; return (h >>> 9) % n; };
  for (let k = 0; ; k++) {
    const all = Array.from({ length: SODA_KINDS * SODA_FILL }, (_, i) => i % SODA_KINDS); for (let i = all.length - 1; i > 0; i--) { const j = roll(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
    const start = Array.from({ length: SODA_GLASS }, (_, i) => all.slice(i * SODA_FILL, (i + 1) * SODA_FILL)), best = start.some((g) => g.length && g.every((x) => x === g[0])) ? -1 : sodaBest(start);
    if (best >= SODA_LOW || (best > 0 && k > 60)) { const out = { start, best }; if (memo.size > 20) memo.clear(); memo.set(seed, out); return out; }
  }
}
export const sodaNow = (seed: number, log: readonly (readonly [number, number])[]): SodaGlasses => log.reduce((l, [a, b]) => sodaPour(l, a, b), sodaStart(seed).start);
export const sodaGrade = (moves: number, best: number, again: boolean): number => { const n = moves <= best + SODA_OVER[3] ? 3 : moves <= best + SODA_OVER[2] ? 2 : 1; return again ? Math.min(2, n) : n; };
/** Sommer: 15. Juni bis Ende August */
export function sodaSeason(s: GameState): boolean { const d = new Date(s.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + s.day); const v = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); return v >= 615 && v <= 831; }
export const sodaOpen = (s: GameState): boolean => !!s.soda && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openSoda(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void { asking(s); s.adventure = s.day; s.soda = { until: s.day + SODA_DAYS, seed, log: [] }; s.sodaNext = s.day + 300; s.events.push({ type: 'soda', how: 'start' }); }
/** a, b: von Glas a nach b gießen; a -1: abgesagt; a -2: von vorn, dann sind höchstens zwei Sterne drin; a -3: die Kinder machen den Rest, wie auch nach SODA_MAX Zügen */
export function sodaGo(s: GameState, a: number, b = -1): boolean {
  if (!sodaOpen(s)) return false;
  const x = s.soda!; if (a === -1) { delete s.soda; return true; }
  if (a === -2) { if (!x.log.length) return false; x.log = []; x.again = true; return true; }
  let ok = false;
  if (a === -3) { if (!x.log.length) return false; }
  else { const now = sodaNow(x.seed, x.log); if (!sodaFlow(now, a, b)) return false; x.log.push([a, b]); ok = sodaDone(sodaPour(now, a, b)); if (!ok && x.log.length < SODA_MAX) return true; }
  const n = ok ? sodaGrade(x.log.length, sodaStart(x.seed).best, !!x.again) : 1; delete s.soda; addStab(s, s.player, SODA_STAB[n]); s.events.push({ type: 'soda', how: 'done', n });
  return true;
}
export function sodaStep(s: GameState): void {
  const p = s.player;
  if (s.soda) { if (!sodaOpen(s) || s.day > s.soda.until) delete s.soda; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.sodaNext ?? SODA_FIRST) || !sodaSeason(s) || !festive(s, 'soda') || grim(s) || (s.asked !== undefined && s.day - s.asked < ASK_GAPS[rate(s)] * 0.5) || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.floe || s.still || s.span || s.curl || s.egg || s.gourd || s.coup?.night) return;
  openSoda(s);
}
