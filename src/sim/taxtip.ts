// Rat zu den Steuern: Ist das Volk so zufrieden, dass höhere Steuern kaum auffallen, bleibt Gold liegen.
// Gerechnet wird mit dem, was am Ende übrig ist: weniger Stabilität kostet selbst Einkommen, verärgerte Händler auch.

import { ANGRY, FACTION_FX, factionTarget, HAPPY } from './faction';
import { lawShift } from './lawshift';
import { mods, TAX } from './mods';
import { HABIT_FREE, HABIT_SHARE, stabTarget } from './realm';
import { enemiesOf } from './state';
import type { FactionId, GameState } from './types';

export const TAX_CALM = 75; // so hoch muss die Stabilität auch danach bleiben
export const TAX_WORTH = 0.04; // so viel vom Einkommen muss übrig bleiben, damit sich die Mühe lohnt
export const STAB_INCOME = 0.0025; // Einkommen je Punkt Stabilität, siehe Städte
/** Wohin die Stabilität mit anderen Steuern wandert. */
export function taxStab(s: GameState, p: number, v: number): number {
  const d = (TAX[v].stab ?? 0) - (TAX[s.countries[p].tax ?? 0].stab ?? 0), m = mods(s, p).stab;
  const habit = (x: number): number => (p === s.player && s.cities ? HABIT_SHARE * Math.max(0, x - HABIT_FREE) : 0);
  return Math.max(0, Math.min(100, Math.round(stabTarget(s, p).parts.reduce((n, x) => n + x.v, 0) + d - habit(m + d) + habit(m))));
}
export interface TaxTip { v: number; gold: number; stab: number }
/** Lohnt sich eine Stufe mehr? Nur im Frieden, und nie gegen eine laufende Zusage oder eine Kraft, die dann aufgebracht wäre. */
export function taxCounsel(s: GameState): TaxTip | null {
  const p = s.player, k = s.countries[p], tax = k?.tax ?? 0, v = tax + 1;
  if (!k?.alive || !s.cities || v > 1 || (k.nextPolicy ?? 0) > s.day || (k.stab ?? 60) < TAX_CALM || enemiesOf(s, p).length || s.factions?.demand?.id === 'lowtax') return null;
  const stab = taxStab(s, p, v), fall = stab - stabTarget(s, p).value;
  if (stab < TAX_CALM) return null;
  // So viel verliert die Stimmung einer Kraft durch eine Stufe mehr
  const after = (f: FactionId): number => factionTarget(s, f).value - (f === 'trade' ? 16 : 10);
  if (s.factions && (after('trade') <= ANGRY || after('people') <= ANGRY)) return null;
  const lost = s.factions && s.factions.mood.trade >= HAPPY && after('trade') < HAPPY ? FACTION_FX.trade.good : {};
  const gold = lawShift(s, p, { income: (TAX[tax].income ?? 0) + (lost.income ?? 0), trade: lost.trade ?? 0 }, { income: (TAX[v].income ?? 0) + fall * STAB_INCOME }).gold;
  return gold >= TAX_WORTH * s.stats[p].income ? { v, gold, stab } : null;
}
