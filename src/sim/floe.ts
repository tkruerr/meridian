// Durchs Packeis (nur Spieler): Der Eisbrecher holt ein Forschungsteam von drei Schollen. Auf glattem Eis gleitet er immer weiter, bis ein Eisberg
// oder der Rand ihn stoppt; wer im Weg liegt, steigt im Vorbeifahren zu. Karten sind geprüft: Von jeder Stelle aus ist alles noch erreichbar.

import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const FLOE_W = 9, FLOE_H = 6, FLOE_FIRST = 95, FLOE_GAP = 560, FLOE_SPREAD = 160, FLOE_DAYS = 15, FLOE_SLACK = 9, FLOE_STAB = [1, 1, 2, 3] as const, FLOE_REL = [4, 6, 9, 12] as const;
/** Richtungen: rechts, runter, links, hoch */
export const FLOE_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
/** ice: Eisberge, tents: Schollen mit Zelt, start: Eisbrecher, best: kürzeste Zahl an Fahrten */
export interface FloeMap { ice: number[]; tents: number[]; start: number; best: number }
/** Alle Felder, über die das Schiff in diese Richtung gleitet; leer, wenn es feststeckt */
export function floePath(ice: readonly number[], at: number, dir: number): number[] {
  const [dx, dy] = FLOE_DIR[dir], p: number[] = []; let x = at % FLOE_W, y = Math.floor(at / FLOE_W);
  for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= FLOE_W || y >= FLOE_H || ice.includes(y * FLOE_W + x)) return p; p.push(y * FLOE_W + x); }
}
/** Wer liegt auf dem Weg? Als Bits zu den schon Geretteten */
export const floeTake = (tents: readonly number[], got: number, path: readonly number[]): number => tents.reduce((g, c, i) => (path.includes(c) ? g | (1 << i) : g), got);
/** Kürzeste Lösung, 0 wenn es Sackgassen oder keine Lösung gibt */
function solve(ice: number[], tents: number[], start: number): number {
  const back = new Map<number, number[]>(), far = new Map([[start * 8, 0]]), line = [start * 8], ends: number[] = [];
  for (const k of line) { const at = k >> 3, got = k & 7; if (got === 7) { ends.push(k); continue; } for (let d = 0; d < 4; d++) { const p = floePath(ice, at, d); if (!p.length) continue; const n = p[p.length - 1] * 8 + floeTake(tents, got, p); (back.get(n) ?? back.set(n, []).get(n)!).push(k); if (!far.has(n)) { far.set(n, far.get(k)! + 1); line.push(n); } } }
  if (!ends.length) return 0;
  const ok = new Set(ends), q = [...ends]; for (const k of q) for (const b of back.get(k) ?? []) if (!ok.has(b)) { ok.add(b); q.push(b); }
  return ok.size === far.size ? far.get(ends[0])! : 0;
}
/** Die nächste Fahrt auf dem kürzesten Weg, von jeder Stelle aus; -1, wenn alle an Bord sind */
export function floeTip(m: Pick<FloeMap, 'ice' | 'tents'>, at: number, got: number): number {
  if (got === 7) return -1;
  const by = new Map([[at * 8 + got, -1]]), line = [at * 8 + got];
  for (const k of line) for (let d = 0; d < 4; d++) {
    const p = floePath(m.ice, k >> 3, d); if (!p.length) continue; const g = floeTake(m.tents, k & 7, p), n = p[p.length - 1] * 8 + g, first = by.get(k)! < 0 ? d : by.get(k)!;
    if (g === 7) return first; if (!by.has(n)) { by.set(n, first); line.push(n); }
  }
  return -1;
}
let memo: { seed: number; map: FloeMap } | undefined;
export function floeMap(seed: number): FloeMap {
  if (memo?.seed === seed) return memo.map;
  let h = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x5bd1e995) >>> 0; const roll = (n: number): number => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h % n; };
  let map: FloeMap = { ice: [3, 14, 25, 36, 42], tents: [2, 17, 40], start: 45, best: 0 };
  for (let i = 0; i < 4000; i++) {
    const c: number[] = []; while (c.length < 14) { const x = roll(FLOE_W * FLOE_H); if (!c.includes(x)) c.push(x); }
    const ice = c.slice(4), tents = c.slice(1, 4), best = solve(ice, tents, c[0]); if (best >= 5 && best <= 7) { map = { ice, tents, start: c[0], best }; break; }
  }
  memo = { seed, map }; return map;
}
export const floeOpen = (s: GameState): boolean => !!s.floe && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openFloe(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'floe'); const kit = (s.floeKit = s.floeKit === 0 ? 1 : 0); // Eismeer und Weltall wechseln sich ab
  s.floe = { ...(kit ? { kit } : {}), until: s.day + FLOE_DAYS, foe, seed, at: floeMap(seed).start, got: 0, moves: 0 }; s.floeNext = s.day + FLOE_GAP + jitter(s, 367, FLOE_SPREAD); s.events.push({ type: 'floe', how: 'start', foe, kit });
}
/** 3: fast der kürzeste Weg, 2: mit Umwegen, 1: gerade noch, 0: Der Hubschrauber holt den Rest */
export const floeScore = (got: number, moves: number, best: number): number => (got !== 7 ? 0 : moves <= best + 1 ? 3 : moves <= best + 4 ? 2 : 1);
/** dir: Richtung 0 bis 3, -1 der Küstenwache überlassen */
export function floeGo(s: GameState, dir: number): boolean {
  if (!floeOpen(s)) return false;
  const x = s.floe!; if (dir === -1) { delete s.floe; return true; }
  if (!FLOE_DIR[dir]) return false;
  const m = floeMap(x.seed), p = floePath(m.ice, x.at, dir); if (!p.length) return false;
  x.moves++; x.at = p[p.length - 1]; x.got = floeTake(m.tents, x.got, p); if (x.got !== 7 && x.moves < m.best + FLOE_SLACK) return true;
  const n = floeScore(x.got, x.moves, m.best); delete s.floe; addStab(s, s.player, FLOE_STAB[n]); if (s.countries[x.foe]?.alive) addRelation(s, s.player, x.foe, FLOE_REL[n]);
  s.events.push({ type: 'floe', how: 'done', foe: x.foe, n: Math.max(1, n), kit: x.kit });
  return true;
}
export function floeStep(s: GameState): void {
  const p = s.player;
  if (s.floe) { if (!floeOpen(s) || s.day > s.floe.until) delete s.floe; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.floeNext ?? FLOE_FIRST) || s.day % 5 !== 1 || !adventure(s, 'floe') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.coup?.night) return;
  const foe = kickFoe(s); if (foe >= 0) openFloe(s, foe);
}
