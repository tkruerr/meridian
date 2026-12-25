// Geheimer Kriegsplan (nur Spieler): Vor einem Angriff bereitet er ihn heimlich vor, Schritt für Schritt. Jeder Schritt hilft
// in den ersten Wochen des Krieges, macht den Gegner aber misstrauischer. Ab wann der Plan auffliegt, weiß niemand genau.

import { power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, addThreat, defendersOf, linked } from './diplomacy';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { atWar, hasTruce } from './state';
import type { GameState, PrepId } from './types';
import { massed } from './ultimatum';

/** days: Dauer; pay: Tage Einkommen; sus: Verdacht über die ganze Dauer; fx: Wirkung im Krieg. */
export const PREPS: Record<PrepId, { days: number; pay: number; sus: number; fx?: Fx }> = {
  scout: { days: 20, pay: 4, sus: 12, fx: { siege: 0.25 } },
  stock: { days: 40, pay: 10, sus: 22, fx: { hostile: 0.25 } },
  ruse: { days: 30, pay: 7, sus: 16, fx: { dmg: 0.12 } }, // nur, wenn der Plan geheim geblieben ist
  cause: { days: 30, pay: 7, sus: 10 }, // Kriegsgrund: die Welt bleibt ruhig (diplomacy.ts: onWarDeclared)
  isolate: { days: 45, pay: 18, sus: 24 }, // der stärkste Helfer des Gegners hält sich heraus
  hide: { days: 15, pay: 5, sus: -30 }, // beliebig oft
};
export const PREP_IDS = Object.keys(PREPS) as PrepId[];
export const SCHEME_EDGE = 40, SCHEME_SPAN = 45; // die geheime Schwelle liegt zwischen 40 und 85
export const SCHEME_FIGHT = 75, SCHEME_OPEN = 720, SCHEME_REST = 240, SCHEME_DROP = 60;
export const SCHEME_REL = -35, SCHEME_THREAT = 8, SCHEME_GUARD: Fx = { def: 0.1 }, SCHEME_MASS = 0.4, SCHEME_MASSED = 0.35;
const TRUCE = 365, HOME = 3;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** Eigener Zufall, damit der Plan den Lauf der Welt nicht verschiebt. */
function edge(s: GameState): number {
  let h = Math.imul((s.scheme!.since + 7 + (s.relSeed ?? 0)) ^ Math.imul(s.scheme!.foe + 3, 0x9e3779b1), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return SCHEME_EDGE + (((h ^ (h >>> 16)) >>> 0) / 4294967296) * SCHEME_SPAN;
}
export type SchemeBlock = '' | 'none' | 'busy' | 'wait' | 'vassal' | 'friend';
export function schemeBlock(s: GameState, foe: number): SchemeBlock {
  const p = s.player, k = s.countries[foe];
  if (!s.cities || p < 0 || foe === p || !k?.alive || !s.countries[p].alive || s.exile || atWar(s, p, foe)) return 'none';
  if (s.scheme) return 'busy';
  if (s.countries[p].overlord >= 0) return 'vassal';
  if (linked(s, p, foe)) return 'friend';
  return (s.schemeNext ?? 0) > s.day ? 'wait' : '';
}
export function startScheme(s: GameState, foe: number): boolean {
  if (schemeBlock(s, foe)) return false;
  s.scheme = { foe, since: s.day, done: [], sus: 0 };
  s.events.push({ type: 'scheme', how: 'start', foe });
  return true;
}
export const prepCost = (s: GameState, id: PrepId): number => Math.max(0.05, s.stats[s.player].income) * PREPS[id].pay;
/** Stärkster Helfer des Gegners, der sich kaufen lässt; Vasallen und Lehnsherren bleiben treu. */
export function loosest(s: GameState): number {
  const foe = s.scheme!.foe, p = s.player;
  return defendersOf(s, foe).filter((x) => x !== p && s.countries[x].overlord !== foe && s.countries[foe].overlord !== x && !linked(s, x, p) && !hasTruce(s, x, p) && !atWar(s, x, p))
    .sort((a, b) => power(s, b) - power(s, a) || a - b)[0] ?? -1;
}
/** Wie viel Verdacht ein Schritt bringt: Starke Gegner haben mehr Augen. */
export function prepSus(s: GameState, id: PrepId): number {
  const v = PREPS[id].sus;
  return v < 0 ? v : v * clamp(0.75 + 0.35 * (power(s, s.scheme!.foe) / Math.max(1, power(s, s.player))), 0.8, 1.3);
}
export function prepBlock(s: GameState, id: PrepId): '' | 'none' | 'busy' | 'done' | 'out' | 'help' | 'gold' {
  const x = s.scheme;
  if (!x || x.hit || !PREPS[id]) return 'none';
  if (x.done.includes(id)) return 'done';
  if (x.out && (id === 'ruse' || id === 'hide')) return 'out';
  if (id === 'isolate' && loosest(s) < 0) return 'help';
  if (x.doing) return 'busy';
  return s.countries[s.player].treasury < prepCost(s, id) ? 'gold' : '';
}
export function prepGo(s: GameState, id: PrepId): boolean {
  if (prepBlock(s, id)) return false;
  const x = s.scheme!;
  s.countries[s.player].treasury -= prepCost(s, id);
  x.doing = { id, until: s.day + PREPS[id].days, sus: prepSus(s, id) / PREPS[id].days };
  return true;
}
function end(s: GameState, how: 'over' | 'drop' | 'off' | 'stale'): void {
  const { foe } = s.scheme!;
  delete s.scheme;
  s.schemeNext = s.day + (how === 'over' ? SCHEME_REST : SCHEME_DROP);
  s.events.push({ type: 'scheme', how, foe });
}
export function dropScheme(s: GameState): boolean {
  if (!s.scheme || s.scheme.hit) return false;
  end(s, 'drop');
  return true;
}
/** Truppen an der Grenze fallen auf, außer bei der eigenen Hauptstadt (Berlin liegt nahe der Grenze). */
export const schemeMassed = (s: GameState): boolean => !!s.scheme && massed(s, s.player, s.scheme.foe, (cell) => cellDistance(cell, s.countries[s.player].capital, s.W) <= HOME) >= SCHEME_MASSED;
function finish(s: GameState, id: PrepId): void {
  const x = s.scheme!, p = s.player;
  let by = -1;
  if (id === 'isolate') {
    by = loosest(s);
    if (by < 0) s.countries[p].treasury += prepCost(s, id); // niemand mehr da, den man kaufen müsste
    else { s.countries[by].treasury += prepCost(s, id) / 2; s.truces.push({ a: p, b: by, until: s.day + TRUCE }); x.bought = by; }
  }
  if (id !== 'hide') x.done.push(id);
  s.events.push({ type: 'scheme', how: 'step', foe: x.foe, id, ...(by >= 0 ? { by } : {}) });
}
export function schemeStep(s: GameState): void {
  const x = s.scheme, p = s.player;
  if (!x || p < 0) return;
  if (!s.countries[p].alive || !s.countries[x.foe].alive || s.exile || linked(s, p, x.foe) || s.countries[p].overlord >= 0) { end(s, 'off'); return; }
  if (x.hit) { if (s.day > x.hit || !atWar(s, p, x.foe)) end(s, 'over'); return; }
  if (atWar(s, p, x.foe)) {
    delete x.doing;
    if (!x.done.length && s.mate?.foe !== x.foe) { end(s, 'off'); return; }
    x.hit = s.day + SCHEME_FIGHT;
    if (!x.out && x.done.length >= 3) bump(s, 'schemes');
    s.events.push({ type: 'scheme', how: 'hit', foe: x.foe });
    return;
  }
  if (s.day - x.since > SCHEME_OPEN) { end(s, 'stale'); return; }
  if (x.doing) {
    x.sus = clamp(x.sus + x.doing.sus, 0, 100);
    if (s.day >= x.doing.until) { const { id } = x.doing; delete x.doing; finish(s, id); }
  }
  if (x.out) return;
  if (s.day % 5 === 0 && schemeMassed(s)) x.sus = Math.min(100, x.sus + 5 * SCHEME_MASS);
  if (x.sus < edge(s)) return;
  x.out = s.day;
  if (x.doing?.id === 'ruse' || x.doing?.id === 'hide') delete x.doing;
  addRelation(s, p, x.foe, SCHEME_REL);
  addThreat(s, p, SCHEME_THREAT);
  s.events.push({ type: 'scheme', how: 'out', foe: x.foe });
}
/** Was der Plan im Krieg bringt. */
export function* schemeFx(s: GameState): Generator<Fx> {
  const x = s.scheme;
  if (x?.hit) for (const id of x.done) { const fx = PREPS[id].fx; if (fx && !(id === 'ruse' && x.out)) yield fx; }
}
