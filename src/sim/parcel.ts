// Hilfe aus der Luft (nur Spieler, im Frieden wie im Krieg): Vier Pakete am Fallschirm für ein eingeschneites Dorf. Das Flugzeug fliegt vorbei, und der Wind trägt das Paket
// je Pfeil einen Pfosten weiter. Bei den letzten beiden weht es oben anders als unten. Der Befehl nennt nur, wo das Flugzeug beim Abwurf war. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const PARCEL_N = 4, PARCEL_POST = 46, PARCEL_NEAR = [26, 60, 110] as const, PARCEL_TOP = 9, PARCEL_GOOD = 5, PARCEL_FIRST = 35, PARCEL_GAP = 520, PARCEL_SPREAD = 160, PARCEL_DAYS = 12, PARCEL_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x35b, 0x9e3779b1) ^ Math.imul(b + 0x50d, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Dorfplatz (400 bis 600 von 1000) und Wind oben und unten in Pfosten, nach rechts positiv */
export function parcelWind(seed: number, r: number): { goal: number; high: number; low: number } {
  const k = seed * 19 + r * 131, side = mix(k, 1) % 2 ? 1 : -1, goal = 400 + (mix(k, 2) % 5) * 50; if (r < 2) return { goal, high: 0, low: side * (r ? 2 + (mix(k, 3) % 2) : 1) };
  const same = mix(k, 5) % 3 === 0, high = (same ? side : -side) * (1 + (mix(k, 6) % 2)), low = side * (same ? 1 : 1 + (mix(k, 4) % 3)); return { goal, high, low: low + high === 0 ? low + side : low };
}
/** Abstand der Landung vom Dorfplatz, wenn das Paket bei at fällt */
export const parcelOff = (seed: number, r: number, at: number): number => { const w = parcelWind(seed, r); return at + (w.high + w.low) * PARCEL_POST - w.goal; };
/** 3 genau auf dem Platz, 0 weit im Schnee */
export const parcelPoints = (off: number): number => { const i = PARCEL_NEAR.findIndex((n) => Math.abs(off) <= n); return i < 0 ? 0 : 3 - i; };
export const parcelSum = (got: readonly number[]): number => got.reduce((a, b) => a + b, 0);
export const parcelScore = (sum: number): number => (sum >= PARCEL_TOP ? 3 : sum >= PARCEL_GOOD ? 2 : 1);
export const parcelOpen = (s: GameState): boolean => !!s.parcel && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openParcel(s: GameState, seed = (s.day * 107 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'parcel'); const kit = (s.parcelKit = s.parcelKit === 0 ? 1 : 0); // Bergdorf und Insel wechseln sich ab
  s.parcel = { ...(kit ? { kit } : {}), until: s.day + PARCEL_DAYS, seed, got: [] }; s.parcelNext = s.day + PARCEL_GAP + jitter(s, 497, PARCEL_SPREAD); s.events.push({ type: 'parcel', how: 'start', kit });
}
/** at: Lage des Flugzeugs von 0 bis 1000; -1 vor dem ersten Abwurf abgesagt */
export function parcelGo(s: GameState, at: number): boolean {
  if (!parcelOpen(s) || !Number.isInteger(at)) return false;
  const x = s.parcel!; if (at === -1) { if (x.got.length) return false; delete s.parcel; return true; } if (at < 0 || at > 1000) return false;
  x.got.push(parcelPoints(parcelOff(x.seed, x.got.length, at))); if (x.got.length < PARCEL_N) return true;
  const n = parcelScore(parcelSum(x.got)); x.done = n; delete s.parcel; addStab(s, s.player, PARCEL_STAB[n]); s.events.push({ type: 'parcel', how: 'done', n, kit: x.kit }); return true;
}
export function parcelStep(s: GameState): void {
  const p = s.player;
  if (s.parcel) { if (!parcelOpen(s) || s.day > s.parcel.until) delete s.parcel; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.parcelNext ?? PARCEL_FIRST) || s.day % 5 !== 0 || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'parcel')) return;
  openParcel(s);
}
