// Mondlandung (nur Spieler): Nach dem Start zur vierten Etappe steuert der Spieler die Landefähre selbst, Zug um Zug. Sie behält ihren Schwung,
// der Mond zieht sie nach unten, und jede Düse kostet Treibstoff. Gelandet wird immer, nur wie sanft und wo, liegt am Spieler. Ohne Zufallsstrom.

import { asking } from './pace';
import { addStab } from './realm';
import type { GameState, Lander } from './types';

export const LAND_W = 9, LAND_H = 6, LAND_FAST = 3, LAND_DAYS = 20, LAND_STAB = [0, 0, 1, 3] as const, LAND_SPARE = 2;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x1f7, 0x9e3779b1) ^ Math.imul(b + 0x4c3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
type Craft = Pick<Lander, 'rock' | 'pad' | 'x' | 'y' | 'vx' | 'vy' | 'fuel'>;
/** Unterste freie Reihe einer Spalte, 0 ist ganz oben. */
export const landFloor = (x: Pick<Lander, 'rock'>, c: number): number => LAND_H - 1 - x.rock[c];
/** Sterne für eine Landung: Spalte und Aufprall entscheiden. */
export const landStars = (x: Pick<Lander, 'pad'>, c: number, hard: number): number => (hard <= 1 ? (c === x.pad ? 3 : 2) : hard === 2 && c === x.pad ? 2 : 1);
export interface LandMove { at: number; x: number; y: number; vx: number; vy: number; cost: number; /** Sterne, wenn die Fähre hier aufsetzt, 0: sie fliegt weiter */ down: number }
/** Die Züge dieser Runde. at: 0 bis 8, Spalte links, geradeaus, rechts; Zeile volle Düse, halbe Düse, fallen lassen. */
export function landMoves(q: Craft): LandMove[] {
  const best = new Map<string, LandMove>();
  for (let at = 0; at < 9; at++) {
    const dx = (at % 3) - 1, dy = Math.floor(at / 3) - 1, cost = Math.abs(dx) + (1 - dy); if (cost > q.fuel) continue;
    let vx = q.vx + dx, vy = Math.min(LAND_FAST, q.vy + dy), x = q.x + vx, y = q.y + vy, down = 0;
    if (x < 0 || x >= LAND_W) { x = Math.max(0, Math.min(LAND_W - 1, x)); vx = 0; } if (y < 0) { y = 0; vy = 0; }
    // Unterwegs an einem Felsen hängen geblieben oder unten angekommen?
    for (let i = 1; i <= 8; i++) { const a = Math.round(q.x + ((x - q.x) * i) / 8), b = q.y + ((y - q.y) * i) / 8, f = landFloor(q, a); if (b >= f - 0.01 && (i === 8 || b > f + 0.35)) { x = a; y = f; down = landStars(q, a, Math.max(0, vy) + Math.abs(vx)); break; } }
    const k = `${x},${y}`, o = best.get(k); if (!o || down > o.down || (down === o.down && cost < o.cost)) best.set(k, { at, x, y, vx, vy, cost, down });
  }
  return [...best.values()].sort((a, b) => a.at - b.at);
}
/** Kleinster Treibstoff für eine sanfte Landung am Ziel, Infinity: nicht zu schaffen. */
export function landNeed(q: Craft): number {
  const cost = new Map<string, number>(), key = (a: Craft) => `${a.x},${a.y},${a.vx},${a.vy}`; let front: [Craft, number][] = [[{ ...q, fuel: 99 }, 0]], best = Infinity;
  for (let turn = 0; turn < 14 && front.length; turn++) {
    const next: [Craft, number][] = [];
    for (const [a, c] of front) for (const m of landMoves(a)) { const n = c + m.cost; if (n >= best) continue; if (m.down) { if (m.down === 3) best = n; continue; } const b = { ...a, x: m.x, y: m.y, vx: m.vx, vy: m.vy }, k = key(b); if ((cost.get(k) ?? Infinity) <= n) continue; cost.set(k, n); next.push([b, n]); }
    front = next;
  }
  return best;
}
export function landField(seed: number): Craft {
  for (let k = 0; k < 60; k++) {
    const r = (i: number): number => frac(seed + k * 613, i), pad = 2 + Math.floor(r(0) * 5), left = r(1) < 0.5, rock = Array.from({ length: LAND_W }, (_, i) => Math.floor(r(2 + i) * 2.6));
    const x = pad < 4 ? LAND_W - 1 : pad > 4 ? 0 : left ? 0 : LAND_W - 1, way = x ? -1 : 1; rock[x] = Math.min(rock[x], 1); rock[pad] = Math.floor(r(20) * 2); rock[pad - way] = 2 + Math.floor(r(21) * 2); // ein Berg steht vor dem Ziel
    const q: Craft = { rock, pad, x, y: 0, vx: way, vy: 0, fuel: 0 }, need = landNeed(q); if (need < 5 || need > 10) continue;
    return { ...q, fuel: need + LAND_SPARE };
  }
  const q: Craft = { rock: [0, 1, 0, 1, 2, 0, 1, 2, 1], pad: 5, x: 0, y: 0, vx: 1, vy: 0, fuel: 0 }; return { ...q, fuel: landNeed(q) + LAND_SPARE };
}
export const landOpen = (s: GameState): boolean => !!s.lander && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openLander(s: GameState, seed = s.day * 31 + (s.relSeed ?? 0)): void {
  asking(s); s.lander = { ...landField(seed), until: s.day + LAND_DAYS, way: [] };
  s.events.push({ type: 'lander', how: 'start' });
}
/** at: Zug 0 bis 8; -1: der Bordcomputer landet, ohne Bonus */
export function landGo(s: GameState, at: number): boolean {
  if (!landOpen(s)) return false;
  const q = s.lander!; if (at === -1) { delete s.lander; return true; }
  const m = landMoves(q).find((v) => v.at === at); if (!m) return false;
  q.way.push([q.x, q.y]); q.x = m.x; q.y = m.y; q.vx = m.vx; q.vy = m.vy; q.fuel -= m.cost;
  if (m.down) { delete s.lander; addStab(s, s.player, LAND_STAB[m.down]); s.events.push({ type: 'lander', how: 'done', n: m.down }); }
  return true;
}
export function landStep(s: GameState): void { if (s.lander && (!landOpen(s) || s.day > s.lander.until)) delete s.lander; }
