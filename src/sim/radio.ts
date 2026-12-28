// Radio Heimat (nur Spieler, nur im Exil): Vom Dachboden aus geht ein Programm in die besetzte Heimat, Haus für Haus. Der Störwagen des Besatzers fährt auf der Ringstraße
// nach einem festen Muster weiter, und wo er hält, hört niemand etwas. Der Film meldet am Ende alle gewählten Häuser, gezählt wird hier. Ohne Zufallsstrom.

import { asking, jitter } from './pace';
import type { GameState } from './types';

export const RADIO_HOUSES = 6, RADIO_ROUNDS = 3, RADIO_SENDS = 4, RADIO_FIRST = 45, RADIO_GAP = 48, RADIO_SPREAD = 16, RADIO_DAYS = 12, RADIO_QUIET = 9, RADIO_GUEST = 16, RADIO_AID = [0, 2, 4, 6] as const;
/** stops: Halte des Störwagens, die ersten `shown` sieht man vorher; ears: Zuhörer je Haus (0 bis 5) für jede Sendung */
export interface RadioRound { steps: number[]; shown: number; stops: number[]; ears: number[][] }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x4d9, 0x9e3779b1) ^ Math.imul(b + 0x28b, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
/** Erst immer ein Haus weiter, dann immer zwei, zuletzt eins und zwei im Wechsel */
export function radioPlan(seed: number): RadioRound[] {
  return Array.from({ length: RADIO_ROUNDS }, (_, r) => {
    const q = (i: number, n: number): number => mix(seed, r * 101 + i) % n, dir = q(0, 2) ? 1 : RADIO_HOUSES - 1, two = (2 * dir) % RADIO_HOUSES, steps = r === 0 ? [dir] : r === 1 ? [two] : q(1, 2) ? [dir, two] : [two, dir], shown = r < 2 ? 3 : 4, stops = [q(2, RADIO_HOUSES)];
    while (stops.length < shown + RADIO_SENDS) stops.push((stops[stops.length - 1] + steps[(stops.length - 1) % steps.length]) % RADIO_HOUSES);
    const ears = Array.from({ length: RADIO_SENDS }, (_, i) => { // meist lockt gerade das Haus, vor dem der Wagen gleich steht
      const jam = stops[shown + i], bait = q(10 + i, 4) > 0, best = (jam + 1 + q(20 + i, RADIO_HOUSES - 1)) % RADIO_HOUSES;
      return Array.from({ length: RADIO_HOUSES }, (_, h) => (h === jam ? (bait ? 5 : 2) : h === best ? (bait ? 4 : 5) : q(30 + i * 7 + h, 3)));
    });
    return { steps, shown, stops, ears };
  });
}
/** Wo der Störwagen bei dieser Sendung hält */
export const radioJam = (r: RadioRound, i: number): number => r.stops[r.shown + i];
export const radioHeard = (r: RadioRound, i: number, house: number): number => (house === radioJam(r, i) ? 0 : r.ears[i][house]);
export const radioBest = (r: RadioRound, i: number): number => Math.max(...r.ears[i].map((_, h) => radioHeard(r, i, h)));
export function radioSum(seed: number, picks: readonly number[]): { heard: number; of: number; n: number } {
  let heard = 0, of = 0; radioPlan(seed).forEach((r, k) => { for (let i = 0; i < RADIO_SENDS; i++) { heard += radioHeard(r, i, picks[k * RADIO_SENDS + i]); of += radioBest(r, i); } });
  return { heard, of, n: heard >= 0.88 * of ? 3 : heard >= 0.6 * of ? 2 : 1 };
}
export const radioOpen = (s: GameState): boolean => !!s.radio && s.player >= 0;
export function openRadio(s: GameState, seed = (s.day * 173 + (s.relSeed ?? 0)) % 1e6): void {
  asking(s); const kit = (s.radioKit = s.radioKit === 0 ? 1 : 0); // Lieder und Kuchen wechseln sich ab
  s.radio = { ...(kit ? { kit } : {}), until: s.day + RADIO_DAYS, seed, nth: (s.radioCount ??= 0) }; s.radioCount++; s.radioNext = s.day + RADIO_GAP + jitter(s, 523, RADIO_SPREAD); s.events.push({ type: 'radio', how: 'start', ...(kit ? { kit } : {}) });
}
/** picks: das Haus jeder Sendung, null abgesagt */
export function radioGo(s: GameState, picks: readonly number[] | null): boolean {
  if (!radioOpen(s)) return false; const x = s.radio!; if (picks === null) { delete s.radio; return true; }
  if (!Array.isArray(picks) || picks.length !== RADIO_ROUNDS * RADIO_SENDS || !picks.every((h) => Number.isInteger(h) && h >= 0 && h < RADIO_HOUSES)) return false;
  const { n } = radioSum(x.seed, picks); x.done = n; delete s.radio; if (s.exile) s.exile.support = Math.min(100, s.exile.support + RADIO_AID[n]); s.events.push({ type: 'radio', how: 'done', n, kit: x.kit }); return true;
}
export function radioStep(s: GameState): void {
  if (!s.exile) { delete s.radio; delete s.radioNext; return; }
  if (s.radio) { if (s.day > s.radio.until) delete s.radio; return; }
  if (s.day < (s.radioNext ??= s.exile.from + RADIO_FIRST) || s.flee || s.dilemma || s.summit || s.showdown || s.speech || (s.asked !== undefined && s.day - s.asked < RADIO_QUIET)) return;
  if (s.guest || (s.guests?.last !== undefined && s.day - s.guests.last < RADIO_GUEST)) return; // nicht gleich nach einem Besuch, sonst bleibt es danach umso länger still
  openRadio(s);
}
