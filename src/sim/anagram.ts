// Der Buchstabensturm (nur Spieler, im Frieden): Der Wind hat die Buchstaben von drei Bahnhofsschildern geweht. Tippt man sie in der richtigen Reihenfolge an, hüpfen
// sie zurück aufs Schild, und der Zug darf einfahren. Zwei Orte liegen im eigenen Land, der dritte im Ausland, und dort liegt ein falscher Buchstabe dazwischen.
// Beim zweiten Mal schwimmen die Buchstaben in der Suppe, und gesucht sind Zutaten. Der Film meldet nur die Fehlgriffe. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const SIGN_FIRST = 195, SIGN_GAP = 550, SIGN_SPREAD = 170, SIGN_DAYS = 14, SIGN_STAB = [0, 1, 2, 4] as const, SIGN_FINE = 1, SIGN_GOOD = 4, SIGN_WORDS = 3;
/** Erlaubte Längen je Schild, von kurz nach lang */
export const SIGN_LEN = [[4, 5], [6, 7], [7, 9]] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x2b7, 0x9e3779b1) ^ Math.imul(b + 0x6d3, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const CLEAN = /^[A-ZÄÖÜ]{4,9}$/;
export interface SignWord { word: string; /** Nummer in der Liste, aus der das Wort stammt */ at: number }
/** Ein Wort passender Länge, das noch nicht dran war; sonst das mit der nächstbesten Länge */
function pick(list: readonly SignWord[], round: number, seed: number, had: ReadonlySet<string>): SignWord | undefined {
  const free = list.filter((w) => CLEAN.test(w.word) && !had.has(w.word)).sort((a, b) => mix(seed + round, a.at) - mix(seed + round, b.at) || a.at - b.at), [lo, hi] = SIGN_LEN[round];
  const off = (w: SignWord): number => Math.max(lo - w.word.length, w.word.length - hi, 0); return free.reduce<SignWord | undefined>((a, w) => (!a || off(w) < off(a) ? w : a), undefined);
}
/** Drei Wörter aus einer Liste, das dritte aus `far`, wenn dort eins passt */
export function signWords(near: readonly SignWord[], far: readonly SignWord[], seed: number): SignWord[] {
  const had = new Set<string>(), out: SignWord[] = []; for (let r = 0; r < SIGN_WORDS; r++) { const [a, b] = r < 2 ? [near, far] : [far, near], w = pick(a, r, seed, had) ?? pick(b, r, seed, had); if (w) { had.add(w.word); out.push(w); } } return out;
}
/** Die Städte des Landes und die Hauptstädte der anderen, in der Sprache des Spiels */
export function signTowns(s: GameState, lang: 'de' | 'en'): [SignWord[], SignWord[]] {
  const near: SignWord[] = [], far: SignWord[] = []; (s.cities ?? []).forEach((c, at) => { const o = s.owner[c.cell], word = c[lang].toUpperCase(); if (o === s.player) near.push({ word, at }); else if (o >= 0 && s.countries[o].capital === c.cell) far.push({ word, at }); }); return [near, far];
}
/** Die Buchstaben durcheinander; im letzten Wort liegt einer zu viel dabei */
export function signDeal(word: string, seed: number, extra = false): string[] {
  const l = [...word]; if (extra) { const no = [...'EARNSTILOKM'].filter((c) => !word.includes(c)); if (no.length) l.push(no[mix(seed, 91) % no.length]); }
  const out = l.map((c, i) => ({ c, k: mix(seed, i) })).sort((a, b) => a.k - b.k).map((x) => x.c); return out.join('').startsWith(word) ? out.reverse() : out;
}
/** Kommt dieser Buchstabe als nächster aufs Schild? Gleiche Buchstaben sind gleich gut */
export const signFits = (word: string, tiles: readonly string[], put: readonly number[], i: number): boolean => !put.includes(i) && tiles[i] === word[put.length];
export const signScore = (miss: number): number => (miss <= SIGN_FINE ? 3 : miss <= SIGN_GOOD ? 2 : 1);
export const signOn = (s: GameState): boolean => !!s.anagram && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openAnagram(s: GameState, seed = (s.day * 193 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'anagram'); const kit = (s.anagramKit = s.anagramKit === 0 ? 1 : 0); // Bahnhof und Suppe wechseln sich ab
  s.anagram = { ...(kit ? { kit } : {}), until: s.day + SIGN_DAYS, seed }; s.anagramNext = s.day + SIGN_GAP + jitter(s, 601, SIGN_SPREAD); s.events.push({ type: 'anagram', how: 'start', kit });
}
/** miss: Fehlgriffe, null abgesagt */
export function anagramGo(s: GameState, miss: number | null): boolean {
  if (!signOn(s)) return false; const x = s.anagram!; if (miss === null) { delete s.anagram; return true; } if (!Number.isInteger(miss) || miss < 0 || miss > 999) return false;
  const n = (x.done = signScore(miss)); delete s.anagram; addStab(s, s.player, SIGN_STAB[n]); s.events.push({ type: 'anagram', how: 'done', n, kit: x.kit }); return true;
}
export function anagramStep(s: GameState): void {
  const p = s.player;
  if (s.anagram) { if (!signOn(s) || s.day > s.anagram.until) delete s.anagram; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.anagramNext ?? SIGN_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'anagram')) return;
  openAnagram(s);
}
