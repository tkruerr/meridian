// Geheimdienst: ein Auftrag nach dem anderen, Erfolg hängt an Technologien beider Seiten.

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
  return Math.max(0.1, Math.min(0.95, 0.55 + mods(s, c).spy - mods(s, target).spyDef));
}
export function canSpy(s: GameState, c: number, target: number): boolean {
  const k = s.countries[c], t = s.countries[target];
  return !!k && !!t && c !== target && k.alive && t.alive && !k.spy && (k.spyNext ?? 0) <= s.day && k.treasury >= spyCost(s, c);
}
export function startSpy(s: GameState, c: number, target: number, op: SpyOp): boolean {
  if (!SPY_OPS.includes(op) || !canSpy(s, c, target)) return false;
  s.countries[c].treasury -= spyCost(s, c);
  s.countries[c].spy = { op, target, done: s.day + SPY_DAYS };
  return true;
}
export function spyStep(s: GameState): void {
  for (const k of s.countries) {
    const m = k.spy;
    if (!m) continue;
    if (!k.alive || !s.countries[m.target].alive) { delete k.spy; continue; }
    if (m.done > s.day) continue;
    delete k.spy;
    k.spyNext = s.day + SPY_REST;
    const ok = rand(s) < spyChance(s, k.id, m.target);
    const t = s.countries[m.target];
    let tech: string | undefined;
    if (!ok) addRelation(s, k.id, m.target, -25);
    else if (m.op === 'steal') {
      const pool = (t.techs ?? []).filter((x) => canResearch(s, k.id, x));
      if (pool.length) { tech = pool[Math.floor(rand(s) * pool.length)]; grantTech(s, k.id, tech); }
      else { const g = Math.max(0, Math.min(t.treasury * 0.15, s.stats[k.id].income * 30)); t.treasury -= g; k.treasury += g; }
    } else if (m.op === 'sabotage') {
      const own = (s.cities ?? []).filter((x) => s.owner[x.cell] === m.target && (x.job || Object.keys(x.b).length));
      if (own.length) { const x = own[Math.floor(rand(s) * own.length)]; delete x.job; damageCity(x); }
      if (t.research) t.research.left = Math.min(t.research.total, t.research.left + t.research.total * 0.4);
    } else if (m.op === 'unrest') addStab(s, m.target, -15);
    else {
      addThreat(s, m.target, 10);
      for (const n of s.stats[m.target].neighbors) if (n !== k.id) addRelation(s, m.target, n, -12);
    }
    if (k.id === s.player && ok) bump(s, 'spy');
    s.events.push({ type: 'spy', by: k.id, target: m.target, op: m.op, ok, ...(tech ? { tech } : {}) });
  }
}
