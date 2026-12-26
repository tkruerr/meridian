// Weltwunder: Jedes steht nur einmal auf der Welt. Wer es zuerst fertigstellt, behält es; alle anderen
// bekommen die Hälfte ihres Einsatzes zurück. Fällt ein Land, gehen seine Wunder an den Eroberer.

import { WONDERS } from './mods';
import { hasTech } from './tech';
import { updateStats } from './state';
import { openWonder, raceStep } from './race';
import { openCrane } from './crane';
import type { GameState } from './types';

export const WONDER_DAYS = 420, WONDER_SIZE = 1; // so viel vom Durchschnittseinkommen der Welt braucht ein Bot für ein Wunder
export const wonderOwner = (s: GameState, id: string): number => s.countries.find((c) => c.wonders?.includes(id))?.id ?? -1;
export const wonderCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * 150 * (1 + 0.3 * (s.countries[c].wonders?.length ?? 0));
/** Groß genug für ein Weltwunder? Der Preis folgt dem Einkommen, sonst bauten Inselstaaten die meisten. Gilt nur für Bots: Der Spieler darf groß träumen. */
export const wonderSize = (s: GameState, c: number): boolean => {
  let sum = 0, n = 0;
  for (const k of s.countries) if (k.alive) { sum += s.stats[k.id].income; n++; }
  return s.stats[c].income * n >= WONDER_SIZE * sum;
};
export type WonderBlock = '' | 'tech' | 'taken' | 'busy' | 'gold';
export function wonderBlock(s: GameState, c: number, id: string): WonderBlock {
  const w = WONDERS.find((x) => x.id === id), k = s.countries[c];
  if (!w || wonderOwner(s, id) >= 0) return 'taken';
  if (!hasTech(s, c, w.tech)) return 'tech';
  if (k.wonder || s.countries[s.player]?.wonder?.pact?.includes(c) && s.countries[s.player].wonder!.id === id) return 'busy';
  return k.treasury < wonderCost(s, c) ? 'gold' : '';
}
/** Schnellster anderer Bau an diesem Wunder (Tag der Fertigstellung) oder Infinity. */
export const rivalDone = (s: GameState, c: number, id: string): number => s.countries.reduce((m, k) => (k.alive && k.id !== c && k.wonder?.id === id ? Math.min(m, k.wonder.done) : m), Infinity);
export function startWonder(s: GameState, c: number, id: string): boolean {
  if (wonderBlock(s, c, id) !== '') return false;
  const paid = wonderCost(s, c);
  s.countries[c].treasury -= paid;
  s.countries[c].wonder = { id, done: s.day + WONDER_DAYS, paid };
  s.events.push({ type: 'wonder', country: c, wonder: id, done: false });
  return true;
}
export function wonderStep(s: GameState): void {
  raceStep(s);
  let changed = false;
  for (const k of s.countries) {
    const w = k.wonder;
    if (!w) continue;
    if (!k.alive) { delete k.wonder; continue; }
    const owner = wonderOwner(s, w.id);
    if (owner >= 0) {
      delete k.wonder;
      k.treasury += w.paid * 0.5;
      s.events.push({ type: 'wonderLost', country: k.id, wonder: w.id, by: owner });
      continue;
    }
    if (w.done > s.day) continue;
    delete k.wonder;
    (k.wonders ??= []).push(w.id);
    changed = true;
    if (k.id === s.player) openWonder(s, w.id);
    s.events.push({ type: 'wonder', country: k.id, wonder: w.id, done: true });
    if (k.id === s.player) openCrane(s, w.id);
  }
  if (changed) updateStats(s);
}
/** Wunder und Technologien eines untergegangenen Landes gehen an den Sieger. */
export function inheritWonders(s: GameState, from: number, to: number): void {
  const a = s.countries[from];
  if (!a.wonders?.length) return;
  if (to >= 0) (s.countries[to].wonders ??= []).push(...a.wonders);
  delete a.wonders;
}
