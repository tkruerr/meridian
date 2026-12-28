// Leuchtturm im Sturm (nur Spieler): Drei Schiffe finden den Hafen nicht. Der Lichtstrahl läuft über drehbare Spiegel auf Bojen, der Spieler dreht
// sie, bis das Licht das Schiff trifft. Der Strahl ist immer zu sehen. Am Ende kommen alle heil an. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState, LampJob } from './types';

export const LAMP_W = 7, LAMP_H = 4, LAMP_CELLS = LAMP_W * LAMP_H, LAMP_ROUNDS = 3, LAMP_SPARE = 6, LAMP_FIRST = 120, LAMP_GAP = 500, LAMP_SPREAD = 160, LAMP_DAYS = 12, LAMP_STAB = [0, 1, 2, 3] as const, LAMP_MOOD = 3;
/** Felder: 0 Wasser, 1 Spiegel /, 2 Spiegel \, 3 Fels, 4 Schiff */
export interface LampSea { sea: readonly number[]; row: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4c7, 0x9e3779b1) ^ Math.imul(b + 0x1d9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Felder, die der Strahl der Reihe nach trifft; hit: Er endet am Schiff. out: Richtung, in der er das Meer verlässt */
export function lampRay(x: LampSea): { path: number[]; hit: boolean; out: readonly [number, number] | null } {
  let c = 0, r = x.row, dx = 1, dy = 0; const path: number[] = [];
  for (let n = 0; n < LAMP_CELLS * 4; n++) {
    if (c < 0 || c >= LAMP_W || r < 0 || r >= LAMP_H) return { path, hit: false, out: [dx, dy] };
    const k = r * LAMP_W + c, v = x.sea[k]; path.push(k);
    if (v === 3 || v === 4) return { path, hit: v === 4, out: null };
    if (v === 1) [dx, dy] = [-dy, -dx]; else if (v === 2) [dx, dy] = [dy, dx];
    c += dx; r += dy;
  }
  return { path, hit: false, out: null };
}
/** Die wenigsten Drehungen bis zum Schiff, als Liste von Feldern; null, wenn es keinen Weg gibt */
export function lampFix(x: LampSea): number[] | null {
  const m = x.sea.flatMap((v, i) => (v === 1 || v === 2 ? [i] : [])); let best: number[] | null = null;
  for (let q = 0; q < 1 << m.length; q++) { const turn = m.filter((_, i) => q & (1 << i)); if (best && turn.length >= best.length) continue; if (lampRay({ row: x.row, sea: lampTurn(x.sea, turn) }).hit) best = turn; }
  return best;
}
export const lampTurn = (sea: readonly number[], turn: readonly number[]): number[] => sea.map((v, i) => (turn.includes(i) ? 3 - v : v));
/** Je Runde mehr Spiegel; zu lösen mit mindestens 1, 2 und 3 Drehungen */
export function lampSea(seed: number, round: number): Pick<LampJob, 'sea' | 'row' | 'best'> {
  const mirrors = 4 + round, need = 1 + round;
  for (let i = 0; ; i++) {
    const sea = Array<number>(LAMP_CELLS).fill(0), row = mix(seed + round * 31, i * 64) % LAMP_H; let n = 0;
    const put = (v: () => number): void => { for (;;) { const k = mix(seed + round * 31, i * 64 + ++n) % LAMP_CELLS; if (!sea[k] && k !== row * LAMP_W) { sea[k] = v(); return; } } };
    for (let q = 0; q < mirrors; q++) put(() => 1 + (mix(seed + round * 31, i * 64 + ++n) >>> 5) % 2);
    for (let q = 0; q < 3; q++) put(() => 3);
    put(() => 4); const m = sea.flatMap((v, k) => (v === 1 || v === 2 ? [k] : []));
    // Erst eine Lösung über genug Spiegel suchen, dann genau so viele davon verdrehen
    for (let q = 0; q < 1 << mirrors; q++) {
      const done = lampTurn(sea, m.filter((_, k) => q & (1 << k))), ray = lampRay({ sea: done, row }), used = m.filter((k) => ray.path.includes(k));
      if (!ray.hit || used.length < need) continue;
      const x = { sea: lampTurn(done, used.slice(-need)), row }; if (lampFix(x)?.length === need) return { ...x, best: need };
    }
  }
}
export const lampStars = (over: number): number => (over <= 1 ? 3 : over <= 5 ? 2 : 1);
export const lampOpen = (s: GameState): boolean => !!s.lamp && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openLamp(s: GameState, seed = s.day * 71 + (s.relSeed ?? 0)): void {
  began(s, 'lamp'); const kit = (s.lampKit = s.lampKit === 0 ? 1 : 0); // Leuchtturm und Theater wechseln sich ab
  s.lamp = { ...(kit ? { kit } : {}), until: s.day + LAMP_DAYS, seed, round: 0, turns: 0, over: 0, ...lampSea(seed, 0) }; s.lampNext = s.day + LAMP_GAP + jitter(s, 239, LAMP_SPREAD); s.events.push({ type: 'lamp', how: 'start', kit });
}
/** at: Feld eines Spiegels; -1: die Küstenwache machen lassen */
export function lampGo(s: GameState, at: number): boolean {
  if (!lampOpen(s)) return false;
  const x = s.lamp!; if (at === -1) { delete s.lamp; return true; }
  if (x.sea[at] !== 1 && x.sea[at] !== 2) return false;
  x.sea = lampTurn(x.sea, [at]); x.turns++;
  if (!lampRay(x).hit && x.turns < x.best + LAMP_SPARE) return true;
  x.over += x.turns - x.best; x.round++; x.turns = 0;
  if (x.round < LAMP_ROUNDS) { Object.assign(x, lampSea(x.seed, x.round)); return true; }
  const n = lampStars(x.over); delete s.lamp; addStab(s, s.player, LAMP_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + LAMP_MOOD);
  s.events.push({ type: 'lamp', how: 'done', n, kit: x.kit });
  return true;
}
export function lampStep(s: GameState): void {
  const p = s.player;
  if (s.lamp) { if (!lampOpen(s) || s.day > s.lamp.until) delete s.lamp; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.lampNext ?? LAMP_FIRST) || s.day % 5 !== 3 || !adventure(s, 'lamp') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock) return;
  openLamp(s);
}
