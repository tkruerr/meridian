// Verschwörung gegen den Spieler: Eine Koalition schlägt nicht aus heiterem Himmel los, sondern berät sich zwei Monate.
// In dieser Zeit wachsen die Reihen, und der Spieler kann einlenken, ein Mitglied herauskaufen oder sich eingraben.

import { THREAT_COALITION } from './balance';
import { addRelation, addThreat, relation } from './diplomacy';
import { plotKind } from './coalition';
import type { Fx } from './mods';
import { addStab } from './realm';
import { atWar, updateStats } from './state';
import type { GameState } from './types';

export const PLOT_MAX = [5, 8, 11] as const; // Mitglieder je Schwierigkeit
export const PLOT_DAYS = 60, PLOT_REST = 150;
export const PLOT_CALM_THREAT = 15, PLOT_CALM_STAB = 6, PLOT_CALM_COST = 20, PLOT_BUY_TRUCE = 365, PLOT_FORT_COST = 15, PLOT_FORT_DAYS = 365;
export const PLOT_FORT_FX: Fx = { def: 0.15 };
const JOIN = 6; // so viel eher schließt sich jemand an, solange beraten wird
export type PlotAct = 'calm' | 'buy' | 'fort' | 'wait';

const inc = (s: GameState, c: number) => Math.max(0.05, s.stats[c].income);
/** Ein Bot möchte sich gegen den Spieler zusammentun. `chance`: Wurf aus ai-diplomacy.ts (0…1, kleiner = eher). */
export function plotJoin(s: GameState, id: number, roll: number, chance: number): void {
  if (s.giant || s.finale?.path || (s.pax ?? 0) > s.day || s.coal?.foes) return; // jetzt geht es um die Weltordnung, oder die letzte Koalition kämpft noch
  if (s.plot) {
    if (s.plot.members.length < PLOT_MAX[s.settings.aiSkill ?? 1] && !s.plot.out?.includes(id) && !s.plot.members.includes(id) && roll < chance * JOIN) { s.plot.members.push(id); delete s.plot.quiet; s.events.push({ type: 'plot', what: 'join', country: id }); }
  } else if ((s.plotNext ?? 0) <= s.day && roll < chance) {
    s.plot = { members: [id], day: s.day + PLOT_DAYS, kind: plotKind(s), seed: s.day };
    s.events.push({ type: 'plot', what: 'start', country: id });
  }
}
const still = (s: GameState, id: number): boolean => s.countries[id].alive && !atWar(s, id, s.player) && relation(s, id, s.player) < 0 && s.countries[id].overlord !== s.player;
/** Tag des Angriffs: gibt die Länder zurück, die jetzt den Krieg erklären. */
export function plotStep(s: GameState): number[] {
  const x = s.plot;
  if (!x) return [];
  const k = s.countries[s.player];
  if (!k?.alive) { delete s.plot; return []; }
  x.members = x.members.filter((m) => still(s, m));
  if (x.members.length && k.threat >= THREAT_COALITION && x.day > s.day) return [];
  delete s.plot;
  s.plotNext = s.day + PLOT_REST;
  if (x.members.length && k.threat >= THREAT_COALITION) return x.members;
  s.events.push({ type: 'plot', what: 'end', country: s.player });
  return [];
}
export const plotCard = (s: GameState): boolean => !!s.plot && !s.plot.quiet && s.player >= 0 && s.countries[s.player].alive;
/** Stärkstes Mitglied: Wer es herauslöst, schwächt die Koalition am meisten. */
export const plotHead = (s: GameState): number => (s.plot ? [...s.plot.members].sort((a, b) => s.stats[b].armyStrength - s.stats[a].armyStrength)[0] ?? -1 : -1);
export function plotCost(s: GameState, act: PlotAct): number {
  const own = inc(s, s.player), head = plotHead(s);
  return act === 'calm' ? own * PLOT_CALM_COST : act === 'fort' ? own * PLOT_FORT_COST : act === 'buy' && head >= 0 ? own * 20 + inc(s, head) * 20 : 0;
}
export function plotBlock(s: GameState, act: PlotAct): '' | 'used' | 'gold' {
  if (act !== 'wait' && s.plot!.done?.includes(act)) return 'used';
  return s.countries[s.player].treasury < plotCost(s, act) && act !== 'wait' ? 'gold' : '';
}
export function plotAct(s: GameState, act: PlotAct): boolean {
  const x = s.plot, p = s.player;
  if (!x || p < 0 || !['calm', 'buy', 'fort', 'wait'].includes(act) || plotBlock(s, act) !== '') return false;
  if (act === 'wait') { if (x.quiet) delete x.quiet; else x.quiet = true; return true; }
  const k = s.countries[p], cost = plotCost(s, act);
  k.treasury -= cost;
  if (act === 'calm') {
    addThreat(s, p, -PLOT_CALM_THREAT);
    addStab(s, p, -PLOT_CALM_STAB);
    for (const m of x.members) { s.countries[m].treasury += cost / x.members.length; addRelation(s, p, m, 10); }
  } else if (act === 'fort') s.guardUntil = s.day + PLOT_FORT_DAYS;
  else {
    const m = plotHead(s);
    if (m < 0) return false;
    s.countries[m].treasury += cost;
    x.members = x.members.filter((y) => y !== m);
    (x.out ??= []).push(m);
    addRelation(s, p, m, 20);
    s.truces.push({ a: p, b: m, until: s.day + PLOT_BUY_TRUCE });
    s.events.push({ type: 'plot', what: 'left', country: m });
  }
  if (act !== 'buy') (x.done ??= []).push(act);
  updateStats(s);
  return true;
}
// Lauschen: Am Tisch sitzt immer jemand, der eigentlich nicht will. Wer das heraushört, löst diese Macht ohne Gold heraus; ein
// Zettel an die falsche Adresse fliegt auf, und die Runde schlägt früher los. Einmal je Verschwörung.
export const HEAR_SEATS = 6, HEAR_REL = 10, HEAR_TRUCE = 180, HEAR_SOON = 12, HEAR_ANGER = -5, HEAR_FIRM = 8, HEAR_SOFT = 5;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5b1, 0x9e3779b1) ^ Math.imul(b + 0x2d7, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const seedOf = (s: GameState): number => s.plot?.seed ?? 0;
export const hearSeats = (s: GameState): number[] => (s.plot?.members ?? []).slice(0, HEAR_SEATS);
export const canHear = (s: GameState): boolean => plotCard(s) && !s.plot!.done?.includes('hear') && s.plot!.members.length > 1;
export const plotDoubter = (s: GameState): number => { const x = hearSeats(s), k = (s.relSeed ?? 0) + seedOf(s); return x.length ? x.reduce((a, b) => (mix(b, k) < mix(a, k) ? b : a)) : -1; };
/** Was jemand am Tisch murmelt: Art und Nummer des Satzes. */
export const plotLine = (s: GameState, m: number): string => (m === plotDoubter(s) ? `d${1 + (mix(m, seedOf(s)) % HEAR_SOFT)}` : `f${1 + ((seedOf(s) + hearSeats(s).indexOf(m)) % HEAR_FIRM)}`);
export function plotHear(s: GameState, m: number): boolean {
  if (!canHear(s) || !hearSeats(s).includes(m)) return false;
  const x = s.plot!, p = s.player, right = m === plotDoubter(s);
  (x.done ??= []).push('hear');
  if (!right) { x.day = Math.max(s.day + 1, x.day - HEAR_SOON); addRelation(s, p, m, HEAR_ANGER); return true; }
  x.members = x.members.filter((y) => y !== m);
  (x.out ??= []).push(m);
  addRelation(s, p, m, HEAR_REL);
  s.truces.push({ a: p, b: m, until: s.day + HEAR_TRUCE });
  s.events.push({ type: 'plot', what: 'left', country: m });
  updateStats(s);
  return true;
}
export const guardFx = (s: GameState): Fx | undefined => ((s.guardUntil ?? 0) > s.day ? PLOT_FORT_FX : undefined);
