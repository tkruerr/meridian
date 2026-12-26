// Die gestohlene Krone (nur Spieler, beginnt im Frieden): eine Fortsetzungsgeschichte über einige Wochen. An drei Orten versteckt sich je eine Spur,
// "heiß" und "kalt" helfen beim Suchen. Am Ende stehen zwölf Leute am Bahnsteig, und nur zu einem passen alle Spuren. Ohne Zufallsstrom.

import { adventure, asking, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Orte mit Spuren, Verstecke je Ort (4 mal 2), Versuche je Ort, Verdächtige, Versuche am Bahnsteig */
export const HEIST_PLACES = 3, HEIST_SPOTS = 8, HEIST_LOOKS = 4, HEIST_CROWD = 12, HEIST_TRIES = 2;
export const HEIST_FIRST = 65, HEIST_GAP = 480, HEIST_SPREAD = 200, HEIST_DAYS = 12, HEIST_PAUSE = 8, HEIST_STAB = [0, 1, 2, 3] as const;
const roll = (seed: number, key: number, n: number): number => { let h = Math.imul(seed + key * 7919 + 3, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); h = Math.imul(h ^ (h >>> 13), 0x85ebca77); return ((h ^ (h >>> 16)) >>> 0) % n; };
/** Wo an diesem Ort die Spur steckt */
export const heistSpot = (seed: number, place: number): number => roll(seed, 11 + place, HEIST_SPOTS);
/** Abstand zweier Verstecke in Feldern: 0 gefunden, 1 heiß, 2 warm, darüber kalt */
export const heistHeat = (a: number, b: number): number => Math.abs((a % 4) - (b % 4)) + Math.abs(Math.floor(a / 4) - Math.floor(b / 4));
/** Merkmale in der Reihenfolge der Orte: Mantel 0 bis 2, Schuhe klein oder groß, Schirm oder Koffer */
export type HeistLook = [coat: number, big: number, bag: number];
export const heistCrowd = (seed: number): HeistLook[] => { const pool = Array.from({ length: HEIST_CROWD }, (_, i) => i), out: HeistLook[] = []; while (pool.length) { const v = pool.splice(roll(seed, 40 + pool.length, pool.length), 1)[0]; out.push([v % 3, Math.floor(v / 3) % 2, Math.floor(v / 6)]); } return out; };
export const heistThief = (seed: number): number => roll(seed, 29, HEIST_CROWD);
/** Wer noch zu den gefundenen Spuren passt */
export const heistFits = (seed: number, clue: readonly boolean[]): number[] => { const all = heistCrowd(seed), who = all[heistThief(seed)]; return all.flatMap((q, i) => (q.every((v, k) => !clue[k] || v === who[k]) ? [i] : [])); };
export const heistAlive = (s: GameState): boolean => !!s.heist && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Ein Kapitel wartet auf den Spieler (zwischen den Kapiteln ruht der Fall bis zum Tag next) */
export const heistOpen = (s: GameState): boolean => heistAlive(s) && !s.heist!.next;
export function openHeist(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0), quick = false): void {
  began(s, 'heist'); s.heist = { until: s.day + HEIST_DAYS, seed, step: 0, next: 0, tried: [], clue: [], ...(quick ? { quick } : {}) }; s.heistNext = s.day + HEIST_GAP + jitter(s, 431, HEIST_SPREAD); s.events.push({ type: 'heist', how: 'start', step: 0 });
}
function end(s: GameState, n: number): void { delete s.heist; if (HEIST_STAB[n]) addStab(s, s.player, HEIST_STAB[n]); s.events.push({ type: 'heist', how: 'done', n }); }
/** An einem Ort: Versteck at öffnen. Am Bahnsteig: Person at ansprechen. -1: die Polizei macht es allein */
export function heistGo(s: GameState, at: number): boolean {
  if (!heistOpen(s)) return false;
  const x = s.heist!; if (at === -1) { delete s.heist; return true; }
  const last = x.step >= HEIST_PLACES; if (!Number.isInteger(at) || at < 0 || at >= (last ? HEIST_CROWD : HEIST_SPOTS) || x.tried.includes(at)) return false;
  x.tried.push(at);
  if (last) { if (at === heistThief(x.seed)) end(s, x.tried.length > 1 ? 2 : 3); else if (x.tried.length >= HEIST_TRIES) end(s, 1); return true; }
  const hit = at === heistSpot(x.seed, x.step); if (!hit && x.tried.length < HEIST_LOOKS) return true;
  x.clue.push(hit); x.step++; x.tried = []; if (!x.quick) x.next = s.day + HEIST_PAUSE + jitter(s, 433 + x.step, 5); return true;
}
export function heistStep(s: GameState): void {
  const p = s.player, x = s.heist;
  if (x) {
    if (!heistAlive(s)) delete s.heist;
    else if (!x.next) { if (s.day > x.until) end(s, 0); }
    else if (s.day >= x.next && (s.day - (s.asked ?? -9) > 3 || s.day > x.next + 20)) { x.next = 0; x.until = s.day + HEIST_DAYS; asking(s); s.events.push({ type: 'heist', how: 'start', step: x.step }); }
    return;
  }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.heistNext ?? HEIST_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'heist')) return;
  openHeist(s);
}
