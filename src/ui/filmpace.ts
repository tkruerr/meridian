// Wie fein die Filmbühne zeichnet: 0 voll, 1 geringere Auflösung ohne Rundung kleiner Formen, 2 noch gröber. Auf langsamen Geräten zählt eine flüssige Bewegung mehr
// als ein scharfer Rand, sonst trifft man bei den Spielen den richtigen Augenblick nicht.

import { gfxLevel, gfxMode, median } from '../render/quality';

export const FILM_K = [1.5, 1, 0.75] as const, FILM_FINE = [16, 40, 1e9] as const, FILM_SAMPLES = 40, FILM_SLOW_MS = 52; // gezeichnet wird alle 33 bis 40 ms
const gaps: number[] = [];
let level = 0, sum = 0;
/** Die Einstellung „hoch“ gilt immer; sonst beginnt ein Gerät, das schon bei der Karte zu langsam war, eine Stufe tiefer */
export const filmLevel = (): 0 | 1 | 2 => (gfxMode() === 'high' ? 0 : Math.max(level, gfxLevel() < 2 ? 1 : 0)) as 0 | 1 | 2;
/** Zeit seit dem letzten gezeichneten Bild; lange Pausen (Film eben geöffnet, Fenster verdeckt) zählen nicht */
export function filmGap(ms: number): void {
  if (ms <= 0 || ms > 400 || gfxMode() === 'high') return; gaps.push(ms); sum += ms; if (gaps.length < FILM_SAMPLES && (sum < 2000 || gaps.length < 8)) return; // ganz langsame Geräte sollen nicht lange warten
  const slow = median(gaps) > FILM_SLOW_MS; gaps.length = sum = 0; if (slow) level = Math.min(2, filmLevel() + 1);
}
export const resetFilmPace = (): void => { gaps.length = sum = level = 0; };
