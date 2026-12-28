// In der Sternwarte (nur Spieler, im Frieden): Drei Sternbilder leuchten kurz auf, dann verschwinden die Linien. Wer sich das Bild gemerkt hat, verbindet die Sterne
// der Reihe nach. Dazwischen funkeln Sterne, die nicht dazugehören. Nach drei falschen Sternen zeichnet die Astronomin das Bild zu Ende. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState } from './types';

/** Punkte auf 0 bis 10 × 0 bis 8; der Linienzug schließt am Ende beim Stern `back` */
export interface ZodiacForm { id: string; at: readonly (readonly [number, number])[]; back?: number }
export const ZODIAC: readonly (readonly ZodiacForm[])[] = [
  [{ id: 'house', at: [[2, 7.4], [2, 3.4], [5, 0.4], [8, 3.4], [8, 7.4]], back: 0 }, { id: 'fish', at: [[9.4, 1.4], [4.4, 6.2], [0.4, 4], [4.4, 1.8], [9.4, 6.6]], back: 0 }, { id: 'ship', at: [[5, 0.2], [9, 4.6], [7.6, 7.4], [2.4, 7.4], [1, 4.6]], back: 0 }, { id: 'kite', at: [[1, 7.6], [5, 5.6], [8.4, 3.4], [7, 0.4], [3.2, 2]], back: 1 }, { id: 'star', at: [[5, 0.2], [7.6, 7.6], [0.8, 3], [9.2, 3], [2.4, 7.6]], back: 0 }],
  [{ id: 'crown', at: [[1.2, 7], [0.4, 1.4], [3, 4], [5, 0.4], [7, 4], [9.6, 1.4], [8.8, 7]], back: 0 }, { id: 'cat', at: [[1.4, 0.6], [3.6, 2.4], [6.4, 2.4], [8.6, 0.6], [9, 5], [5, 7.8], [1, 5]], back: 0 }, { id: 'pan', at: [[0, 0.6], [2, 1.6], [4, 2.4], [5.4, 4], [5.8, 7.2], [9.4, 7.4], [9.8, 4]], back: 3 }, { id: 'cup', at: [[7, 1.4], [1, 1.4], [1.8, 7.2], [6.2, 7.2], [6.7, 4.8], [9.2, 4.6], [9.4, 1.8]], back: 0 }, { id: 'hat', at: [[0.2, 7], [2.8, 5.4], [4, 2], [7.4, 0.4], [6, 2.8], [7.2, 5.4], [9.8, 7]], back: 0 }],
  [{ id: 'rocket', at: [[5, 0], [7.2, 2.6], [7.2, 5.4], [9.4, 7.8], [6.2, 7], [3.8, 7], [0.6, 7.8], [2.8, 5.4], [2.8, 2.6]], back: 0 }, { id: 'snail', at: [[5.4, 4], [7, 3], [7.4, 5.2], [5.4, 6.2], [3.6, 4.8], [3.6, 2.2], [6, 0.4], [9, 1.6], [9.6, 5.2], [0.2, 7.8]] }, { id: 'butterfly', at: [[5, 2.4], [1.4, 0.2], [0.2, 3.6], [3, 4.4], [2, 7.8], [5, 5.4], [8, 7.8], [7, 4.4], [9.8, 3.6], [8.6, 0.2]], back: 0 }, { id: 'whale', at: [[0.4, 4.6], [2.6, 2], [5.6, 2.6], [8.2, 3.6], [7.4, 0.6], [10.4, 0.8], [9.6, 4.4], [7, 7], [2, 7.2]], back: 0 }, { id: 'dino', at: [[0, 1.8], [1.8, 0.4], [3.2, 2.8], [6, 2.6], [8, 4.4], [10.4, 7.4], [7, 6], [3.2, 6], [1.6, 2.6]], back: 0 }],
];
export const ZODIAC_FAKES = [3, 4, 5] as const, ZODIAC_SLIPS = 3, ZODIAC_FIRST = 60, ZODIAC_GAP = 540, ZODIAC_SPREAD = 160, ZODIAC_DAYS = 12, ZODIAC_STAB = [0, 1, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5d3, 0x9e3779b1) ^ Math.imul(b + 0x2f9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Sterne der Runde: zuerst die des Bildes in Zeichenfolge, danach die überzähligen */
export function zodiacSky(seed: number, r: number): { form: ZodiacForm; stars: [number, number][] } {
  const list = ZODIAC[r], form = list[mix(seed, r) % list.length], stars = form.at.map(([x, y]): [number, number] => [x, y]), n = form.at.length + ZODIAC_FAKES[r];
  for (let g = 0; stars.length < n && g < 900; g++) { const x = -0.8 + (mix(seed + r * 17, 100 + g) % 1000) / 1000 * 11.6, y = 0.2 + (mix(seed + r * 17, 1100 + g) % 1000) / 1000 * 7.6; if (stars.every(([a, b]) => Math.hypot((a - x) * 41, (b - y) * 34) > 60 - g / 60)) stars.push([x, y]); }
  return { form, stars };
}
export const zodiacScore = (pts: number): number => (pts >= 5 ? 3 : pts >= 3 ? 2 : 1);
export const zodiacOpen = (s: GameState): boolean => !!s.zodiac && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openZodiac(s: GameState, seed = (s.day * 89 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'zodiac'); const kit = (s.zodiacKit = s.zodiacKit === 0 ? 1 : 0); // Sternwarte und Blumenwiese wechseln sich ab
  s.zodiac = { ...(kit ? { kit } : {}), until: s.day + ZODIAC_DAYS, seed, round: 0, pts: 0, pos: 1, slips: 0 }; s.zodiacNext = s.day + ZODIAC_GAP + jitter(s, 491, ZODIAC_SPREAD); s.events.push({ type: 'zodiac', how: 'start', kit });
}
/** Stern antippen. Ohne Fehler gibt ein Bild 2 Punkte, mit einem oder zweien 1, sonst keinen. -1 vor dem ersten Stern abgesagt */
export function zodiacGo(s: GameState, pick: number): boolean {
  if (!zodiacOpen(s) || !Number.isInteger(pick)) return false;
  const x = s.zodiac!; if (pick === -1) { if (x.round || x.pos > 1 || x.slips) return false; delete s.zodiac; return true; }
  const { form, stars } = zodiacSky(x.seed, x.round); if (pick < x.pos || pick >= stars.length) return false;
  if (pick === x.pos) x.pos++; else x.slips++;
  if (x.pos < form.at.length && x.slips < ZODIAC_SLIPS) return true;
  if (x.slips < ZODIAC_SLIPS) x.pts += x.slips ? 1 : 2; x.round++; x.pos = 1; x.slips = 0;
  if (x.round < ZODIAC.length) return true;
  const n = zodiacScore(x.pts); x.done = n; delete s.zodiac; addStab(s, s.player, ZODIAC_STAB[n]); s.events.push({ type: 'zodiac', how: 'done', n, kit: x.kit }); return true;
}
export function zodiacStep(s: GameState): void {
  const p = s.player;
  if (s.zodiac) { if (!zodiacOpen(s) || s.day > s.zodiac.until) delete s.zodiac; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.zodiacNext ?? ZODIAC_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'zodiac')) return;
  openZodiac(s);
}
