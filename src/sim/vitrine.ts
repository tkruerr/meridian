// Vitrine (nur Spieler): Jedes gut bestandene Abenteuer lässt in dieser Partie ein Erinnerungsstück da. Füllt sich die Vitrine, kommen Besucher:
// Stabilität und etwas Gold. Ohne Zufallsstrom.

import { addStab } from './realm';
import type { GameEvent, GameState } from './types';

export const KEEP_IDS = ['kick', 'outage', 'coon', 'boat', 'shred', 'cogs', 'dog', 'sock', 'lamp', 'quest', 'sweep', 'coin', 'veil', 'glyph', 'raft', 'quiz', 'four', 'floe', 'blaze', 'mole', 'feast', 'band', 'lion', 'fake', 'rat', 'balloon', 'photo', 'crest', 'town', 'crane', 'train', 'museum', 'salvo', 'cipher', 'tvduel', 'lander',
  // zweiter Schrank
  'still', 'span', 'curl', 'egg', 'gourd', 'soda', 'cargo', 'cave', 'fair', 'junction', 'pancake', 'heist', 'penpal', 'praline', 'snowball', 'dud', 'seek', 'morse', 'bike', 'sheep', 'circus', 'loaf', 'barter', 'dark', 'prank', 'incog', 'movie', 'dive', 'magic', 'cake', 'zodiac', 'shadow', 'tower', 'parcel', 'tug', 'angling', 'passes', 'atlas', 'marbles', 'suitcase', 'fireworks', 'soapbox', 'geese', 'canteen', 'rope', 'golf', 'roof', 'conga', 'maze', 'pong', 'mosaic', 'gridlock', 'paddock', 'orchard', 'anagram'] as const;
export type KeepId = (typeof KEEP_IDS)[number];
/** Ab so vielen Stücken kommen Besucher; mit dem letzten ist die Vitrine voll. */
export const KEEP_MARKS = [3, 7, 12, 17, 24, 31, 38, 45, KEEP_IDS.length] as const, KEEP_STAB = 3, KEEP_PAY = 6;
const GOOD: Partial<Record<KeepId, string>> = { kick: 'won', mole: 'caught', cipher: 'cracked' };
/** Welches Stück bringt dieses Ereignis? Zwei von drei Sternen reichen, beim Bankett drei von vier Wünschen, im TV-Duell drei von fünf und bei der Schulklasse drei von vier Antworten. */
export function keepOf(e: GameEvent): KeepId | null {
  const id = KEEP_IDS.find((k) => k === e.type); if (!id || !('how' in e)) return null;
  return (GOOD[id] ? e.how === GOOD[id] : e.how === 'done' && 'n' in e && typeof e.n === 'number' && e.n >= (id === 'tvduel' || id === 'feast' || id === 'quiz' ? 3 : 2)) ? id : null;
}
export const keepCount = (s: GameState): number => Object.keys(s.keeps ?? {}).length;
/** Nächste Marke, 0: alles voll. */
export const keepNext = (s: GameState): number => KEEP_MARKS.find((m) => m > keepCount(s)) ?? 0;
/** Nach einem Befehl des Spielers: neue Ereignisse ab `from` durchsehen. */
export function noteKeeps(s: GameState, from: number): void {
  for (const e of s.events.slice(from)) {
    const id = keepOf(e); if (!id || s.keeps?.[id] !== undefined) continue;
    (s.keeps ??= {})[id] = s.day; const n = keepCount(s), mark = (KEEP_MARKS as readonly number[]).includes(n), gold = mark ? Math.max(0, s.stats[s.player].income) * KEEP_PAY : 0;
    if (mark) { addStab(s, s.player, KEEP_STAB); s.countries[s.player].treasury += gold; }
    s.events.splice(from, 0, { type: 'keep', id, n, mark, gold }); return; // vor das Ergebnis, damit das zuletzt gemeldet wird
  }
}
