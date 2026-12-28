// Polonaise auf dem Staatsball (nur Spieler, im Frieden): Du führst die Schlange durch den Saal, und wer am Rand steht, hängt sich hinten an. Zug um Zug, damit Bild, Film und Test
// dasselbe sehen. An der Wand biegt die Schlange von selbst ab, wer in die eigenen Leute oder einen Tisch tanzt, verliert die letzten zwei. Der Film meldet nur die Länge. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const CONGA_W = 12, CONGA_H = 7, CONGA_STEPS = 72, CONGA_GOAL = 12, CONGA_GOOD = 7, CONGA_LOSE = 2, CONGA_FIRST = 85, CONGA_GAP = 560, CONGA_SPREAD = 170, CONGA_DAYS = 12, CONGA_STAB = [0, 1, 2, 4] as const;
/** 0 hoch, 1 rechts, 2 runter, 3 links */
export type Way = 0 | 1 | 2 | 3;
export type Tile = readonly [number, number];
export interface Hall { tables: Tile[]; line: Tile[]; /** wer gerade am Rand steht: Platz und laufende Nummer */ wait: { at: Tile; no: number }[]; way: Way; step: number; next: number; /** Nummern der Leute in der Schlange, ohne dich */ who: number[]; /** was in diesem Schritt geschah */ how: '' | 'join' | 'bump' }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x71f, 0x9e3779b1) ^ Math.imul(b + 0x2a3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const same = (a: Tile, b: Tile): boolean => a[0] === b[0] && a[1] === b[1];
export const congaTo = (a: Tile, w: Way): Tile => [a[0] + (w === 1 ? 1 : w === 3 ? -1 : 0), a[1] + (w === 2 ? 1 : w === 0 ? -1 : 0)];
const inside = (a: Tile): boolean => a[0] >= 0 && a[1] >= 0 && a[0] < CONGA_W && a[1] < CONGA_H;
/** Geht dort jemand oder steht dort ein Tisch? Der Letzte rückt weiter und zählt deshalb nicht. */
const busy = (h: Hall, a: Tile): boolean => h.tables.some((b) => same(a, b)) || h.line.slice(0, -1).some((b) => same(a, b));
export const congaFree = (h: Hall, a: Tile): boolean => inside(a) && !busy(h, a);
/** Sekunden für einen Schritt: Die Kapelle wird schneller */
export const congaPace = (step: number): number => 0.42 - 0.0012 * step;
function guest(h: Hall, seed: number): void {
  const no = h.next++; for (let i = 0; i < 200; i++) { const v = mix(seed * 7 + no, i), at: Tile = [v % CONGA_W, (v >>> 8) % CONGA_H]; if (Math.abs(at[0] - h.line[0][0]) + Math.abs(at[1] - h.line[0][1]) < 3 || h.tables.some((b) => same(at, b)) || h.line.some((b) => same(at, b)) || h.wait.some((b) => same(at, b.at))) continue; h.wait.push({ at, no }); return; }
}
export function congaHall(seed: number): Hall {
  const v = mix(seed, 1), h: Hall = { tables: [[3 + (v % 2), 1 + ((v >>> 4) % 2)], [7 + ((v >>> 8) % 2), 4 + ((v >>> 12) % 2)]], line: [[2, 3], [1, 3], [0, 3]], wait: [], way: 1, step: 0, next: 0, who: [0, 1], how: '' }; h.next = 2; guest(h, seed); guest(h, seed); return h;
}
/** Ein Schritt weiter; turn ist die gewünschte Richtung, umdrehen geht nicht */
export function congaMove(a: Hall, seed: number, turn?: Way): Hall {
  const h: Hall = { ...a, line: [...a.line], wait: [...a.wait], who: [...a.who], step: a.step + 1, how: '' }; if (turn !== undefined && turn % 2 !== a.way % 2) h.way = turn;
  const side = (): Way | null => { const run = (w: Way): number => { let n = 0, p = congaTo(h.line[0], w); while (congaFree(h, p)) { n++; p = congaTo(p, w); } return n; }, l = ((h.way + 3) % 4) as Way, r = ((h.way + 1) % 4) as Way, x = run(l), y = run(r); return x || y ? (x > y ? l : r) : null; };
  let to = congaTo(h.line[0], h.way); if (!inside(to)) { const w = side(); if (w !== null) { h.way = w; to = congaTo(h.line[0], w); } }
  if (!congaFree(h, to)) { // gerempelt: Die Letzten lassen los, die Schlange biegt ab; sitzt sie ganz fest, bleibt nur die Spitze
    h.how = 'bump'; h.who.splice(Math.max(0, h.who.length - CONGA_LOSE)); h.line.length = h.who.length + 1; let w = side(); if (w === null) { h.who.length = Math.min(h.who.length, 1); h.line.length = h.who.length + 1; w = side(); } if (w === null) return h; h.way = w; to = congaTo(h.line[0], w);
  }
  const i = h.wait.findIndex((g) => same(g.at, to)); h.line.unshift(to); if (i < 0) h.line.pop(); else { h.who.push(h.wait[i].no); h.wait.splice(i, 1); h.how = 'join'; if (h.who.length < CONGA_GOAL) guest(h, seed); } return h;
}
export const congaDone = (h: Hall): boolean => h.step >= CONGA_STEPS || h.who.length >= CONGA_GOAL;
export const congaScore = (n: number): number => (n >= CONGA_GOAL ? 3 : n >= CONGA_GOOD ? 2 : 1);
export const congaOpen = (s: GameState): boolean => !!s.conga && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openConga(s: GameState, seed = (s.day * 193 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'conga'); const kit = (s.congaKit = s.congaKit === 0 ? 1 : 0); // Staatsball und Stadtpark wechseln sich ab
  s.conga = { ...(kit ? { kit } : {}), until: s.day + CONGA_DAYS, seed }; s.congaNext = s.day + CONGA_GAP + jitter(s, 525, CONGA_SPREAD); s.events.push({ type: 'conga', how: 'start', kit });
}
/** guests: Leute in der Schlange am Ende, null abgesagt */
export function congaGo(s: GameState, guests: number | null): boolean {
  if (!congaOpen(s)) return false; const x = s.conga!; if (guests === null) { delete s.conga; return true; } if (!Number.isInteger(guests) || guests < 0 || guests > CONGA_GOAL) return false;
  const n = (x.done = congaScore(guests)); delete s.conga; addStab(s, s.player, CONGA_STAB[n]); s.events.push({ type: 'conga', how: 'done', n, kit: x.kit }); return true;
}
export function congaStep(s: GameState): void {
  const p = s.player;
  if (s.conga) { if (!congaOpen(s) || s.day > s.conga.until) delete s.conga; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.congaNext ?? CONGA_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'conga')) return;
  openConga(s);
}
