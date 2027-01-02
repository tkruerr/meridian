// Spürhund Bello (nur Spieler): Zwei Schulkinder haben sich im Nebel verlaufen. Der Spieler schickt den Hund auf ein Feld, und der zeigt, wie viele
// Schritte es von dort noch sind. Wer die Hinweise verbindet, findet sie schnell. Am Ende werden sie immer gefunden. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { DogJob, GameState } from './types';

export const DOG_W = 8, DOG_H = 4, DOG_CELLS = DOG_W * DOG_H, DOG_MAX = 9, DOG_FIRST = 105, DOG_GAP = 500, DOG_SPREAD = 160, DOG_DAYS = 12, DOG_STAB = [0, 1, 2, 3] as const, DOG_MOOD = 3;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x3b9, 0x9e3779b1) ^ Math.imul(b + 0x557, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Schritte von Feld zu Feld, nie schräg */
export const dogFar = (a: number, b: number): number => Math.abs((a % DOG_W) - (b % DOG_W)) + Math.abs(Math.floor(a / DOG_W) - Math.floor(b / DOG_W));
/** Die Kinder sitzen nie genau in der Mitte, sonst findet sie der erste Versuch zu oft. */
export function dogSpot(seed: number): number { for (let i = 0; ; i++) { const k = mix(seed, i) % DOG_CELLS; if (dogFar(k, 11) > 1 && dogFar(k, 20) > 1) return k; } }
/** Felder, auf denen die Kinder nach allen Hinweisen noch sein können */
export const dogMaybe = (x: Pick<DogJob, 'at' | 'seen'>): number[] => Array.from({ length: DOG_CELLS }, (_, i) => i).filter((i) => x.seen.every((k) => k !== i && dogFar(k, i) === dogFar(k, x.at)));
export const dogStars = (tries: number): number => (tries <= 4 ? 3 : tries <= 6 ? 2 : 1);
export const dogOpen = (s: GameState): boolean => !!s.dog && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openDog(s: GameState, seed = s.day * 61 + (s.relSeed ?? 0)): void {
  began(s, 'dog'); const kit = (s.dogKit = s.dogKit === 0 ? 1 : 0); // Wald und Berge wechseln sich ab
  s.dog = { ...(kit ? { kit } : {}), until: s.day + DOG_DAYS, at: dogSpot(seed), seen: [] }; s.dogNext = s.day + DOG_GAP + jitter(s, 229, DOG_SPREAD); s.events.push({ type: 'dog', how: 'start', kit });
}
/** at: Feld 0 bis 31; -1: die Bergwacht machen lassen */
export function dogGo(s: GameState, at: number): boolean {
  if (!dogOpen(s)) return false;
  const x = s.dog!; if (at === -1) { delete s.dog; return true; }
  if (!Number.isInteger(at) || at < 0 || at >= DOG_CELLS || x.seen.includes(at)) return false;
  x.seen.push(at); if (at !== x.at && x.seen.length < DOG_MAX) return true;
  const n = at === x.at ? dogStars(x.seen.length) : 1; delete s.dog; addStab(s, s.player, DOG_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + DOG_MOOD);
  s.events.push({ type: 'dog', how: 'done', n, kit: x.kit });
  return true;
}
export function dogStep(s: GameState): void {
  const p = s.player;
  if (s.dog) { if (!dogOpen(s) || s.day > s.dog.until) delete s.dog; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.dogNext ?? DOG_FIRST) || s.day % 5 !== 1 || !adventure(s, 'dog') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs) return;
  openDog(s);
}
