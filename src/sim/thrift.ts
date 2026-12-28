// Sparsam regieren: Was im Frieden unnötig Gold kostet. Ein Kredit, den die Kasse längst ablösen könnte,
// und eine strenge Wehrform, obwohl die Kasernen voll sind.

import { lawShift } from './lawshift';
import { debtsOf, loanLeft, loanPayoff } from './loan';
import { DRAFT } from './mods';
import { bestSpend } from './remedy';
import { enemiesOf } from './state';
import type { GameState } from './types';

export const REPAY_KEEP = 45; // so viele Tage Einkommen bleiben nach dem Ablösen in der Kasse
export const REPAY_WORTH = 2; // so viele Tage Einkommen müssen die gesparten Zinsen ausmachen
export const DRAFT_FULL = 0.9; // ab so vollem Rekrutentopf bringt eine strenge Wehrform nichts mehr
export interface RepayTip { to: number; cost: number; saved: number }
/** Welcher Kredit lohnt sich abzulösen? Erst wenn das Gold nichts Besseres zu tun hat. */
export function repayCounsel(s: GameState): RepayTip | null {
  const p = s.player, k = s.countries[p], list = p < 0 ? [] : debtsOf(s, p);
  if (!k?.alive || !list.length || enemiesOf(s, p).length) return null;
  const inc = Math.max(0.05, s.stats[p].income);
  const best = list.map((l) => ({ to: l.a, cost: loanPayoff(l), saved: loanLeft(l) - loanPayoff(l) }))
    .filter((x) => k.treasury - x.cost >= REPAY_KEEP * inc && x.saved >= REPAY_WORTH * inc).sort((a, b) => b.saved - a.saved || a.to - b.to)[0];
  return best && !bestSpend(s, p) ? best : null;
}
/** Frieden, die Kasernen sind voll, und trotzdem gilt die strenge Wehrform: So viel Gold am Tag brächte die normale. */
export function draftCounsel(s: GameState): { gold: number } | null {
  const p = s.player, k = s.countries[p], st = s.stats[p];
  if (!k?.alive || k.draft !== 1 || (k.nextPolicy ?? 0) > s.day || enemiesOf(s, p).length || k.manpower < DRAFT_FULL * st.manpowerCap) return null;
  const gold = lawShift(s, p, DRAFT['1'], {}).gold;
  return gold > 0 ? { gold } : null;
}
