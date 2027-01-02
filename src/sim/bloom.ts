// Städte leben: Einmal im Monat wächst oder schrumpft jede Stadt, je nachdem, wie gut es ihr geht. Ausgebaute, satte und zufriedene
// Städte ziehen Leute an, Krieg und Hunger vertreiben sie. Wächst der Schnitt aller Städte, steigt auch das Einkommen. Ohne Zufallsstrom.

import { supplyRatio } from './cities';
import { isYoung } from './found';
import { cityLevels, grandDone } from './grand';
import { addStab } from './realm';
import { isSister } from './sister';
import { enemiesOf } from './state';
import { hasTech } from './tech';
import { NONE, type City, type GameState } from './types';

export const BLOOM_EVERY = 30, BLOOM_MAX = 2, BLOOM_MIN = 0.5; // höchstens doppelt, mindestens halb so groß wie am Anfang
export const BLOOM_INC = 0.25, BLOOM_CAP = 0.15; // Anteil des Wachstums, der beim Einkommen ankommt, und die Grenze dafür
export const BLOOM_MARKS = [500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000]; // Tsd. Einwohner
export const BLOOM_STAB = 1;
const RATE = { base: 0.003, level: 0.0015, grand: 0.005, stab: 0.0002, health: 0.004, food: 0.04, war: 0.004, held: 0.02, sister: 0.005 }, FAST = 0.04;

export type BloomWhy = 'base' | 'built' | 'mood' | 'health' | 'food' | 'war' | 'held' | 'sister';
/** Was die Stadt im Jahr wachsen oder schrumpfen lässt, als Anteile. */
export function bloomWhy(s: GameState, i: number, c = s.owner[s.cities![i].cell]): [BloomWhy, number][] {
  const x = s.cities![i];
  if (c === NONE || isYoung(x)) return [];
  const list: [BloomWhy, number][] = [
    ['base', RATE.base],
    ['built', cityLevels(x) * RATE.level + (grandDone(s, x) ? RATE.grand : 0)],
    ['mood', ((s.countries[c].stab ?? 60) - 60) * RATE.stab],
    ['health', hasTech(s, c, 'health') ? RATE.health : 0],
    ['sister', isSister(s, i) ? RATE.sister : 0],
    ['food', (supplyRatio(s, c, 0) - 1) * RATE.food],
    ['war', enemiesOf(s, c).length ? -RATE.war : 0],
    ['held', s.core[x.cell] !== c ? -RATE.held : 0],
  ];
  return list.filter(([, v]) => Math.abs(v) >= 0.0005);
}
export const bloomRate = (s: GameState, i: number): number => Math.max(-FAST, Math.min(FAST, bloomWhy(s, i).reduce((n, [, v]) => n + v, 0)));
const startPop = (x: City): number => x.from ?? x.pop;
/** Wachstum aller Städte eines Landes seit Beginn, als Anteil. */
export function bloomOf(s: GameState, c: number): number {
  let now = 0, was = 0;
  for (const x of s.cities ?? []) if (s.owner[x.cell] === c && !isYoung(x)) { now += x.pop; was += startPop(x); }
  return was > 0 ? now / was - 1 : 0;
}
export const bloomIncome = (growth: number): number => Math.max(-BLOOM_CAP, Math.min(BLOOM_CAP, growth * BLOOM_INC));
export function bloomStep(s: GameState): void {
  if (!s.cities || s.day % BLOOM_EVERY !== 12) return;
  s.cities.forEach((x, i) => {
    const c = s.owner[x.cell], was = x.pop;
    if (c === NONE || isYoung(x)) return;
    x.from ??= x.pop;
    x.pop = Math.round(Math.max(x.from * BLOOM_MIN, Math.min(x.from * BLOOM_MAX, was * (1 + (bloomRate(s, i) * BLOOM_EVERY) / 365))) * 100) / 100;
    if (c !== s.player) return;
    // Jede runde Zahl wird nur einmal gefeiert
    const mark = BLOOM_MARKS.filter((m) => x.pop >= m).pop() ?? 0;
    if (was < mark && (x.mark ?? 0) < mark) { x.mark = mark; addStab(s, c, BLOOM_STAB); s.events.push({ type: 'bloom', city: i, n: mark }); }
  });
}
