// Ostereier suchen (nur Spieler): Rund um Ostern kommen die Kinder der Stadt in den Palastgarten. Vier Eier sind versteckt, und jedes leere Versteck
// verrät, wie viele Schritte es bis zum nächsten Ei sind. Je weniger Fehlgriffe, desto mehr Lohn. Einmal im Jahr, ohne Zufallsstrom.

import { ASK_GAPS, asking, festive, grim, rate } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const EGG_W = 6, EGG_H = 5, EGG_N = 4, EGG_DAYS = 12, EGG_MISS = 12, EGG_YEAR = 1700, EGG_FIRST = 30;
/** Lohn nach Fehlgriffen: höchstens 5 gibt drei Sterne, höchstens 8 zwei, sonst einen; nach EGG_MISS finden die Kinder den Rest */
export const EGG_STAB = [0, 1, 2, 3] as const, EGG_GOOD = [99, EGG_MISS - 1, 8, 5] as const;
export const eggSteps = (a: number, b: number): number => Math.abs((a % EGG_W) - (b % EGG_W)) + Math.abs(Math.floor(a / EGG_W) - Math.floor(b / EGG_W));
/** Verstecke der Eier, nie direkt nebeneinander */
export function eggSpots(seed: number): number[] { const out: number[] = []; let h = (Math.imul(seed + 29, 0x9e3779b1) ^ 0x51ed270b) >>> 0; while (out.length < EGG_N) { h = (Math.imul(h ^ (h >>> 15), 0x85ebca77) + 0x6d2b79f5) >>> 0; const c = (h >>> 9) % (EGG_W * EGG_H); if (out.every((o) => eggSteps(o, c) > 1)) out.push(c); } return out; }
export const eggLeft = (seed: number, tried: readonly number[]): number[] => eggSpots(seed).filter((c) => !tried.includes(c));
/** Schritte bis zum nächsten Ei, das noch versteckt ist */
export const eggNear = (seed: number, tried: readonly number[], cell: number): number => Math.min(...eggLeft(seed, tried).map((e) => eggSteps(e, cell)));
export const eggMiss = (seed: number, tried: readonly number[]): number => { const l = eggSpots(seed); return tried.filter((c) => !l.includes(c)).length; };
export const eggGrade = (miss: number): number => ([3, 2] as const).find((n) => miss <= EGG_GOOD[n]) ?? 1;
/** Ostersonntag nach der Gaußschen Formel (Meeus) als Millisekunden */
export function easter(y: number): number {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}
/** Von zehn Tagen vor bis zwei Wochen nach Ostern */
export function eggSeason(s: GameState): boolean { const d = Date.parse(s.startDate + 'T00:00:00Z') + s.day * 864e5, y = new Date(d).getUTCFullYear(), off = (d - easter(y)) / 864e5; return y >= EGG_YEAR && off >= -10 && off <= 14; }
export const eggOpen = (s: GameState): boolean => !!s.egg && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openEgg(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void { asking(s); s.adventure = s.day; s.egg = { until: s.day + EGG_DAYS, seed, tried: [] }; s.eggNext = s.day + 300; s.events.push({ type: 'egg', how: 'start' }); }
/** cell: Versteck 0 bis 29; -1: die Kinder suchen allein */
export function eggGo(s: GameState, cell: number): boolean {
  if (!eggOpen(s)) return false;
  const x = s.egg!; if (cell === -1) { delete s.egg; return true; }
  if (!Number.isInteger(cell) || cell < 0 || cell >= EGG_W * EGG_H || x.tried.includes(cell)) return false;
  x.tried.push(cell); const miss = eggMiss(x.seed, x.tried); if (eggLeft(x.seed, x.tried).length && miss < EGG_MISS) return true;
  const n = eggGrade(miss); delete s.egg; addStab(s, s.player, EGG_STAB[n]); s.events.push({ type: 'egg', how: 'done', n });
  return true;
}
export function eggStep(s: GameState): void {
  const p = s.player;
  if (s.egg) { if (!eggOpen(s) || s.day > s.egg.until) delete s.egg; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.eggNext ?? EGG_FIRST) || !eggSeason(s) || !festive(s, 'egg') || grim(s) || (s.asked !== undefined && s.day - s.asked < ASK_GAPS[rate(s)] * 0.5) || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.floe || s.still || s.span || s.curl || s.coup?.night) return;
  openEgg(s);
}
