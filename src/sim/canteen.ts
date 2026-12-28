// Die Feldküche (nur Spieler, im Frieden wie im Krieg): Neun Hungrige stehen an, jeder zeigt in einer Sprechblase, was auf sein Tablett soll. Die Reihenfolge ist egal, aber die
// Geduld ist kurz. Der Film meldet am Ende, wie viele satt wurden und wie oft etwas danebenging. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const CANTEEN_N = 9, CANTEEN_FOOD = 6, CANTEEN_SPILL = 3, CANTEEN_FIRST = 50, CANTEEN_GAP = 480, CANTEEN_SPREAD = 160, CANTEEN_DAYS = 12, CANTEEN_STAB = [0, 1, 2, 4] as const;
/** want: Speisen 0 bis 5, eine kann doppelt vorkommen; time: Geduld in Sekunden */
export interface CanteenGuest { want: number[]; time: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b3, 0x9e3779b1) ^ Math.imul(b + 0x1f7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export function canteenQueue(seed: number): CanteenGuest[] {
  return Array.from({ length: CANTEEN_N }, (_, i) => {
    const len = i < 2 ? 2 : i < 5 ? 3 : i < 8 ? 4 : 5, want: number[] = []; for (let q = 0; want.length < len; q++) { const f = mix(seed, i * 31 + q) % CANTEEN_FOOD, n = want.filter((w) => w === f).length; if (!n || (n === 1 && new Set(want).size === want.length && i > 3)) want.push(f); }
    return { want: want.sort((a, b) => a - b), time: (3.4 + 0.95 * len) * (1.12 - 0.035 * i) };
  });
}
/** Was auf dem Tablett noch fehlt */
export const canteenLeft = (g: CanteenGuest, have: readonly number[]): number[] => { const out = [...g.want]; for (const f of have) { const i = out.indexOf(f); if (i >= 0) out.splice(i, 1); } return out; };
export const canteenScore = (served: number, spilt: number): number => { const n = 2 * (CANTEEN_N - served) + spilt; return n <= 3 ? 3 : n <= 9 ? 2 : 1; };
export const canteenOpen = (s: GameState): boolean => !!s.canteen && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openCanteen(s: GameState, seed = (s.day * 163 + (s.relSeed ?? 0)) % 1e6): void {
  began(s, 'canteen'); const kit = (s.canteenKit = s.canteenKit === 0 ? 1 : 0); // Feldküche und Gespensterimbiss wechseln sich ab
  s.canteen = { ...(kit ? { kit } : {}), until: s.day + CANTEEN_DAYS, seed }; s.canteenNext = s.day + CANTEEN_GAP + jitter(s, 517, CANTEEN_SPREAD); s.events.push({ type: 'canteen', how: 'start', kit });
}
/** served: satt geworden, null abgesagt; spilt: danebengegriffen */
export function canteenGo(s: GameState, served: number | null, spilt: number): boolean {
  if (!canteenOpen(s)) return false; const x = s.canteen!; if (served === null) { delete s.canteen; return true; } if (!Number.isInteger(served) || served < 0 || served > CANTEEN_N || !Number.isInteger(spilt) || spilt < 0) return false;
  const n = (x.done = canteenScore(served, spilt)); delete s.canteen; addStab(s, s.player, CANTEEN_STAB[n]); s.events.push({ type: 'canteen', how: 'done', n, kit: x.kit }); return true;
}
export function canteenStep(s: GameState): void {
  const p = s.player;
  if (s.canteen) { if (!canteenOpen(s) || s.day > s.canteen.until) delete s.canteen; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.canteenNext ?? CANTEEN_FIRST) || s.day % 5 !== 0 || s.dilemma || s.summit || s.showdown || s.speech || s.coup?.night || !adventure(s, 'canteen')) return;
  openCanteen(s);
}
