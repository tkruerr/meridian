// Stützpunkte im Ausland (nur Spieler): In einer Stadt eines befreundeten Landes mietet er einen Stützpunkt. Von dort starten
// Flugzeuge und Raketen, Armeen im Umkreis füllen sich auf wie daheim, und das Gastland lässt die eigenen Truppen durch.

import { addRelation, allied, linked, relation } from './diplomacy';
import { cellDistance } from './grid';
import { addStab } from './realm';
import { atWar, enemiesOf, rebuildAccessMatrix } from './state';
import type { GameState } from './types';

export const BASE_MAX = 3, BASE_PAY = 20, BASE_RENT = 0.05, BASE_DAYS = 45, BASE_REL = 20, BASE_END_REL = 0, BASE_RANGE = 10, BASE_FACTOR = 2;
export const BASE_RIVAL = -6, BASE_LOSS_STAB = -2;
const CHOICE = 3, MONTH = 30, WARM = 1, WARM_MAX = 60;

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const basePay = (s: GameState): number => BASE_PAY * inc(s);
/** Miete am Tag für einen Stützpunkt, auch solange er noch gebaut wird. */
export const baseRent = (s: GameState): number => BASE_RENT * inc(s);
export type BaseBlock = '' | 'none' | 'war' | 'full' | 'have' | 'neutral' | 'relation' | 'gold';
export function baseBlock(s: GameState, host: number): BaseBlock {
  const p = s.player, h = s.countries[host];
  if (!s.cities || p < 0 || host === p || !h?.alive || !s.countries[p].alive || s.exile) return 'none';
  if (atWar(s, p, host) || enemiesOf(s, host).some((e) => linked(s, p, e))) return 'war';
  if ((s.bases ?? []).some((b) => b.host === host)) return 'have';
  if ((s.bases?.length ?? 0) >= BASE_MAX) return 'full';
  if (h.neutral !== undefined) return 'neutral';
  if (!linked(s, p, host) && relation(s, p, host) < BASE_REL) return 'relation';
  return s.countries[p].treasury < basePay(s) ? 'gold' : '';
}
/** Die größten Städte des Gastlands, in denen ein Stützpunkt stehen könnte. */
export const baseCities = (s: GameState, host: number): number[] =>
  (s.cities ?? []).map((_, i) => i).filter((i) => s.owner[s.cities![i].cell] === host).sort((a, b) => s.cities![b].pop - s.cities![a].pop || a - b).slice(0, CHOICE);
export function rentBase(s: GameState, city: number): boolean {
  const cell = s.cities?.[city]?.cell;
  if (cell === undefined) return false;
  const host = s.owner[cell], v = s.player >= 0 ? basePay(s) : 0;
  if (baseBlock(s, host) || !baseCities(s, host).includes(city)) return false;
  s.countries[s.player].treasury -= v;
  s.countries[host].treasury += v / 2;
  (s.bases ??= []).push({ city, host, ready: s.day + BASE_DAYS });
  // Wer mit dem Gastland verfeindet ist, sieht die fremden Truppen ungern
  for (const c of s.countries) if (c.alive && c.id !== s.player && c.id !== host && s.stats[host].neighbors.includes(c.id) && relation(s, host, c.id) <= -30 && !allied(s, s.player, c.id)) addRelation(s, s.player, c.id, BASE_RIVAL);
  s.events.push({ type: 'base', how: 'rent', city, host });
  return true;
}
function close(s: GameState, city: number, how: 'left' | 'out' | 'lost'): void {
  const b = s.bases!.find((x) => x.city === city)!;
  s.bases = s.bases!.filter((x) => x !== b);
  if (how !== 'left') addStab(s, s.player, BASE_LOSS_STAB);
  rebuildAccessMatrix(s);
  s.events.push({ type: 'base', how, city, host: b.host });
}
export function leaveBase(s: GameState, city: number): boolean {
  if (!s.bases?.some((b) => b.city === city)) return false;
  close(s, city, 'left');
  return true;
}
/** Fertige Stützpunkte des Spielers als Zellen. */
export const baseCells = (s: GameState, c: number): number[] => (c === s.player && s.bases ? s.bases.filter((b) => b.ready <= s.day).map((b) => s.cities![b.city].cell) : []);
export const nearBase = (s: GameState, c: number, cell: number): boolean => c === s.player && !!s.bases?.length && baseCells(s, c).some((x) => cellDistance(x, cell, s.W) <= BASE_RANGE);
export function baseStep(s: GameState): void {
  const p = s.player;
  if (!s.bases?.length || p < 0) return;
  if (!s.countries[p].alive || s.exile) { delete s.bases; rebuildAccessMatrix(s); return; }
  for (const b of [...s.bases]) {
    const o = s.owner[s.cities![b.city].cell];
    if (o === p) { s.bases = s.bases!.filter((x) => x !== b); rebuildAccessMatrix(s); continue; } // die Stadt gehört uns selbst
    if (o !== b.host || !s.countries[b.host].alive) { close(s, b.city, 'lost'); continue; }
    if (atWar(s, p, b.host) || (!linked(s, p, b.host) && relation(s, p, b.host) < BASE_END_REL)) { close(s, b.city, 'out'); continue; }
    if (b.ready === s.day) { rebuildAccessMatrix(s); s.events.push({ type: 'base', how: 'ready', city: b.city, host: b.host }); }
    if (s.day % MONTH === 0 && relation(s, p, b.host) < WARM_MAX) addRelation(s, p, b.host, WARM);
  }
}
