// Die neue Landkarte (nur Spieler, im Frieden wie im Krieg): Der Drucker hat nur drei Farben, und Nachbarn dürfen nie gleich aussehen. Ein paar Länder sind schon bunt, der Rest
// folgt daraus, und es gibt immer genau eine Lösung. Zwei Karten; wer wenig übermalt, bekommt mehr. Der Befehl nennt nur Land und Farbe. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const ATLAS_ROUNDS = 2, ATLAS_FIRST = 45, ATLAS_GAP = 520, ATLAS_SPREAD = 160, ATLAS_DAYS = 12, ATLAS_STAB = [0, 1, 2, 4] as const, ATLAS_SIZE = [{ w: 5, h: 3, n: 7 }, { w: 6, h: 4, n: 10 }] as const;
/** land je Feld, near: Paare von Nachbarn, sol: Lösung, given: schon gedruckte Länder; Farben 1 bis 3 */
export interface AtlasMap { w: number; h: number; n: number; land: number[]; near: [number, number][]; sol: number[]; given: number[] }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5e1, 0x9e3779b1) ^ Math.imul(b + 0x83f, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
function solve(n: number, near: readonly [number, number][], fixed: readonly number[], max: number): number[][] {
  const out: number[][] = [], ink = [...fixed], nb = Array.from({ length: n }, (_, i) => near.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])));
  if (near.some(([a, b]) => ink[a] && ink[a] === ink[b])) return out;
  const go = (): void => {
    let at = -1, best: number[] = []; for (let i = 0; i < n; i++) if (!ink[i]) { const free = [1, 2, 3].filter((v) => nb[i].every((j) => ink[j] !== v)); if (at < 0 || free.length < best.length) { at = i; best = free; } }
    if (at < 0) { out.push([...ink]); return; } for (const v of best) { ink[at] = v; go(); ink[at] = 0; if (out.length >= max) return; }
  };
  go(); return out;
}
const sides = (i: number, w: number, h: number): number[] => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w < w * h ? i + w : -1].filter((j) => j >= 0);
const memo = new Map<string, AtlasMap>();
export function atlasMap(seed: number, round: number): AtlasMap {
  const key = `${seed}/${round}`, old = memo.get(key); if (old) return old; const { w, h, n } = ATLAS_SIZE[round];
  for (let go = 0; ; go++) {
    const k = seed * 31 + round * 977 + go * 7919, land = Array<number>(w * h).fill(-1), size = Array<number>(n).fill(1); let c = 0; const pick = (m: number): number => mix(k, ++c) % m;
    for (let i = 0; i < n; i++) { let at = pick(w * h); while (land[at] >= 0) at = (at + 1) % (w * h); land[at] = i; }
    while (land.includes(-1)) { const open = land.flatMap((v, i) => (v < 0 ? sides(i, w, h).filter((j) => land[j] >= 0).map((j) => [i, land[j]] as const) : [])), low = Math.min(...open.map(([, l]) => size[l])), can = open.filter(([, l]) => size[l] === low); const [at, l] = can[pick(can.length)]; land[at] = l; size[l]++; }
    if (size.some((v) => v > 4) || size.filter((v) => v < 2).length > 1) continue;
    const near: [number, number][] = []; land.forEach((a, i) => { for (const j of sides(i, w, h)) if (land[j] > a && !near.some(([x, y]) => x === a && y === land[j])) near.push([a, land[j]]); });
    const all = solve(n, near, Array<number>(n).fill(0), 40); if (!all.length) continue; const sol = all[pick(all.length)], given: number[] = [], fixed = Array<number>(n).fill(0);
    while (given.length < 4) { const left = solve(n, near, fixed, 2); if (left.length === 1) break; let at = pick(n); while (fixed[at] || (given.length < 2 && given.some((g) => sol[g] === sol[at]))) at = (at + 1) % n; given.push(at); fixed[at] = sol[at]; }
    if (given.length > 3 || solve(n, near, fixed, 2).length !== 1) continue; const map = { w, h, n, land, near, sol, given }; if (memo.size > 40) memo.clear(); memo.set(key, map); return map;
  }
}
export const atlasStart = (m: AtlasMap): number[] => m.sol.map((v, i) => (m.given.includes(i) ? v : 0));
/** Nachbarn mit derselben Farbe */
export const atlasClash = (m: AtlasMap, ink: readonly number[]): [number, number][] => m.near.filter(([a, b]) => ink[a] > 0 && ink[a] === ink[b]);
export const atlasDone = (m: AtlasMap, ink: readonly number[]): boolean => ink.every((v) => v > 0) && !atlasClash(m, ink).length;
/** Rat: Land und Farbe für den nächsten Strich auf dem kürzesten Weg zu einer gültigen Karte; null, wenn sie fertig ist */
export function atlasTip(m: AtlasMap, ink: readonly number[]): { land: number; ink: number } | null {
  const off = (a: readonly number[]): number => ink.filter((v, i) => v && v !== a[i]).length, goal = solve(m.n, m.near, atlasStart(m), 200).reduce((a, b) => (off(b) < off(a) ? b : a), m.sol);
  const wrong = ink.findIndex((v, i) => v > 0 && v !== goal[i]), land = wrong < 0 ? ink.indexOf(0) : wrong; return land < 0 ? null : { land, ink: goal[land] };
}
export const atlasScore = (fixes: number): number => (fixes <= 1 ? 3 : fixes <= 5 ? 2 : 1);
export const atlasOpen = (s: GameState): boolean => !!s.atlas && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openAtlas(s: GameState, seed = (s.day * 131 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'atlas'); s.atlas = { until: s.day + ATLAS_DAYS, seed, round: 0, ink: atlasStart(atlasMap(seed, 0)), fixes: 0 }; s.atlasNext = s.day + ATLAS_GAP + jitter(s, 505, ATLAS_SPREAD); s.events.push({ type: 'atlas', how: 'start' });
}
const finish = (s: GameState, n: number): true => { s.atlas!.done = n; delete s.atlas; addStab(s, s.player, ATLAS_STAB[n]); s.events.push({ type: 'atlas', how: 'done', n }); return true; };
/** Schon etwas gemalt? */
export const atlasBegun = (s: GameState): boolean => { const x = s.atlas; return !!x && (x.round > 0 || x.ink.some((v, i) => v > 0 && !atlasMap(x.seed, 0).given.includes(i))); };
/** at: Land, null vor dem ersten Pinselstrich abgesagt, -1 danach unfertig gedruckt; ink: Farbe 1 bis 3 */
export function atlasGo(s: GameState, at: number | null, ink: number): boolean {
  if (!atlasOpen(s)) return false; const x = s.atlas!, m = atlasMap(x.seed, x.round); if (at === null) { if (atlasBegun(s)) return false; delete s.atlas; return true; } if (at === -1) return atlasBegun(s) && finish(s, 1);
  if (!Number.isInteger(at) || at < 0 || at >= m.n || m.given.includes(at) || ![1, 2, 3].includes(ink) || x.ink[at] === ink) return false;
  if (x.ink[at]) x.fixes++; x.ink[at] = ink; if (!atlasDone(m, x.ink)) return true; if (++x.round < ATLAS_ROUNDS) { x.ink = atlasStart(atlasMap(x.seed, x.round)); return true; }
  return finish(s, atlasScore(x.fixes));
}
export function atlasStep(s: GameState): void {
  const p = s.player;
  if (s.atlas) { if (!atlasOpen(s) || s.day > s.atlas.until) delete s.atlas; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.atlasNext ?? ATLAS_FIRST) || s.day % 5 !== 0 || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'atlas')) return;
  openAtlas(s);
}
