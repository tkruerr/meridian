// Gänsealarm im Palastgarten (nur Spieler, im Frieden): Hinter neun Rosenhecken tauchen Gänse auf und wollen Rosen fressen, dazwischen steckt der Gärtner den Kopf heraus.
// Der Ablauf steht fest, der Film meldet am Ende, wie viele Gänse verscheucht und wie oft der Gärtner erschreckt wurde. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const GEESE_N = 26, GEESE_BEDS = 9, GEESE_FIRST = 55, GEESE_GAP = 500, GEESE_SPREAD = 160, GEESE_DAYS = 12, GEESE_STAB = [0, 1, 2, 4] as const;
/** bed Hecke 0 bis 8, at Sekunde des Auftauchens, up Sekunden sichtbar, man: der Gärtner statt einer Gans */
export interface GeesePeek { bed: number; at: number; up: number; man: boolean }
export interface GeeseShow { list: GeesePeek[]; geese: number; end: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5d1, 0x9e3779b1) ^ Math.imul(b + 0x3b9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const memo = new Map<number, GeeseShow>();
export function geeseShow(seed: number): GeeseShow {
  const old = memo.get(seed); if (old) return old; const list: GeesePeek[] = []; let at = 0.6;
  for (let i = 0; i < GEESE_N; i++) { const v = mix(seed, i), busy = list.filter((p) => p.at + p.up + 0.5 > at).map((p) => p.bed); let bed = v % GEESE_BEDS; while (busy.includes(bed)) bed = (bed + 4) % GEESE_BEDS; const u = i / GEESE_N; list.push({ bed, at, up: 2 - 0.75 * u, man: i > 3 && i % 5 === (seed + (i / 5 | 0)) % 5 }); at += (1.3 - 0.5 * u) * (0.8 + ((v >>> 6) % 41) / 100); }
  const show = { list, geese: list.filter((p) => !p.man).length, end: Math.max(...list.map((p) => p.at + p.up)) + 0.4 }; if (memo.size > 20) memo.clear(); memo.set(seed, show); return show;
}
/** Wer steckt gerade hinter dieser Hecke den Kopf heraus? -1 niemand; ein Wimpernschlag Nachsicht */
export const geeseAt = (m: GeeseShow, bed: number, t: number, gone: readonly number[]): number => m.list.findIndex((p, i) => p.bed === bed && !gone.includes(i) && t >= p.at && t <= p.at + p.up + 0.15);
export const geeseScore = (miss: number, oops: number): number => { const n = miss + 2 * oops; return n <= 3 ? 3 : n <= 9 ? 2 : 1; };
export const geeseOpen = (s: GameState): boolean => !!s.geese && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openGeese(s: GameState, seed = (s.day * 157 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'geese'); const kit = (s.geeseKit = s.geeseKit === 0 ? 1 : 0); // Palastgarten und Fischmarkt wechseln sich ab
  s.geese = { ...(kit ? { kit } : {}), until: s.day + GEESE_DAYS, seed }; s.geeseNext = s.day + GEESE_GAP + jitter(s, 515, GEESE_SPREAD); s.events.push({ type: 'geese', how: 'start', kit });
}
/** got: verscheuchte Gänse, null abgesagt; oops: erschreckter Gärtner */
export function geeseGo(s: GameState, got: number | null, oops: number): boolean {
  if (!geeseOpen(s)) return false; const x = s.geese!; if (got === null) { delete s.geese; return true; } const m = geeseShow(x.seed); if (!Number.isInteger(got) || got < 0 || got > m.geese || !Number.isInteger(oops) || oops < 0) return false;
  const n = (x.done = geeseScore(m.geese - got, oops)); delete s.geese; addStab(s, s.player, GEESE_STAB[n]); s.events.push({ type: 'geese', how: 'done', n, kit: x.kit }); return true;
}
export function geeseStep(s: GameState): void {
  const p = s.player;
  if (s.geese) { if (!geeseOpen(s) || s.day > s.geese.until) delete s.geese; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.geeseNext ?? GEESE_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'geese')) return;
  openGeese(s);
}
