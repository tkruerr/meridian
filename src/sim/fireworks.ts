// Das Kettenfeuerwerk (nur Spieler, im Frieden): Über der Stadt schweben Laternen voller Funken. Platzt eine, zündet ihr Funkenkreis alle Laternen darin. Mit einem,
// später zwei Streichhölzern soll der ganze Himmel leuchten. Jede Runde ist lösbar, und nur wenige Anfänge reichen dafür. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const FIREWORKS_ROUNDS = 3, FIREWORKS_FIRST = 75, FIREWORKS_GAP = 540, FIREWORKS_SPREAD = 160, FIREWORKS_DAYS = 12, FIREWORKS_STAB = [0, 1, 3, 4] as const, FIREWORKS_SIZE = [{ n: 6, m: 1 }, { n: 9, m: 2 }, { n: 12, m: 2 }] as const, FIREWORKS_REACH = [82, 122, 162] as const;
/** Laterne: Ort im Bild und Größe 0 bis 2 (FIREWORKS_REACH) */
export interface Lantern { x: number; y: number; r: number }
/** m: Streichhölzer; hits: je Laterne die Laternen in ihrem Funkenkreis; best: Anfänge, mit denen alles leuchtet */
export interface FireworksSky { all: Lantern[]; m: number; hits: number[][]; best: number[] }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3c9, 0x9e3779b1) ^ Math.imul(b + 0x6e5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Wann platzt welche Laterne (Schritt der Kette, -1 gar nicht), wenn diese Anfänge brennen */
export function fireworksChain(hits: readonly number[][], starts: readonly number[]): number[] { const at = Array<number>(hits.length).fill(-1); let q = [...new Set(starts)]; for (let d = 0; q.length; d++) { for (const i of q) at[i] = d; q = [...new Set(q.flatMap((i) => hits[i]))].filter((i) => at[i] < 0); } return at; }
const memo = new Map<string, FireworksSky>();
export function fireworksSky(seed: number, round: number): FireworksSky {
  const key = `${seed}/${round}`, old = memo.get(key); if (old) return old; const { n, m } = FIREWORKS_SIZE[round];
  for (let go = 0; ; go++) {
    const k = seed * 43 + round * 977 + go * 7907, all: Lantern[] = []; for (let c = 0; c < 160 && all.length < n; c++) { const v = mix(k, c * 3), a = { x: 252 + (v % 489), y: 92 + (mix(k, c * 3 + 1) % 212), r: [0, 0, 1, 1, 2][mix(k, c * 3 + 2) % 5] }; if (!(a.x < 350 && a.y < 110) && all.every((b) => { const d = Math.hypot(a.x - b.x, a.y - b.y); return d >= 66 && Math.abs(d - FIREWORKS_REACH[a.r]) >= 7 && Math.abs(d - FIREWORKS_REACH[b.r]) >= 7; })) all.push(a); }
    if (all.length < n) continue; const far = (i: number, j: number): number => Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y) - FIREWORKS_REACH[all[i].r];
    const hits = all.map((_, i) => all.flatMap((_, j) => (i !== j && far(i, j) < 0 ? [j] : []))), every = 2 ** n - 1, web = hits.map((_, i) => fireworksChain(hits, [i]).reduce((a, d, j) => (d < 0 ? a : a | (1 << j)), 0)), one = all.flatMap((_, i) => (web[i] === every ? [i] : [])); let best = one;
    if (m === 1) { if (one.length !== 1) continue; } else { if (one.length) continue; const two = all.flatMap((_, i) => all.flatMap((_, j) => (j > i && (web[i] | web[j]) === every ? [[i, j]] : []))); if (!two.length || two.length > 3) continue; best = two[0]; }
    if (memo.size > 40) memo.clear(); const sky = { all, m, hits, best }; memo.set(key, sky); return sky;
  }
}
export const fireworksLit = (m: FireworksSky, starts: readonly number[]): number => fireworksChain(m.hits, starts).filter((d) => d >= 0).length;
const TOTAL = FIREWORKS_SIZE.reduce((a, q) => a + q.n, 0);
export const fireworksScore = (got: readonly number[]): number => { const n = got.reduce((a, b) => a + b, 0); return n >= TOTAL - 1 ? 3 : n >= 0.72 * TOTAL ? 2 : 1; };
export const fireworksOpen = (s: GameState): boolean => !!s.fireworks && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const fireworksBegun = (s: GameState): boolean => !!s.fireworks && s.fireworks.got.length + s.fireworks.lit.length > 0;
export function openFireworks(s: GameState, seed = (s.day * 149 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'fireworks'); const kit = (s.fireworksKit = s.fireworksKit === 0 ? 1 : 0); // Feuerwerk und Gelächter wechseln sich ab
  s.fireworks = { ...(kit ? { kit } : {}), until: s.day + FIREWORKS_DAYS, seed, lit: [], got: [] }; s.fireworksNext = s.day + FIREWORKS_GAP + jitter(s, 511, FIREWORKS_SPREAD); s.events.push({ type: 'fireworks', how: 'start', kit });
}
/** at: Laterne für das nächste Streichholz, null vor dem ersten abgesagt */
export function fireworksGo(s: GameState, at: number | null): boolean {
  if (!fireworksOpen(s)) return false; const x = s.fireworks!; if (at === null) { if (fireworksBegun(s)) return false; delete s.fireworks; return true; }
  const m = fireworksSky(x.seed, x.got.length); if (!Number.isInteger(at) || at < 0 || at >= m.all.length || fireworksChain(m.hits, x.lit)[at] >= 0) return false;
  x.lit.push(at); const n = fireworksLit(m, x.lit); if (x.lit.length < m.m && n < m.all.length) return true; x.got.push(n); x.lit = []; if (x.got.length < FIREWORKS_ROUNDS) return true;
  const v = (x.done = fireworksScore(x.got)); delete s.fireworks; addStab(s, s.player, FIREWORKS_STAB[v]); s.events.push({ type: 'fireworks', how: 'done', n: v, kit: x.kit }); return true;
}
export function fireworksStep(s: GameState): void {
  const p = s.player;
  if (s.fireworks) { if (!fireworksOpen(s) || s.day > s.fireworks.until) delete s.fireworks; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.fireworksNext ?? FIREWORKS_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'fireworks')) return;
  openFireworks(s);
}
