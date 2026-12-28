// Tauziehen (nur Spieler, im Frieden): Zwei Mannschaften, ein Seil, dazwischen eine Pfütze. Wer genau auf den Trommelschlag zieht, zieht am stärksten. Holt die andere
// Mannschaft gerade Luft, geht es noch leichter. Zählt für den Nachbarschaftspokal. Der Befehl nennt nur, wie weit man neben dem Schlag lag. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const TUG_WIN = 10, TUG_PULLS = 9, TUG_NEAR = [18, 40, 75] as const, TUG_GAIN = [-2, 0, 1, 2] as const, TUG_FIRST = 50, TUG_GAP = 480, TUG_SPREAD = 160, TUG_DAYS = 12, TUG_STAB = [0, 1, 2, 4] as const, TUG_REL = 4;
/** 3 genau auf den Schlag, 0 völlig daneben; off in Schritten von 4 Millisekunden */
export const tugHit = (off: number): number => { const i = TUG_NEAR.findIndex((n) => Math.abs(off) <= n); return i < 0 ? 0 : 3 - i; };
/** In jedem Dreierblock holt die andere Mannschaft einmal Luft */
export const tugBreath = (seed: number, i: number): boolean => i % 3 === ((seed >> (Math.floor(i / 3) * 2)) & 3) % 3;
export const tugGain = (seed: number, i: number, hit: number): number => TUG_GAIN[hit] + (tugBreath(seed, i) ? 1 : 0);
/** Stand des Seils: 10 heißt gewonnen, minus 10 verloren */
export const tugAt = (seed: number, hits: readonly number[]): number => hits.reduce((a, h, i) => Math.max(-TUG_WIN, Math.min(TUG_WIN, a + tugGain(seed, i, h))), 0);
/** Abstand der Trommelschläge in Sekunden: Es wird immer schneller */
export const tugBeat = (i: number): number => Math.max(1, 1.7 - 0.09 * i);
export const tugScore = (at: number): number => (at > 1 ? 3 : at >= -1 ? 2 : 1);
export const tugOpen = (s: GameState): boolean => !!s.tug && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.tug.foe]?.alive && !atWar(s, s.player, s.tug.foe);
export function openTug(s: GameState, foe: number, seed = (s.day * 109 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'tug'); const kit = (s.tugKit = s.tugKit === 0 ? 1 : 0); // Festwiese und Marktplatz wechseln sich ab
  s.tug = { ...(kit ? { kit } : {}), until: s.day + TUG_DAYS, foe, seed, hits: [] }; s.tugNext = s.day + TUG_GAP + jitter(s, 499, TUG_SPREAD); s.events.push({ type: 'tug', how: 'start', foe, kit });
}
/** off: Abstand vom Trommelschlag, null vor dem ersten Zug abgesagt */
export function tugGo(s: GameState, off: number | null): boolean {
  if (!tugOpen(s)) return false; const x = s.tug!; if (off === null) { if (x.hits.length) return false; delete s.tug; return true; }
  if (!Number.isInteger(off) || Math.abs(off) > 100) return false; x.hits.push(tugHit(off)); const at = tugAt(x.seed, x.hits); if (Math.abs(at) < TUG_WIN && x.hits.length < TUG_PULLS) return true;
  const n = tugScore(at); x.done = n; delete s.tug; addStab(s, s.player, TUG_STAB[n]); addRelation(s, s.player, x.foe, TUG_REL); s.events.push({ type: 'tug', how: 'done', foe: x.foe, n, kit: x.kit }); return true;
}
export function tugStep(s: GameState): void {
  const p = s.player;
  if (s.tug) { if (!tugOpen(s) || s.day > s.tug.until) delete s.tug; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.tugNext ?? TUG_FIRST) || s.day % 5 !== 0 || enemiesOf(s, p).length || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'tug')) return;
  const foe = kickFoe(s); if (foe >= 0) openTug(s, foe);
}
