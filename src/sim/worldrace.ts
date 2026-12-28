// Die Wettkämpfe der Weltspiele zum Selberspielen. Alle außer dem Stiefelwurf sind Rennen: Ein Zeiger pendelt zwischen links und rechts, und wer genau am Rand tippt, macht einen
// kräftigen Schritt; je schneller man ist, desto schneller pendelt er. Beim Stiefelwurf zählen Winkel und Kraft. Alles ist aus dem Stand zu Beginn eines Abschnitts
// geschlossen gerechnet, damit Bild und Film dasselbe sehen. Ohne Zufallsstrom.

import { WG_EVENTS, WG_HOST_FORM, worldgamesOrder } from './worldgames';
import type { GameState, WorldSport } from './types';

export const RACE_MAX = 32, RACE_THROWS = 3, RACE_BOOT = 62;
const DRAG = 0.55, WALK = 0.012, FULL = 0.09, STEP = [0, 0.017, 0.026] as const;
/** Lauf: Weg x von 0 bis 1, Tempo v, Pendel ph (sein Sinus ist der Zeiger), letzte Seite */
export interface Run { x: number; v: number; ph: number; side: number }
export const raceStart = (): Run => ({ x: 0, v: 0, ph: 0, side: -1 });
const beat = (v: number): number => Math.PI / (0.95 - 0.33 * Math.min(1, v / FULL));
/** Stand nach dt Sekunden ohne Tipp */
export function raceAt(r: Run, dt: number): Run { const f = Math.exp(-DRAG * dt); return { x: r.x + WALK * dt + (r.v / DRAG) * (1 - f), v: r.v * f, ph: r.ph + beat(r.v) * dt, side: r.side }; }
/** Sekunden bis ins Ziel, höchstens max */
export function raceEnd(r: Run, max: number): number { if (raceAt(r, max).x < 1) return max; let a = 0, b = max; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (raceAt(r, m).x < 1) a = m; else b = m; } return b; }
/** Ein Tipp: hit 2 genau am Rand, 1 noch gut, 0 gestolpert (zu früh oder zweimal dieselbe Seite) */
export function raceTap(r: Run, form = 0): { run: Run; hit: number } {
  const m = Math.sin(r.ph), side = m < 0 ? -1 : 1, hit = side === r.side || Math.abs(m) < 0.68 ? 0 : Math.abs(m) > 0.9 ? 2 : 1;
  return hit ? { hit, run: { ...r, v: r.v + STEP[hit] * (1 + 0.5 * form), side } } : { hit, run: { ...r, v: r.v * 0.7 } };
}
const odd = (a: number, b: number): number => { let h = Math.imul(a + 0x51d, 0x9e3779b1) ^ Math.imul(b + 0x2b7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
/** Wie gut dein Team in Form ist: Training und eigenes Publikum */
export const raceForm = (s: GameState): number => { const g = s.worldgames!; return g.form + (g.host === s.player ? WG_HOST_FORM : 0); };
/** Die vier Gegner, der stärkste zuerst, so wie sie auch die Medaillen bekommen, mit Zeit in Sekunden oder Weite in Metern */
export function raceFoes(s: GameState): { c: number; v: number }[] {
  const g = s.worldgames!, boot = g.list![g.i] === 'boot'; return worldgamesOrder(s).map((c, i) => { const q = odd(c * 31 + g.n, g.i * 7 + i); return { c, v: boot ? Math.round(([56.5, 49, 41, 32][i] - 3 * q) * 10) / 10 : [16.2, 18.6, 21.6, 25.5][i] + 1.4 * q }; });
}
export const racePlace = (sport: WorldSport, foes: readonly { v: number }[], mine: number): number => 1 + foes.filter((f) => (sport === 'boot' ? f.v > mine : f.v < mine)).length;
export const raceMedal = (place: number): number => Math.max(0, 4 - place);
const tri = (u: number): number => { const q = u % 2; return q < 1 ? q : 2 - q; };
/** Stiefelwurf: Winkel in Grad und Kraft nach t Sekunden, daraus die Weite */
export const bootAngle = (t: number): number => 10 + 72 * tri(t / 2.2);
export const bootForce = (t: number): number => tri(t / 1.3);
export const bootFar = (a: number, f: number, form = 0): number => Math.round(RACE_BOOT * Math.sin((a * Math.PI) / 90) * (0.25 + 0.75 * f) * (1 + 0.25 * form) * 10) / 10;
/** Zum Üben: der letzte Wettkampf der Spiele, sofort bereit */
export function openRace(s: GameState, seed: number): void {
  const list: WorldSport[] = ['tub', 'cheese', 'boot', 'chair', 'cycle', 'sack', 'stairs', 'waiter', 'pull', 'stilt'], near = [...s.stats[s.player].neighbors, ...s.countries.keys()].filter((c, i, l) => c !== s.player && s.countries[c]?.alive && l.indexOf(c) === i).slice(0, 4);
  s.worldgames = { n: seed % 89, phase: 'run', next: s.day, card: 'event', until: s.day + 25, form: 0, i: WG_EVENTS - 1, mine: 0, foes: near.map((c) => ({ c, p: 0 })), list: [0, 1, 2].map((i) => list[(seed + i) % list.length]) };
}
