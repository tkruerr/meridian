// Der Drahtseilakt (nur Spieler, im Frieden): zwischen zwei Rathaustürmen über das Seil. Der Körper kippt wie ein Stab auf der Hand, je schräger, desto schneller, dazu kommen
// Windböen. Jeder Tipp nach links oder rechts stößt dagegen. Der Film rechnet mit ropeAt weiter und meldet am Ende nur die Stürze ins Netz. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const ROPE_GUSTS = 9, ROPE_GUST = 2.4, ROPE_NETS = 3, ROPE_RATE = 1.05, ROPE_KICK = 0.62, ROPE_FIRST = 85, ROPE_GAP = 540, ROPE_SPREAD = 160, ROPE_DAYS = 12, ROPE_STAB = [0, 1, 2, 4] as const;
/** Neigung a (1 ist der Sturz nach rechts, -1 nach links) und wie schnell sie wächst */
export interface Lean { a: number; v: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4e7, 0x9e3779b1) ^ Math.imul(b + 0x2d5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Wind in Böe i, von links (über 0) oder rechts; die erste ist nur ein Hauch */
export const ropeWind = (seed: number, i: number): number => { const v = mix(seed, i); return (v % 2 ? 1 : -1) * (i ? 0.1 + (0.2 + 0.018 * i) * (((v >>> 4) % 100) / 100) : 0.07); };
/** Neigung nach t Sekunden bei gleichem Wind w, geschlossen gerechnet, damit Bild und Film immer dasselbe sehen */
export function ropeAt(l: Lean, w: number, t: number): Lean { const k = ROPE_RATE, q = w / (k * k), c = Math.cosh(k * t), h = Math.sinh(k * t); return { a: (l.a + q) * c + (l.v / k) * h - q, v: (l.a + q) * k * h + l.v * c }; }
/** Sekunden bis zum Sturz, höchstens max */
export function ropeFall(l: Lean, w: number, max: number): number { for (let t = 0; t < max; t += 0.02) if (Math.abs(ropeAt(l, w, t).a) >= 1) return t; return max; }
export const ropeScore = (falls: number): number => (falls ? (falls < ROPE_NETS ? 2 : 1) : 3);
export const ropeOpen = (s: GameState): boolean => !!s.rope && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openRope(s: GameState, seed = (s.day * 167 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'rope'); const kit = (s.ropeKit = s.ropeKit === 0 ? 1 : 0); // Rathaustürme und Schiffsmasten wechseln sich ab
  s.rope = { ...(kit ? { kit } : {}), until: s.day + ROPE_DAYS, seed }; s.ropeNext = s.day + ROPE_GAP + jitter(s, 519, ROPE_SPREAD); s.events.push({ type: 'rope', how: 'start', kit });
}
/** falls: Stürze ins Netz, null abgesagt */
export function ropeGo(s: GameState, falls: number | null): boolean {
  if (!ropeOpen(s)) return false; const x = s.rope!; if (falls === null) { delete s.rope; return true; } if (!Number.isInteger(falls) || falls < 0 || falls > ROPE_NETS) return false;
  const n = (x.done = ropeScore(falls)); delete s.rope; addStab(s, s.player, ROPE_STAB[n]); s.events.push({ type: 'rope', how: 'done', n, kit: x.kit }); return true;
}
export function ropeStep(s: GameState): void {
  const p = s.player;
  if (s.rope) { if (!ropeOpen(s) || s.day > s.rope.until) delete s.rope; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.ropeNext ?? ROPE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'rope')) return;
  openRope(s);
}
