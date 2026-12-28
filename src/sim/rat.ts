// Spürratte Rosalie (nur Spieler): Auf der Wiese für den neuen Spielplatz liegen noch alte Minen. Die Ratte ist zu leicht, um sie auszulösen, und
// zeigt auf jedem Feld an, wie viele nebenan liegen. Jede Wiese lässt sich ohne Raten lösen. Fehler kosten nur Lohn. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, RatHunt } from './types';

export const RAT_W = 6, RAT_H = 4, RAT_CELLS = RAT_W * RAT_H, RAT_MINES = 5, RAT_HITS = 3, RAT_SITES = 3;
export const RAT_FIRST = 165, RAT_GAP = 500, RAT_SPREAD = 180, RAT_DAYS = 20, RAT_STAB = [0, 1, 2, 3] as const, RAT_MOOD = 6;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x35d, 0x9e3779b1) ^ Math.imul(b + 0x771, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Nachbarfelder, auch über Eck. */
export const ratNear: readonly (readonly number[])[] = Array.from({ length: RAT_CELLS }, (_, i) => { const x = i % RAT_W, y = Math.floor(i / RAT_W), l: number[] = []; for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if ((a !== x || b !== y) && a >= 0 && a < RAT_W && b >= 0 && b < RAT_H) l.push(b * RAT_W + a); return l; });
export const ratNum = (mines: readonly number[], i: number): number => ratNear[i].filter((k) => mines.includes(k)).length;
/** Feld aufdecken; liegt nebenan nichts, laufen die Nachbarn gleich mit. */
export function ratSpread(mines: readonly number[], open: readonly number[], at: number): number[] {
  const l = [...open], todo = [at];
  while (todo.length) { const i = todo.pop()!; if (l.includes(i) || mines.includes(i)) continue; l.push(i); if (!ratNum(mines, i)) todo.push(...ratNear[i]); }
  return l;
}
/** Was sich aus den Zahlen sicher schließen lässt: Felder ohne und mit Mine. */
export function ratSure(mines: readonly number[], open: readonly number[], known: readonly number[] = []): { safe: number[]; bad: number[] } {
  const safe = new Set<number>(), bad = new Set<number>(known);
  for (let again = true; again;) {
    again = false; const rules: { c: number[]; n: number }[] = [];
    const add = (cells: readonly number[], n: number): void => { const c = cells.filter((k) => !open.includes(k) && !safe.has(k) && !bad.has(k)), m = n - cells.filter((k) => bad.has(k)).length; if (c.length) rules.push({ c, n: m }); };
    for (const i of open) add(ratNear[i], ratNum(mines, i));
    add(Array.from({ length: RAT_CELLS }, (_, i) => i), mines.length); // wie viele es insgesamt sind, steht am Rand
    const note = (r: { c: number[]; n: number }): void => { if (r.n === 0) for (const k of r.c) { if (!safe.has(k)) { safe.add(k); again = true; } } else if (r.n === r.c.length) for (const k of r.c) if (!bad.has(k)) { bad.add(k); again = true; } };
    rules.forEach(note); if (again) continue;
    for (const a of rules) for (const b of rules) if (a !== b && a.c.length < b.c.length && a.c.every((k) => b.c.includes(k))) note({ c: b.c.filter((k) => !a.c.includes(k)), n: b.n - a.n });
  }
  return { safe: [...safe], bad: [...bad].filter((k) => !known.includes(k)) };
}
/** Zahl der Schlussrunden bis zum Ziel, 0: ohne Raten nicht zu schaffen. */
export function ratSolve(mines: readonly number[], start: readonly number[]): number {
  let open = [...start], n = 0;
  while (open.length < RAT_CELLS - mines.length) { const q = ratSure(mines, open).safe; if (!q.length) return 0; for (const i of q) open = ratSpread(mines, open, i); n++; }
  return n;
}
export function ratField(seed: number): { mines: number[]; open: number[] } {
  let best = { mines: [3, 9, 10, 17, 20], open: ratSpread([3, 9, 10, 17, 20], [], 0) }, top = 0;
  for (let k = 0, hits = 0; k < 160 && hits < 6; k++) {
    const left = Array.from({ length: RAT_CELLS }, (_, i) => i), mines = Array.from({ length: RAT_MINES }, (_, i) => left.splice(Math.floor(frac(seed + k * 977, i) * left.length), 1)[0]).sort((a, b) => a - b), free = left.filter((i) => !ratNum(mines, i));
    if (!free.length) continue;
    const open = ratSpread(mines, [], free[Math.floor(frac(seed + k * 977, 40) * free.length)]), n = open.length <= 11 ? ratSolve(mines, open) : 0;
    if (n) hits++; if (n > top) { top = n; best = { mines, open }; }
  }
  return best;
}
/** Feld für den Tipp: eins, das sich sicher erschließen lässt, sonst irgendeins ohne Mine. */
export const ratTip = (x: Pick<RatHunt, 'mines' | 'open' | 'hit'>): number => ratSure(x.mines, x.open, x.hit).safe[0] ?? Array.from({ length: RAT_CELLS }, (_, i) => i).find((i) => !x.open.includes(i) && !x.mines.includes(i)) ?? -1;
export const ratOpen = (s: GameState): boolean => !!s.rat && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openRat(s: GameState, seed = s.day * 29 + (s.relSeed ?? 0)): void {
  began(s, 'rat');
  const q = ratField(seed), site = (s.ratSite = ((s.ratSite ?? -1) + 1) % RAT_SITES); // Wiese, Strand und Bolzplatz wechseln sich ab
  s.rat = { ...(site ? { site } : {}), until: s.day + RAT_DAYS, mines: q.mines, open: q.open, hit: [], n: 0 };
  s.ratNext = s.day + RAT_GAP + jitter(s, 151, RAT_SPREAD);
  s.events.push({ type: 'rat', how: 'start', site });
}
/** at: Feld 0 bis 23; -1: gehen; -2: Tipp holen, danach gibt es höchstens 2 Stabilität */
export function ratStepOn(s: GameState, at: number): boolean {
  if (!ratOpen(s)) return false;
  const x = s.rat!;
  if (at === -1) { const n = x.n; delete s.rat; if (n) s.events.push({ type: 'rat', how: 'done', n: 0, site: x.site }); return true; }
  if (at === -2) { if (x.tip) return false; x.tip = true; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= RAT_CELLS || x.open.includes(at) || x.hit.includes(at)) return false;
  x.n++;
  if (x.mines.includes(at)) x.hit.push(at); else x.open = ratSpread(x.mines, x.open, at);
  if (x.hit.length >= RAT_HITS) finish(s, 0); else if (x.open.length >= RAT_CELLS - RAT_MINES) finish(s, Math.min(x.tip ? 2 : 3, RAT_HITS - x.hit.length));
  return true;
}
function finish(s: GameState, n: number): void {
  const site = s.rat?.site; delete s.rat; addStab(s, s.player, RAT_STAB[n]);
  if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + RAT_MOOD);
  s.events.push({ type: 'rat', how: 'done', n, site });
}
export function ratStep(s: GameState): void {
  const p = s.player;
  if (s.rat) { if (!ratOpen(s) || s.day > s.rat.until) delete s.rat; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.ratNext ?? RAT_FIRST) || s.day % 5 !== 2 || !adventure(s, 'rat') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake) return;
  openRat(s);
}
