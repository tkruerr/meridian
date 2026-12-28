// Eroberte Stadt (nur Spieler): Fällt eine Hauptstadt oder Millionenstadt, entscheidet der Spieler, wie seine Truppen
// auftreten. Plündern bringt Gold, Verschonen bringt den Frieden näher, Beschlagnahmen hält den Vormarsch am Laufen.

import { ARMY_SIZE } from './balance';
import { damageCity } from './cities';
import { addRelation, addThreat } from './diplomacy';
import { cellDistance } from './grid';
import { noteMuseum } from './museum';
import { SETTLED } from './occupation';
import { atWar, updateStats } from './state';
import type { CaptureId, GameState } from './types';

export const CAPTURE_POP = 1000; // Tausend Einwohner
export const CAPTURE_DAYS = 30, CAPTURE_REST = 90; // Frist; Pause bis zur nächsten Stadt (Hauptstädte immer)
export const PLUNDER_THREAT = 6, PLUNDER_REL = 10, MERCY_COST = 6, MERCY_OWN = 0.08, MERCY_FOE = 0.12, MERCY_RANGE = 7, ARMS_RANGE = 9, ARMS_SHARE = 0.3;
const MAX_PLUNDER = 30; // Tage eigenes Einkommen
export const CAPTURE_IDS: readonly CaptureId[] = ['plunder', 'mercy', 'arms'];

const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
/** Aus onCityTaken, bevor eine gefallene Hauptstadt verlegt wird. */
export function noteCapture(s: GameState, city: number, from: number, by: number): void {
  const x = s.cities![city], core = s.core[x.cell];
  if (s.capture?.city === city) delete s.capture;
  if (by !== s.player || core === by || !atWar(s, by, from) || s.countries[core]?.overlord === by) return;
  const capital = s.countries[from].capital === x.cell && core === from;
  if (!capital && (x.pop < CAPTURE_POP || captureOpen(s) || (s.captureNext ?? 0) > s.day)) return;
  s.capture = { city, foe: from, until: s.day + CAPTURE_DAYS, ...(capital ? { capital } : {}) };
  s.captureNext = s.day + CAPTURE_REST;
  if (capital) noteMuseum(s, city, from);
}
export function captureOpen(s: GameState): boolean {
  const x = s.capture;
  if (x && s.countries[x.foe].alive && s.player >= 0 && !atWar(s, s.player, x.foe)) return false; // der Krieg ist vorbei
  return !!x && s.player >= 0 && s.countries[s.player].alive && s.day <= x.until && s.owner[s.cities![x.city].cell] === s.player;
}
export const plunderGold = (s: GameState): number => Math.min(MAX_PLUNDER * inc(s, s.player), inc(s, s.capture!.foe) * (s.capture!.capital ? 25 : 12) + 5 * inc(s, s.player));
export const mercyCost = (s: GameState): number => MERCY_COST * inc(s, s.player);
/** Eigene Landarmeen nah genug, um sich aus den Arsenalen zu versorgen. */
export const armsFor = (s: GameState) => s.armies.filter((a) => a.owner === s.player && a.kind !== 'fleet' && cellDistance(a.cell, s.cities![s.capture!.city].cell, s.W) <= ARMS_RANGE);
export function setCapture(s: GameState, id: CaptureId | 'none'): boolean {
  if (!captureOpen(s)) return false;
  const x = s.capture!, p = s.player, k = s.countries[p], foe = s.countries[x.foe], at = s.cities![x.city].cell;
  if (id === 'plunder') {
    k.treasury += plunderGold(s);
    damageCity(s.cities![x.city]);
    addThreat(s, p, PLUNDER_THREAT);
    for (const n of s.stats[p].neighbors) if (n !== x.foe && s.countries[n].alive) addRelation(s, p, n, -PLUNDER_REL);
  } else if (id === 'mercy') {
    if (k.treasury < mercyCost(s)) return false;
    k.treasury -= mercyCost(s);
    k.weary = Math.max(0, (k.weary ?? 0) - MERCY_OWN);
    foe.weary = Math.min(1, (foe.weary ?? 0) + MERCY_FOE);
    s.settled ??= new Uint8Array(s.W * s.H);
    for (const i of s.landCells) if (s.owner[i] === p && s.core[i] !== p && cellDistance(i, at, s.W) <= MERCY_RANGE) s.settled[i] = Math.max(s.settled[i], SETTLED / 2);
  } else if (id === 'arms') {
    for (const a of armsFor(s)) {
      a.strength = Math.max(a.strength, Math.min(ARMY_SIZE, a.strength + ARMY_SIZE * ARMS_SHARE));
      a.morale = Math.min(1, a.morale + 0.25);
      delete a.sup;
    }
  } else if (id !== 'none') return false;
  delete s.capture;
  if (id !== 'none') s.events.push({ type: 'capture', how: id, city: x.city });
  updateStats(s);
  return true;
}
