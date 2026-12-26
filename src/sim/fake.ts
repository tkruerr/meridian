// Falsches Bild im Museum (nur Spieler): Über Nacht hängt eine Fälschung an der Wand. Der Spieler vergleicht sie mit einem alten Foto und
// tippt auf die fünf Stellen, die nicht stimmen. Drei Irrtümer, dann schließt das Museum. Verlieren kostet nichts. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { Fake, GameState } from './types';

/** Jedes Bild hat 3 mal 4 Felder, in jedem steckt ein Motiv, das der Fälscher geändert haben kann. */
export const FAKE_W = 3, FAKE_H = 4, FAKE_CELLS = FAKE_W * FAKE_H, FAKE_N = 5, FAKE_MISS = 3, FAKE_PICS = 3;
export const FAKE_FIRST = 420, FAKE_GAP = 470, FAKE_SPREAD = 180, FAKE_DAYS = 20, FAKE_STAB = [0, 0, 0, 1, 1, 3] as const, FAKE_MOOD = 6;
/** Fünf Felder, verteilt über das ganze Bild: jede Zeile hat mindestens eins. */
export function fakeCells(s: GameState, seed: number): number[] {
  const l: number[] = [], pick = (i: number, n: number): number => { let h = Math.imul(seed + i * 101, 0x9e3779b1) ^ Math.imul((s.relSeed ?? 0) + i, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) % n; };
  for (let r = 0; r < FAKE_H; r++) l.push(r * FAKE_W + pick(r, FAKE_W));
  const rest = Array.from({ length: FAKE_CELLS }, (_, i) => i).filter((i) => !l.includes(i));
  while (l.length < FAKE_N) l.push(rest.splice(pick(9 + l.length, rest.length), 1)[0]);
  return l.sort((a, b) => a - b);
}
export const fakeOpen = (s: GameState): boolean => !!s.fake && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openFake(s: GameState, seed = s.day * 23 + (s.relSeed ?? 0)): void {
  began(s, 'fake');
  s.fake = { until: s.day + FAKE_DAYS, pic: Math.abs(seed) % FAKE_PICS, cells: fakeCells(s, seed), found: [], tried: [], miss: 0 };
  s.fakeNext = s.day + FAKE_GAP + jitter(s, 139, FAKE_SPREAD);
  s.events.push({ type: 'fake', how: 'start' });
}
/** at: Feld 0 bis 11; -1: gehen; -2: Hilfe, deckt eine Stelle auf und zählt wie ein Irrtum */
export function fakeLook(s: GameState, at: number): boolean {
  if (!fakeOpen(s)) return false;
  const x = s.fake!;
  if (at === -1) { if (!x.found.length && !x.miss) delete s.fake; else finish(s, x); return true; }
  if (at === -2) { const c = x.cells.find((i) => !x.found.includes(i)); if (x.miss >= FAKE_MISS - 1 || c === undefined) return false; x.miss++; x.found.push(c); }
  else if (!Number.isInteger(at) || at < 0 || at >= FAKE_CELLS || x.found.includes(at) || x.tried.includes(at)) return false;
  else if (x.cells.includes(at)) x.found.push(at);
  else { x.tried.push(at); x.miss++; }
  if (x.found.length >= FAKE_N || x.miss >= FAKE_MISS) finish(s, x);
  return true;
}
function finish(s: GameState, x: Fake): void {
  const n = x.found.length; delete s.fake; addStab(s, s.player, FAKE_STAB[n]);
  if (n === FAKE_N && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + FAKE_MOOD);
  s.events.push({ type: 'fake', how: 'done', n });
}
export function fakeStep(s: GameState): void {
  const p = s.player;
  if (s.fake) { if (!fakeOpen(s) || s.day > s.fake.until) delete s.fake; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.fakeNext ?? FAKE_FIRST) || s.day % 5 || !adventure(s, 'fake') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band) return;
  openFake(s);
}
