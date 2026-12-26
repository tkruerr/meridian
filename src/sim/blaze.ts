// Waldbrand (nur Spieler): Zwei Hubschrauber, sechs Runden bis zum Regen, drei Häuser am Waldrand. Das Feuer folgt festen Regeln und zeigt
// durch Rauch, wo es als Nächstes brennt, deshalb lässt es sich planen. Jede Lage ist zu schaffen. Ohne Zufallsstrom.

import { cellLat } from './grid';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { Blaze, GameState } from './types';

export const BLAZE_W = 6, BLAZE_H = 4, BLAZE_N = BLAZE_W * BLAZE_H, BLAZE_ROUNDS = 6, BLAZE_DROPS = 2, BLAZE_HOMES = 3;
export const BLAZE_FIRST = 100, BLAZE_GAP = 460, BLAZE_SPREAD = 180, BLAZE_DAYS = 12, BLAZE_STAB = [-3, -1, 1, 3] as const, BLAZE_MOOD = 4, BLAZE_PAY = 5;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x5e7, 0x9e3779b1) ^ Math.imul(b + 0x8b9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** kind je Feld: 0 Wald, 1 Teich, 2 Haus. st: 0 heil, 1 frisch entzündet, 2 brennt lange, 3 Asche, 4 nass. Wind: 0 nach oben, 1 rechts, 2 unten. */
type Field = Pick<Blaze, 'kind' | 'st' | 'wind' | 'round'>;
const go = (i: number, d: number): number => { const x = i % BLAZE_W, y = Math.floor(i / BLAZE_W); return d === 0 ? (y ? i - BLAZE_W : -1) : d === 1 ? (x < BLAZE_W - 1 ? i + 1 : -1) : d === 2 ? (y < BLAZE_H - 1 ? i + BLAZE_W : -1) : x ? i - 1 : -1; };
export const blazeWind = (x: Pick<Blaze, 'wind' | 'round'>, ahead = 0): number => x.wind[Math.min(x.wind.length - 1, x.round + ahead)];
/** Wo es nach dieser Runde neu brennt: immer in Windrichtung, von älteren Feuern auch zu den Seiten. */
export function blazeNext(x: Field, wet: readonly number[] = []): number[] {
  const w = blazeWind(x), out = new Set<number>();
  x.st.forEach((v, i) => { if ((v !== 1 && v !== 2) || wet.includes(i)) return; for (const d of v === 2 ? [w, (w + 1) % 4, (w + 3) % 4] : [w]) { const j = go(i, d); if (j >= 0 && x.st[j] === 0 && x.kind[j] !== 1 && !wet.includes(j)) out.add(j); } });
  return [...out].sort((a, b) => a - b);
}
const canWet = (x: Field, i: number): boolean => Number.isInteger(i) && i >= 0 && i < BLAZE_N && x.kind[i] !== 1 && x.st[i] < 3;
export function blazeRound<T extends Field>(x: T, wet: readonly number[]): T {
  const fresh = blazeNext(x, wet), st = x.st.map((v, i) => (wet.includes(i) ? 4 : fresh.includes(i) ? 1 : v === 1 ? 2 : v === 2 ? 3 : v));
  return { ...x, st, round: x.round + 1 };
}
export const blazeHomes = (x: Field): number => x.kind.filter((k, i) => k === 2 && (x.st[i] === 0 || x.st[i] === 4)).length;
export const blazeOver = (x: Field): boolean => x.round >= BLAZE_ROUNDS || !x.st.some((v) => v === 1 || v === 2);
/** Sucht einen Weg, alle Häuser zu retten: die besten Lagen je Runde weiterverfolgen. */
export function blazePlan(x: Field, width = 24): number[][] | null {
  let beam: { x: Field; way: number[][] }[] = [{ x, way: [] }];
  for (let r = x.round; r < BLAZE_ROUNDS; r++) {
    const all: { x: Field; way: number[][]; v: number }[] = [];
    for (const q of beam) {
      const c = [...new Set([...q.x.st.flatMap((v, i) => (v === 1 || v === 2 ? [i] : [])), ...blazeNext(q.x)])];
      for (let a = 0; a < c.length; a++) for (let b = Math.min(a + 1, c.length - 1); b < c.length; b++) {
        const n = blazeRound(q.x, [c[a], c[b]]), way = [...q.way, a === b ? [c[a]] : [c[a], c[b]]];
        if (blazeHomes(n) < BLAZE_HOMES) continue;
        if (blazeOver(n)) return way;
        all.push({ x: n, way, v: n.st.filter((v) => v === 1 || v === 2).length * 3 + blazeNext(n).length });
      }
    }
    beam = all.sort((a, b) => a.v - b.v).slice(0, width); if (!beam.length) return null;
  }
  return null;
}
/** Eine Lage, die ohne Hilfe schlecht ausgeht und mit klugen Abwürfen ganz gut. */
export function blazeMake(seed: number): Field {
  for (let salt = 0; ; salt++) {
    let q = 0; const rnd = (n: number) => Math.floor(frac(seed + salt * 991, q++) * n), kind = Array<number>(BLAZE_N).fill(0), st = Array<number>(BLAZE_N).fill(0), put = (x0: number, w: number, k: number) => { for (let t = 0; t < 20; t++) { const i = rnd(BLAZE_H) * BLAZE_W + x0 + rnd(w); if (!kind[i] && !st[i]) { kind[i] = k; return; } } };
    const a = rnd(BLAZE_H), n = 4 + rnd(2); for (let r = 0; r < BLAZE_H - 1; r++) st[((a + r) % BLAZE_H) * BLAZE_W] = r < 2 ? 2 : 1; for (let t = 0, m = 3; t < 20 && m < n; t++) { const i = rnd(BLAZE_H) * BLAZE_W + 1; if (!st[i]) { st[i] = 1; m++; } }
    for (let i = 0; i < BLAZE_HOMES; i++) put(3, 3, 2); put(1, 4, 1); put(2, 3, 1);
    const turn = 2 + rnd(2), side = rnd(2) * 2, x: Field = { kind, st, round: 0, wind: Array.from({ length: BLAZE_ROUNDS }, (_, i) => (i < turn ? 1 : i < turn + 1 ? side : 1)) };
    let idleEnd = x; while (!blazeOver(idleEnd)) idleEnd = blazeRound(idleEnd, []);
    if (salt > 80 || (kind.filter((k) => k === 2).length === BLAZE_HOMES && blazeHomes(idleEnd) <= 1 && (blazePlan(x)?.length ?? 0) >= 3)) return x;
  }
}
export const blazeOpen = (s: GameState): boolean => !!s.blaze && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const blazeCost = (s: GameState): number => BLAZE_PAY * Math.max(0.05, s.stats[s.player].income);
export function openBlaze(s: GameState, seed = s.day * 17 + (s.relSeed ?? 0)): void {
  s.blaze = { until: s.day + BLAZE_DAYS, ...blazeMake(seed) };
  s.blazeNext = s.day + BLAZE_GAP + jitter(s, 113, BLAZE_SPREAD);
  began(s, 'blaze');
  s.events.push({ type: 'blaze', how: 'start' });
}
function finish(s: GameState, n: number): void {
  delete s.blaze; addStab(s, s.player, BLAZE_STAB[n]);
  if (n === BLAZE_HOMES && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + BLAZE_MOOD);
  s.events.push({ type: 'blaze', how: 'done', n });
}
/** at: bis zu zwei Felder, die nass werden; [-1] überlässt es der Feuerwehr, nur vor dem ersten Abwurf */
export function blazeDrop(s: GameState, at: readonly number[]): boolean {
  if (!blazeOpen(s) || !Array.isArray(at)) return false;
  const x = s.blaze!, k = s.countries[s.player];
  if (at.length === 1 && at[0] === -1) { const v = blazeCost(s); if (x.round || k.treasury < v) return false; k.treasury -= v; delete s.blaze; s.events.push({ type: 'blaze', how: 'paid' }); return true; }
  if (!at.length || at.length > BLAZE_DROPS || new Set(at).size !== at.length || !at.every((i) => canWet(x, i))) return false;
  Object.assign(x, blazeRound(x, at));
  if (blazeOver(x)) finish(s, blazeHomes(x));
  return true;
}
/** Im Winter brennt kein Wald: außerhalb der warmen Gegenden nur in den sieben wärmeren Monaten der eigenen Halbkugel. */
export function blazeSeason(s: GameState): boolean {
  const at = cellLat((s.countries[s.player].capital / s.W) | 0, s.H), m = new Date(Date.parse(s.startDate + 'T00:00:00Z') + s.day * 864e5).getUTCMonth();
  return Math.abs(at) < 30 || (at > 0 ? m >= 3 && m <= 9 : m >= 9 || m <= 3);
}
export function blazeStep(s: GameState): void {
  const p = s.player;
  if (s.blaze) { if (!blazeOpen(s)) delete s.blaze; else if (s.day > s.blaze.until) { let x: Field = s.blaze; while (!blazeOver(x)) x = blazeRound(x, []); finish(s, blazeHomes(x)); } return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.blazeNext ?? BLAZE_FIRST) || s.day % 5 !== 2 || !blazeSeason(s) || !adventure(s, 'blaze') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage) return;
  openBlaze(s);
}
