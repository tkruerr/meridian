// Staatsorchester (nur Spieler): Die Dirigentin ist heiser, also übernimmt der Spieler. Vier Instrumente spielen eine Melodie vor, er spielt sie
// nach, in drei Runden wird sie länger. Verlieren kostet nichts. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { Band, GameState } from './types';

export const BAND_LENS = [3, 4, 6] as const, BAND_ROUNDS = 3, BAND_MISS = 3, BAND_FIRST = 140, BAND_GAP = 480, BAND_SPREAD = 170, BAND_DAYS = 20;
export const BAND_STAB = [0, 0, 1, 3] as const, BAND_MOOD = 6;
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x6d3, 0x9e3779b1) ^ Math.imul(b + 0x9f1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Melodie aus vier Instrumenten; nie dreimal dasselbe hintereinander, und in der ersten Runde nie zweimal. */
export function bandTune(seed: number): number[] {
  const l: number[] = [];
  for (let i = 0; i < BAND_LENS[BAND_ROUNDS - 1]; i++) { let v = Math.floor(frac(seed, i) * 4); if ((i < BAND_LENS[0] && v === l[i - 1]) || (v === l[i - 1] && v === l[i - 2])) v = (v + 1 + Math.floor(frac(seed, i + 50) * 3)) % 4; l.push(v); }
  return l;
}
export const bandOpen = (s: GameState): boolean => !!s.band && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const bandPart = (x: Band): number[] => x.tune.slice(0, BAND_LENS[Math.min(x.round, BAND_ROUNDS - 1)]);
export function openBand(s: GameState, seed = s.day * 19 + (s.relSeed ?? 0)): void {
  began(s, 'band');
  const team = (s.bandTeam = s.bandTeam === 0 ? 1 : 0); // Orchester und Stadtmusikanten wechseln sich ab
  s.band = { ...(team ? { team } : {}), until: s.day + BAND_DAYS, tune: bandTune(seed), round: 0, pos: 0, miss: 0 };
  s.bandNext = s.day + BAND_GAP + jitter(s, 127, BAND_SPREAD);
  s.events.push({ type: 'band', how: 'start', team });
}
/** at: Instrument 0 bis 3, -1: aufhören (vor dem ersten Ton absagen) */
export function bandPlay(s: GameState, at: number): boolean {
  if (!bandOpen(s)) return false;
  const x = s.band!;
  if (at === -1) { if (!x.round && !x.pos && !x.miss) delete s.band; else finish(s, x.round); return true; }
  if (at !== 0 && at !== 1 && at !== 2 && at !== 3) return false;
  const part = bandPart(x);
  if (part[x.pos] !== at) { x.miss++; x.pos = 0; if (x.miss >= BAND_MISS) finish(s, x.round); }
  else if (++x.pos >= part.length) { x.pos = 0; if (++x.round >= BAND_ROUNDS) finish(s, x.round); }
  return true;
}
function finish(s: GameState, n: number): void {
  const team = s.band?.team; delete s.band; addStab(s, s.player, BAND_STAB[n]);
  if (n === BAND_ROUNDS && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + BAND_MOOD);
  s.events.push({ type: 'band', how: 'done', n, team });
}
export function bandStep(s: GameState): void {
  const p = s.player;
  if (s.band) { if (!bandOpen(s) || s.day > s.band.until) delete s.band; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.bandNext ?? BAND_FIRST) || s.day % 5 || !adventure(s, 'band') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze) return;
  openBand(s);
}
