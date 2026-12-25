// Vasallen führen (nur Spieler): Für jeden Vasallen gilt eine eigene Linie. Hohe Abgaben und Truppen bringen sofort etwas,
// drücken aber die Beziehung und damit die Treue; Freiheiten machen ihn zum Freund, enge Bindung zum Teil des Reichs.

import { MANPOWER_REGEN_YEARS, TRIBUTE_SHARE } from './balance';
import type { GameState, VassalRule } from './types';

export const RULE_DAYS = 120, LEVY_SHARE = 0.8, BIND_COST = 0.3, BIND_SPEED = 1, FREE_THREAT = 1.5;
/** share: Abgabe vom Einkommen; rel: Beziehung, auf die es zuläuft; step: wie schnell je 30 Tage. */
export const RULES: Record<VassalRule, { share: number; rel: number; step: number }> = {
  normal: { share: TRIBUTE_SHARE, rel: 50, step: 3 },
  tax: { share: 0.45, rel: -25, step: 5 },
  levy: { share: 0.1, rel: 0, step: 4 },
  free: { share: 0.05, rel: 80, step: 5 },
  bind: { share: 0, rel: 25, step: 3 },
};
export const RULE_IDS = Object.keys(RULES) as VassalRule[];
export const ruleOf = (s: GameState, v: number): VassalRule => (s.countries[v].overlord === s.player && s.player >= 0 ? (s.countries[v].rule ?? 'normal') : 'normal');
export const bindCost = (s: GameState, v: number): number => Math.max(0.02, s.stats[v].income) * BIND_COST;
export const levyMen = (s: GameState, v: number): number => (s.stats[v].manpowerCap / (365 * MANPOWER_REGEN_YEARS)) * LEVY_SHARE; // der Großteil seines Nachwuchses

export function setRule(s: GameState, v: number, id: VassalRule): boolean {
  const k = s.countries[v];
  if (!s.cities || !k?.alive || s.player < 0 || k.overlord !== s.player || !(id in RULES) || ruleOf(s, v) === id || (k.nextRule ?? 0) > s.day) return false;
  if (id === 'normal') delete k.rule; else k.rule = id;
  k.nextRule = s.day + RULE_DAYS;
  return true;
}
/** Neue Beziehung zwischen Vasall und Lehnsherr nach 30 Tagen. */
export function ruleDrift(r: number, id: VassalRule): number {
  const { rel, step } = RULES[id];
  // Ohne eigene Linie sinkt eine gute Beziehung nicht
  return r < rel ? Math.min(rel, r + step) : id === 'normal' || id === 'free' ? r : Math.max(rel, r - step);
}
/** Täglich: Rekruten kommen, enge Bindung kostet Gold und verkürzt die Zeit bis zur Eingliederung. */
export function vassalStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p].alive) return;
  const k = s.countries[p];
  for (const c of s.countries) {
    if (!c.rule) continue;
    if (!c.alive || c.overlord !== p) { delete c.rule; delete c.nextRule; continue; }
    if (c.rule === 'levy') {
      const men = Math.min(c.manpower, levyMen(s, c.id), Math.max(0, s.stats[p].manpowerCap - k.manpower));
      if (men > 0) { c.manpower -= men; k.manpower += men; }
    } else if (c.rule === 'bind') {
      const v = bindCost(s, c.id);
      if (k.treasury >= v) { k.treasury -= v; c.treasury += v; c.vassalSince = (c.vassalSince ?? s.day) - BIND_SPEED; }
    } else if (c.rule === 'free' && k.threat > 0) k.threat = Math.max(0, k.threat - FREE_THREAT / 30);
  }
}
