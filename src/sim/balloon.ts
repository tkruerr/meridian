// Ballonrennen (nur Spieler): Ein Nachbar fordert zum Wettflug heraus. In drei Höhen weht der Wind verschieden stark, je Runde steigt oder sinkt man
// höchstens eine Stufe und treibt dann mit dem Wind. Der Gegner nimmt immer den nächstbesten Wind; wer weiter vorausschaut, ist schneller. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { kickFoe } from './kick';
import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { BalloonRace, GameState } from './types';

export const AIR_COLS = 14, AIR_ROWS = 3, AIR_FIRST = 500, AIR_GAP = 580, AIR_SPREAD = 200, AIR_DAYS = 20, AIR_STAB = [0, 1, 2, 3] as const, AIR_REL = 8;
type At = readonly [number, number];
const frac = (a: number, b: number): number => { let h = Math.imul(a + 0x5e3, 0x9e3779b1) ^ Math.imul(b + 0xb29, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Wohin man in einer Runde kommt: Spalte und Höhe (0 oben) nach dem Treiben. */
export const airMoves = (wind: readonly (readonly number[])[], [c, r]: At): [number, number][] => [r - 1, r, r + 1].filter((q) => q >= 0 && q < AIR_ROWS).map((q) => [Math.min(AIR_COLS - 1, c + wind[q][c]), q]);
/** Der Gegner nimmt den Wind, der ihn sofort am weitesten bringt, und bleibt bei Gleichstand auf seiner Höhe. */
export const airRival = (wind: readonly (readonly number[])[], at: At): [number, number] => airMoves(wind, at).reduce((a, b) => (b[0] > a[0] || (b[0] === a[0] && b[1] === at[1]) ? b : a));
/** Runden bis ins Ziel auf dem schnellsten Weg, 99: gar nicht. */
export function airNeed(wind: readonly (readonly number[])[], from: At): number {
  let l: At[] = [from]; const seen = new Set<number>();
  for (let n = 0; n < 30 && l.length; n++) { if (l.some((q) => q[0] >= AIR_COLS - 1)) return n; const next: At[] = []; for (const q of l) for (const m of airMoves(wind, q)) { const k = m[0] * AIR_ROWS + m[1]; if (!seen.has(k)) { seen.add(k); next.push(m); } } l = next; }
  return 99;
}
const rivalNeed = (wind: number[][]): number => { let q: [number, number] = [0, 1], n = 0; while (q[0] < AIR_COLS - 1 && n < 20) { q = airRival(wind, q); n++; } return n; };
export function airField(seed: number): { wind: number[][]; par: number; foe: number } {
  let spare: { wind: number[][]; par: number; foe: number } | undefined;
  for (let k = 0; k < 1500; k++) {
    const wind = Array.from({ length: AIR_ROWS }, (_, r) => Array.from({ length: AIR_COLS }, (_, c) => { const v = frac(seed + k * 977, r * 20 + c); return v < 0.2 ? 0 : v < 0.6 ? 1 : v < 0.88 ? 2 : 3; })), par = airNeed(wind, [0, 1]), foe = rivalNeed(wind);
    if (foe >= 20 || par > 10) continue;
    if (par >= 6 && foe === par + 2) return { wind, par, foe }; // der Gegner ist zu schlagen, auch mit einem kleinen Umweg
    if (foe === par + 1 || foe === par + 3) spare ??= { wind, par, foe };
  }
  return spare ?? { wind: [[1, 0, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1]], par: 9, foe: 13 };
}
export const airOpen = (s: GameState): boolean => !!s.balloon && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.balloon.foe]?.alive && !atWar(s, s.player, s.balloon.foe);
export const airDone = (x: Pick<BalloonRace, 'me' | 'them'>): boolean => x.me[0] >= AIR_COLS - 1 || x.them[0] >= AIR_COLS - 1;
/** 3: schnellster Weg, 2: gewonnen, 1: gleichauf im Ziel, 0: der Gegner war schneller */
export const airStars = (x: BalloonRace): number => (x.me[0] < AIR_COLS - 1 ? 0 : x.them[0] >= AIR_COLS - 1 ? 1 : x.n <= x.par ? 3 : 2);
export function openBalloon(s: GameState, foe: number, seed = s.day * 43 + (s.relSeed ?? 0)): void {
  began(s, 'balloon');
  const q = airField(seed); const kit = (s.balloonKit = s.balloonKit === 0 ? 1 : 0); // Himmel und Riff wechseln sich ab
  s.balloon = { ...(kit ? { kit } : {}), foe, until: s.day + AIR_DAYS, wind: q.wind, par: q.par, me: [0, 1], them: [0, 1], n: 0 }; s.balloonNext = s.day + AIR_GAP + jitter(s, 191, AIR_SPREAD);
  s.events.push({ type: 'balloon', how: 'start', foe, kit });
}
/** row: gewünschte Höhe 0 bis 2; -1: absagen oder abbrechen */
export function airGo(s: GameState, row: number): boolean {
  if (!airOpen(s)) return false;
  const x = s.balloon!;
  if (row === -1) { delete s.balloon; if (x.n) s.events.push({ type: 'balloon', how: 'done', foe: x.foe, n: 0, kit: x.kit }); return true; }
  const to = airMoves(x.wind, x.me).find((m) => m[1] === row); if (!to) return false;
  x.me = to; x.them = airRival(x.wind, x.them); x.n++;
  if (!airDone(x)) return true;
  const n = airStars(x); delete s.balloon; addStab(s, s.player, AIR_STAB[n]); addRelation(s, s.player, x.foe, AIR_REL);
  s.events.push({ type: 'balloon', how: 'done', foe: x.foe, n, kit: x.kit });
  return true;
}
export function airStep(s: GameState): void {
  const p = s.player;
  if (s.balloon) { if (!airOpen(s) || s.day > s.balloon.until) delete s.balloon; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.balloonNext ?? AIR_FIRST) || s.day % 5 !== 3 || !adventure(s, 'balloon') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion) return;
  const foe = kickFoe(s); if (foe >= 0) openBalloon(s, foe);
}
