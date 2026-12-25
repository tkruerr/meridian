// Wettlauf ums Weltwunder (nur Spieler): Baut ein anderes Land am selben Wunder und liegt vorn oder dicht dahinter,
// entscheidet der Spieler, wie er es schlägt. Nach der Fertigstellung folgt die Einweihung mit einer weiteren Wahl.

import { addRelation, addThreat, relation } from './diplomacy';
import { addStab } from './realm';
import { rand } from './rng';
import { spyChance, spyCost } from './spy';
import { atWar, updateStats } from './state';
import type { GameState } from './types';

export const RACE_NEAR = 60; // so dicht hinter dem Spieler wird ein Mitbewerber gemeldet
export const RACE_MAX = 3; // höchstens so viele Entscheidungen je Bau
export const PUSH_DAYS = 100;
export const PUSH_COST = 35; // Tage Einkommen
export const PUSH_STAB = 6;
export const SABOTAGE_DAYS = 150;
export const DEAL_REL = 10;
const MIN_LEFT = 20; // so viele Tage dauert der Rest mindestens
const CHASE = 120; // aus diesem Rückstand legt ein Mitbewerber noch einmal nach
export const OPENING_DAYS = 90;
export type RaceAct = 'push' | 'sabotage' | 'deal' | 'none';
export type OpeningId = 'world' | 'people' | 'toll';
export const OPENINGS: Record<OpeningId, { rel?: number; stab?: number; days?: number }> = { world: { rel: 12 }, people: { stab: 10 }, toll: { days: 40 } };

const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
/** Schnellster Mitbewerber am Wunder des Spielers, über den noch nicht entschieden wurde, oder -1. */
export function raceRival(s: GameState): number {
  const w = s.countries[s.player]?.wonder;
  if (!w || !s.countries[s.player].alive || (w.race?.length ?? 0) >= RACE_MAX) return -1;
  let best = -1, at = w.done + RACE_NEAR;
  for (const k of s.countries) if (k.alive && k.id !== s.player && k.wonder?.id === w.id && k.wonder.done > s.day && !w.race?.includes(k.id) && k.wonder.done <= at) { best = k.id; at = k.wonder.done - 1; }
  return best;
}
export const pushCost = (s: GameState, c: number): number => inc(s, c) * PUSH_COST;
/** Ablöse für die Baustelle des Mitbewerbers; wer vorn liegt, verlangt mehr. */
export function dealCost(s: GameState, rival: number): number {
  const w = s.countries[rival].wonder, mine = s.countries[s.player].wonder;
  return w && mine ? Math.max(w.paid * (w.done < mine.done ? 1.4 : 0.9), inc(s, s.player) * 15) : 0;
}
export type RaceBlock = '' | 'gold' | 'relation';
export function raceBlock(s: GameState, rival: number, act: RaceAct): RaceBlock {
  const p = s.player, gold = s.countries[p].treasury;
  if (act === 'deal' && (relation(s, p, rival) < DEAL_REL || atWar(s, p, rival))) return 'relation';
  const cost = act === 'push' ? pushCost(s, p) : act === 'sabotage' ? spyCost(s, p) : act === 'deal' ? dealCost(s, rival) : 0;
  return cost > 0 && gold < cost ? 'gold' : '';
}
export function race(s: GameState, act: RaceAct): boolean {
  const rival = raceRival(s), p = s.player;
  if (rival < 0 || !['push', 'sabotage', 'deal', 'none'].includes(act) || raceBlock(s, rival, act) !== '') return false;
  const k = s.countries[p], w = k.wonder!, r = s.countries[rival], rw = r.wonder!;
  let ok = true;
  if (act === 'push') {
    k.treasury -= pushCost(s, p);
    w.done = Math.min(w.done, Math.max(s.day + MIN_LEFT, w.done - PUSH_DAYS));
    addStab(s, p, -PUSH_STAB);
  } else if (act === 'sabotage') {
    k.treasury -= spyCost(s, p);
    ok = rand(s) < spyChance(s, p, rival);
    if (ok) rw.done += SABOTAGE_DAYS;
    else { addRelation(s, p, rival, -25); addThreat(s, p, 4); }
  } else if (act === 'deal') {
    const g = dealCost(s, rival);
    k.treasury -= g;
    r.treasury += g;
    delete r.wonder;
    (w.pact ??= []).push(rival);
    addRelation(s, p, rival, 10);
  }
  (w.race ??= []).push(rival);
  if (act !== 'none') s.events.push({ type: 'race', act, rival, wonder: w.id, ok });
  return true;
}
/** Einmal im Monat: Ein knapp zurückliegender Mitbewerber mit voller Kasse legt nach und zwingt zu einer neuen Antwort. */
export function raceStep(s: GameState): void {
  if (s.opening && s.opening.until < s.day) delete s.opening;
  const w = s.countries[s.player]?.wonder;
  if (!w || s.day % 30 !== 0) return;
  for (const k of s.countries) {
    const r = k.wonder;
    if (!k.alive || k.id === s.player || r?.id !== w.id || r.pushed || r.done <= w.done || r.done > w.done + CHASE || k.treasury < pushCost(s, k.id)) continue;
    k.treasury -= pushCost(s, k.id);
    r.done = Math.max(s.day + MIN_LEFT, r.done - PUSH_DAYS);
    r.pushed = true;
    w.race = w.race?.filter((x) => x !== k.id);
    s.events.push({ type: 'racePush', by: k.id, wonder: w.id });
    return;
  }
}

/** Das eigene Wunder ist fertig: Einweihung vorbereiten. */
export function openWonder(s: GameState, id: string): void { s.opening = { id, until: s.day + OPENING_DAYS }; }
export const openingDue = (s: GameState): boolean => !!s.opening && s.player >= 0 && s.countries[s.player].alive && !s.exile;
export function openingGold(s: GameState): number { return inc(s, s.player) * OPENINGS.toll.days!; }
export function dedicate(s: GameState, id: OpeningId): boolean {
  const o = OPENINGS[id], p = s.player;
  if (!openingDue(s) || !o) return false;
  if (o.stab) addStab(s, p, o.stab);
  if (o.days) s.countries[p].treasury += openingGold(s);
  if (o.rel) for (const n of s.stats[p].neighbors) if (s.countries[n].alive) addRelation(s, p, n, o.rel);
  s.events.push({ type: 'opening', wonder: s.opening!.id, id });
  delete s.opening;
  updateStats(s);
  return true;
}
