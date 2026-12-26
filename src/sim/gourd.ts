// Kürbisfest (nur Spieler): Einmal im Herbst soll der Spieler auf dem Erntemarkt den schwersten und den zweitschwersten Kürbis finden. Die Größe täuscht,
// nur die Waage sagt die Wahrheit, und sie darf siebenmal benutzt werden. Wer klug vergleicht, schafft es immer. Ohne Zufallsstrom.

import { ASK_GAPS, asking, festive, grim, rate } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const GOURD_N = 6, GOURD_TRIES = 7, GOURD_DAYS = 12, GOURD_FIRST = 30;
/** Lohn: 1 Gold daneben, 2 Gold richtig, 3 Gold und Silber richtig */
export const GOURD_STAB = [0, 1, 2, 3] as const;
const mix = (seed: number, salt: number): number[] => { const l = Array.from({ length: GOURD_N }, (_, i) => i), out: number[] = []; let h = (Math.imul(seed + salt, 0x9e3779b1) ^ 0x7f4a7c15) >>> 0; while (l.length) { h = (Math.imul(h ^ (h >>> 15), 0x85ebca77) + 0x6d2b79f5) >>> 0; out.push(...l.splice((h >>> 9) % l.length, 1)); } return out; };
/** Rang des Gewichts je Kürbis: 0 leicht bis 5 schwer */
export const gourdHeavy = (seed: number): number[] => mix(seed, 41);
/** Rang der Größe je Kürbis: hat mit dem Gewicht nichts zu tun */
export const gourdBig = (seed: number): number[] => mix(seed, 97);
export const gourdTop = (seed: number): [number, number] => { const l = gourdHeavy(seed); return [l.indexOf(GOURD_N - 1), l.indexOf(GOURD_N - 2)]; };
export const gourdGrade = (seed: number, gold: number, silver: number): number => { const [a, b] = gourdTop(seed); return gold !== a ? 1 : silver === b ? 3 : 2; };
/** Erntezeit: 20. September bis 5. November */
export function gourdSeason(s: GameState): boolean { const d = new Date(s.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + s.day); const v = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); return v >= 920 && v <= 1105; }
export const gourdOpen = (s: GameState): boolean => !!s.gourd && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openGourd(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void { asking(s); s.adventure = s.day; s.gourd = { until: s.day + GOURD_DAYS, seed, weighed: [] }; s.gourdNext = s.day + 300; s.events.push({ type: 'gourd', how: 'start' }); }
/** act weigh: a gegen b wiegen; prize: a bekommt Gold, b Silber; no: abgesagt */
export function gourdGo(s: GameState, act: 'weigh' | 'prize' | 'no', a = -1, b = -1): boolean {
  if (!gourdOpen(s)) return false;
  const x = s.gourd!; if (act === 'no') { delete s.gourd; return true; }
  if (![a, b].every((v) => Number.isInteger(v) && v >= 0 && v < GOURD_N) || a === b) return false;
  if (act === 'weigh') { if (x.weighed.length >= GOURD_TRIES) return false; x.weighed.push([a, b]); return true; }
  const n = gourdGrade(x.seed, a, b); delete s.gourd; addStab(s, s.player, GOURD_STAB[n]); s.events.push({ type: 'gourd', how: 'done', n });
  return true;
}
export function gourdStep(s: GameState): void {
  const p = s.player;
  if (s.gourd) { if (!gourdOpen(s) || s.day > s.gourd.until) delete s.gourd; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.gourdNext ?? GOURD_FIRST) || !gourdSeason(s) || !festive(s, 'gourd') || grim(s) || (s.asked !== undefined && s.day - s.asked < ASK_GAPS[rate(s)] * 0.5) || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.floe || s.still || s.span || s.curl || s.egg || s.coup?.night) return;
  openGourd(s);
}
