// Die Zaubershow (nur Spieler, im Frieden): Der Zauberer Fidibus bittet auf die Bühne, fünf Tricks. Mal wandert ein Kaninchen unter vertauschten Hüten, mal fehlt nach dem
// Zaubertuch ein Ding auf dem Tisch. Wer genau hinsieht, durchschaut jeden Trick. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const MAGIC_THINGS = ['cup', 'candle', 'key', 'clock', 'banana', 'cactus', 'shoe', 'brolly', 'bell', 'duck'] as const;
/** Je Trick: Hüte und Tausche (hats) oder so viele Dinge auf dem Tisch (n) */
export const MAGIC_ROUNDS: readonly ({ hats: number; swaps: number; pace: number } | { n: number })[] = [{ hats: 3, swaps: 4, pace: 0.8 }, { n: 5 }, { hats: 3, swaps: 8, pace: 0.56 }, { n: 7 }, { hats: 4, swaps: 10, pace: 0.5 }];
export const MAGIC_CHOICES = 4, MAGIC_FIRST = 60, MAGIC_GAP = 540, MAGIC_SPREAD = 160, MAGIC_DAYS = 12, MAGIC_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3d7, 0x9e3779b1) ^ Math.imul(b + 0x2c5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export interface HatTrick { hats: number; start: number; swaps: [number, number][]; right: number }
export interface GoneTrick { items: number[]; gone: number; choices: number[]; right: number }
export function hatTrick(seed: number, r: number): HatTrick {
  const d = MAGIC_ROUNDS[r]; if (!('hats' in d)) throw new Error('kein Huttrick');
  const start = mix(seed, r * 100) % d.hats, swaps: [number, number][] = []; let at = start, last = '', idle = 0;
  for (let i = 0; i < d.swaps; i++) {
    // Nie zweimal dasselbe Paar, und spätestens jedes zweite Mal ist das Kaninchen dabei
    const pairs: [number, number][] = []; for (let a = 0; a < d.hats; a++) for (let b = a + 1; b < d.hats; b++) if (`${a}${b}` !== last && (!idle || a === at || b === at)) pairs.push([a, b]);
    const [a, b] = pairs[mix(seed, r * 100 + i + 1) % pairs.length]; swaps.push([a, b]); last = `${a}${b}`; if (at === a) { at = b; idle = 0; } else if (at === b) { at = a; idle = 0; } else idle++;
  }
  return { hats: d.hats, start, swaps, right: at };
}
export function goneTrick(seed: number, r: number): GoneTrick {
  const d = MAGIC_ROUNDS[r]; if (!('n' in d)) throw new Error('kein Tuchtrick');
  const all = MAGIC_THINGS.map((_, i) => i).sort((a, b) => mix(seed, r * 100 + a) - mix(seed, r * 100 + b)), items = all.slice(0, d.n), gone = items[mix(seed, r * 100 + 50) % d.n];
  const choices = [gone, ...all.slice(d.n, d.n + MAGIC_CHOICES - 1)].sort((a, b) => mix(seed, r * 100 + 60 + a) - mix(seed, r * 100 + 60 + b));
  return { items, gone, choices, right: choices.indexOf(gone) };
}
export const magicRight = (seed: number, r: number): number => ('hats' in MAGIC_ROUNDS[r] ? hatTrick(seed, r).right : goneTrick(seed, r).right);
export const magicScore = (hits: number): number => (hits >= 4 ? 3 : hits >= 2 ? 2 : 1);
export const magicOpen = (s: GameState): boolean => !!s.magic && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openMagic(s: GameState, seed = s.day * 89 + (s.relSeed ?? 0)): void {
  began(s, 'magic'); const kit = (s.magicKit = s.magicKit === 0 ? 1 : 0); // Theater und Riff wechseln sich ab
  s.magic = { ...(kit ? { kit } : {}), until: s.day + MAGIC_DAYS, seed, round: 0, hits: 0 }; s.magicNext = s.day + MAGIC_GAP + jitter(s, 487, MAGIC_SPREAD); s.events.push({ type: 'magic', how: 'start', kit });
}
/** Antwort auf den Trick: Nummer des Huts oder der Wahl; -1 vor dem ersten Trick abgesagt */
export function magicGo(s: GameState, pick: number): boolean {
  if (!magicOpen(s) || !Number.isInteger(pick)) return false;
  const x = s.magic!; if (pick === -1) { if (x.round) return false; delete s.magic; return true; }
  const d = MAGIC_ROUNDS[x.round]; if (pick < 0 || pick >= ('hats' in d ? d.hats : MAGIC_CHOICES)) return false;
  if (pick === magicRight(x.seed, x.round)) x.hits++; x.round++;
  if (x.round < MAGIC_ROUNDS.length) return true;
  const n = magicScore(x.hits); x.done = n; delete s.magic; addStab(s, s.player, MAGIC_STAB[n]); s.events.push({ type: 'magic', how: 'done', n, kit: x.kit }); return true;
}
export function magicStep(s: GameState): void {
  const p = s.player;
  if (s.magic) { if (!magicOpen(s) || s.day > s.magic.until) delete s.magic; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.magicNext ?? MAGIC_FIRST) || s.day % 5 !== 3 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'magic')) return;
  openMagic(s);
}
