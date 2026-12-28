// Blinkzeichen (nur Spieler, im Krieg): Ein abgeschnittener Trupp auf dem Berg morst nachts mit der Lampe. Der Spieler liest jeden Buchstaben an
// einer Tabelle mit acht Zeichen ab, drei Wörter nacheinander. Ein Irrtum kostet nur Sterne. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const MORSE: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
/** Wörter, die auf Deutsch und Englisch gleich heißen */
export const MORSE_WORDS = [['SOS'], ['BUS', 'ARM', 'GAS', 'ZOO', 'WIND', 'BALL', 'SAND'], ['PIZZA', 'RADIO', 'TAXI', 'HOTEL', 'PANDA', 'TIGER', 'YOGA', 'KIWI']] as const, MORSE_TABLE = 8;
/** So viele Irrtümer bei einem Buchstaben, dann verrät ihn der General */
export const MORSE_HELP = 3;
export const MORSE_WAR = 12, MORSE_GAP = 430, MORSE_SPREAD = 160, MORSE_DAYS = 12, MORSE_STAB = [0, 1, 2, 4] as const;
export interface MorseSheet { word: string; table: string[] }
export function morseSheet(seed: number, round: number): MorseSheet {
  let z = 0; const roll = (k: number): number => { let h = Math.imul(seed + round * 139 + 9, 0x9e3779b1) ^ Math.imul(++z, 0x85ebca77); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return ((h ^ (h >>> 13)) >>> 0) % k; };
  const pool = MORSE_WORDS[round], word = pool[roll(pool.length)], table = [...new Set(word)], rest = Object.keys(MORSE).filter((c) => !table.includes(c) && MORSE[c].length > 1);
  while (table.length < MORSE_TABLE) table.push(rest.splice(roll(rest.length), 1)[0]);
  return { word, table: table.sort() };
}
/** Höchstens zwei Irrtümer für zwei Sterne */
export const morseScore = (miss: number): number => (!miss ? 3 : miss < 3 ? 2 : 1);
export const morseOpen = (s: GameState): boolean => !!s.morse && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMorse(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'morse'); const kit = (s.morseKit = s.morseKit === 0 ? 1 : 0); // Berghütte und Wal wechseln sich ab
  s.morse = { ...(kit ? { kit } : {}), until: s.day + MORSE_DAYS, seed, round: 0, pos: 0, miss: 0, oops: 0 }; s.morseNext = s.day + MORSE_GAP + jitter(s, 465, MORSE_SPREAD); s.events.push({ type: 'morse', how: 'start', kit });
}
/** Zeichen at der Tabelle für den Buchstaben, der gerade blinkt; -1: die Funker übernehmen */
export function morseGo(s: GameState, at: number): boolean {
  if (!morseOpen(s)) return false;
  const x = s.morse!; if (at === -1) { delete s.morse; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= MORSE_TABLE) return false;
  const q = morseSheet(x.seed, x.round); if (q.table[at] !== q.word[x.pos]) { x.miss++; if (++x.oops < MORSE_HELP) return true; }
  x.oops = 0; if (++x.pos < q.word.length) return true;
  x.pos = 0; if (++x.round < MORSE_WORDS.length) return true;
  const n = morseScore(x.miss); delete s.morse; addStab(s, s.player, MORSE_STAB[n]); s.events.push({ type: 'morse', how: 'done', n, kit: x.kit }); return true;
}
export function morseStep(s: GameState): void {
  const p = s.player;
  if (s.morse) { if (!morseOpen(s) || s.day > s.morse.until) delete s.morse; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.morseNext ?? 0) || s.day % 5 !== 1 || !enemiesOf(s, p).length || !s.wars.some((w) => (w.a === p || w.b === p) && s.day - w.start >= MORSE_WAR) || s.dilemma || s.summit || s.showdown || s.speech || s.clash || s.need || s.coup?.night || !adventure(s, 'morse')) return;
  openMorse(s);
}
