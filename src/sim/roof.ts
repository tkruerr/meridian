// Jagd über die Dächer (nur Spieler, im Frieden): Kommissar Waldi rennt Mimi Mitternacht hinterher, immer schneller. Ein Tipp ist ein Sprung über Schornsteine, Lücken
// und schlafende Katzen. Weg, Sprung und Stolperer sind aus der Zeit gerechnet, damit Bild und Film dasselbe sehen. Der Film meldet am Ende nur die Stolperer. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const ROOF_TIME = 28, ROOF_LIVES = 3, ROOF_JUMP = 0.68, ROOF_HIGH = 104, ROOF_FLOP = 0.8, ROOF_FIRST = 75, ROOF_GAP = 550, ROOF_SPREAD = 170, ROOF_DAYS = 12, ROOF_STAB = [0, 1, 2, 4] as const;
const V0 = 290, ACC = 5, NOSE = 24, TAIL = 20;
export type RoofKind = 'chimney' | 'gap' | 'cat';
/** Hindernis: Anfang in Punkten vom Start, Breite, Höhe (eine Lücke hat keine) */
export interface RoofBar { x: number; w: number; h: number; kind: RoofKind }
/** Waldi: seit wann er springt und seit wann er purzelt (Sekunden seit dem Start), letztes Hindernis, über das er gestolpert ist */
export interface Paws { jump: number; flop: number; bar: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5d3, 0x9e3779b1) ^ Math.imul(b + 0x1f9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export const roofWay = (t: number): number => V0 * t + (ACC * t * t) / 2;
const roofWhen = (x: number): number => (Math.sqrt(V0 * V0 + 2 * ACC * x) - V0) / ACC;
/** Alle Hindernisse einer Jagd; zwischen zweien bleibt immer Zeit zum Landen */
export function roofBars(seed: number): RoofBar[] {
  const out: RoofBar[] = []; let t = 2; for (let i = 0; t < ROOF_TIME - 1.2; i++) { const v = mix(seed, i), kind: RoofKind = i < 1 ? 'chimney' : (['chimney', 'gap', 'gap', 'cat'] as const)[v % 4], w = kind === 'gap' ? 88 + ((v >>> 4) % 34) : kind === 'cat' ? 46 : 32; out.push({ x: roofWay(t), w, h: kind === 'gap' ? 0 : kind === 'cat' ? 26 : 42, kind }); t = roofWhen(roofWay(t) + w) + 1.12 + (0.9 * ((v >>> 10) % 100)) / 100 - 0.008 * t; }
  return out;
}
/** Höhe über dem Dach zur Zeit t */
export function roofHigh(p: Paws, t: number): number { const j = (t - p.jump) / ROOF_JUMP, f = (t - p.flop) / ROOF_FLOP; return f >= 0 && f < 1 ? 60 * 4 * f * (1 - f) : j >= 0 && j < 1 ? ROOF_HIGH * 4 * j * (1 - j) : 0; }
/** Kann Waldi zur Zeit t abspringen? */
export const roofFree = (p: Paws, t: number): boolean => t - p.jump >= ROOF_JUMP && t - p.flop >= ROOF_FLOP;
/** Der nächste Stolperer ab der Zeit from, wenn niemand mehr tippt: wann und über welches Hindernis, sonst null */
export function roofTrip(bars: readonly RoofBar[], p: Paws, from: number, until: number): { t: number; bar: number } | null {
  for (let t = from; t < until; t += 1 / 120) { if (t - p.flop < ROOF_FLOP) continue; const x = roofWay(t), y = roofHigh(p, t); for (let i = Math.max(0, p.bar + 1); i < bars.length && bars[i].x < x + NOSE; i++) { const b = bars[i]; if (b.kind === 'gap' ? x > b.x + 6 && x < b.x + b.w - 6 && y < 5 : x + NOSE > b.x && x - TAIL < b.x + b.w && y < b.h) return { t, bar: i }; } }
  return null;
}
export const roofScore = (trips: number): number => (trips === 0 ? 3 : trips < ROOF_LIVES ? 2 : 1);
export const roofOpen = (s: GameState): boolean => !!s.roof && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openRoof(s: GameState, seed = (s.day * 179 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'roof'); const kit = (s.roofKit = s.roofKit === 0 ? 1 : 0); // Dächer und Hafen wechseln sich ab
  s.roof = { ...(kit ? { kit } : {}), until: s.day + ROOF_DAYS, seed }; s.roofNext = s.day + ROOF_GAP + jitter(s, 523, ROOF_SPREAD); s.events.push({ type: 'roof', how: 'start', kit });
}
/** trips: Stolperer, null abgesagt */
export function roofGo(s: GameState, trips: number | null): boolean {
  if (!roofOpen(s)) return false; const x = s.roof!; if (trips === null) { delete s.roof; return true; } if (!Number.isInteger(trips) || trips < 0 || trips > ROOF_LIVES) return false;
  const n = (x.done = roofScore(trips)); delete s.roof; addStab(s, s.player, ROOF_STAB[n]); s.events.push({ type: 'roof', how: 'done', n, kit: x.kit }); return true;
}
export function roofStep(s: GameState): void {
  const p = s.player;
  if (s.roof) { if (!roofOpen(s) || s.day > s.roof.until) delete s.roof; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.roofNext ?? ROOF_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'roof')) return;
  openRoof(s);
}
