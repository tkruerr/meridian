// Geheimdienst: ein Auftrag nach dem anderen, Erfolg hängt an Technologien beider Seiten.

import { THREAT_COALITION } from './balance';
import { agentBonus, missionEnd, missionOdds, missionPower, missionStart } from './agent';
import { damageCity } from './cities';
import { bump } from './counters';
import { addRelation, addThreat } from './diplomacy';
import { mods } from './mods';
import { addStab } from './realm';
import { rand } from './rng';
import { grantTech, canResearch } from './tech';
import type { GameState, SpyOp } from './types';

export const SPY_OPS: readonly SpyOp[] = ['steal', 'sabotage', 'unrest', 'smear'];
export const SPY_DAYS = 45;
export const SPY_REST = 30;
export const SPY_COST_DAYS = 15;

export const spyCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * SPY_COST_DAYS;
export function spyChance(s: GameState, c: number, target: number): number {
  return Math.max(0.1, Math.min(0.95, 0.55 + mods(s, c).spy + agentBonus(s, c) - mods(s, target).spyDef));
}
export function canSpy(s: GameState, c: number, target: number): boolean {
  const k = s.countries[c], t = s.countries[target];
  return !!k && !!t && c !== target && k.alive && t.alive && !k.spy && (k.spyNext ?? 0) <= s.day && k.treasury >= spyCost(s, c);
}
export function startSpy(s: GameState, c: number, target: number, op: SpyOp): boolean {
  if (!SPY_OPS.includes(op) || !canSpy(s, c, target)) return false;
  s.countries[c].treasury -= spyCost(s, c);
  s.countries[c].spy = { op, target, done: s.day + SPY_DAYS };
  if (c === s.player) missionStart(s);
  return true;
}
/** Was in diesem Land für den Spieler zu holen ist: ohne Zufall, wie es der Auftrag am Ende auswertet. */
export function spyLoot(s: GameState, c: number, target: number): { techs: string[]; gold: number; works: number; stab: [number, number]; near: number } {
  const t = s.countries[target], stab = t.stab ?? 60;
  return {
    techs: (t.techs ?? []).filter((x) => canResearch(s, c, x)),
    gold: Math.max(0, Math.min(t.treasury * 0.15, s.stats[c].income * 30)),
    works: (s.cities ?? []).filter((x) => s.owner[x.cell] === target && (x.job || Object.keys(x.b).length)).length,
    stab: [stab, Math.max(0, stab - 15)],
    near: s.stats[target].neighbors.filter((n) => n !== c).length,
  };
}
export function spyStep(s: GameState): void {
  for (const k of s.countries) {
    const m = k.spy;
    if (!m) continue;
    if (!k.alive || !s.countries[m.target].alive) { delete k.spy; continue; }
    if (m.done > s.day) continue;
    delete k.spy;
    k.spyNext = s.day + SPY_REST;
    const mine = k.id === s.player, f = mine ? missionPower(s) : 1; // Wirkung nach der Entscheidung unterwegs
    const ok = rand(s) < spyChance(s, k.id, m.target) + (mine ? missionOdds(s) : 0);
    const t = s.countries[m.target];
    let tech: string | undefined;
    if (!ok) addRelation(s, k.id, m.target, -25);
    else if (m.op === 'steal') {
      const pool = f < 1 ? [] : (t.techs ?? []).filter((x) => canResearch(s, k.id, x));
      if (pool.length) { tech = pool[Math.floor(rand(s) * pool.length)]; grantTech(s, k.id, tech); }
      if (!pool.length || f > 1) { const g = Math.max(0, Math.min(t.treasury * 0.15, s.stats[k.id].income * 30 * f)); t.treasury -= g; k.treasury += g; }
    } else if (m.op === 'sabotage') {
      const own = (s.cities ?? []).filter((x) => s.owner[x.cell] === m.target && (x.job || Object.keys(x.b).length));
      for (let i = f < 1 ? 0 : f > 1 ? 2 : 1; i > 0 && own.length; i--) { const x = own[Math.floor(rand(s) * own.length)]; delete x.job; damageCity(x); }
      if (t.research) t.research.left = Math.min(t.research.total, t.research.left + t.research.total * 0.4 * f);
    } else if (m.op === 'unrest') addStab(s, m.target, -15 * f);
    else {
      // Gerüchte allein bringen keine Koalition gegen den Spieler zusammen
      addThreat(s, m.target, m.target === s.player && s.cities ? Math.max(0, Math.min(10 * f, THREAT_COALITION - 5 - s.countries[m.target].threat)) : 10 * f);
      for (const n of s.stats[m.target].neighbors) if (n !== k.id) addRelation(s, m.target, n, -12 * f);
    }
    if (mine && ok) bump(s, 'spy');
    if (mine) missionEnd(s, ok, m.target);
    s.events.push({ type: 'spy', by: k.id, target: m.target, op: m.op, ok, ...(tech ? { tech } : {}) });
  }
}
