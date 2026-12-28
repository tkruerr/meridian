// Was ein Wechsel von Steuern, Wehrform oder Kurs am Tag ausmacht, in Gold und Rekruten statt in Prozent.

import { manpowerCapFromPop, PROJECT_LEVY_MANPOWER } from './balance';
import { mods, type Fx } from './mods';
import { adminShare } from './state';
import type { GameState } from './types';

export interface LawShift { gold: number; men: number; stab: number }
/** Unterschied gegenüber heute, wenn die Wirkungen `from` durch `to` ersetzt werden. Nur die unmittelbare Wirkung: Was eine andere Stabilität später ausmacht, zählt nicht mit. */
export function lawShift(s: GameState, p: number, from: Fx, to: Fx): LawShift {
  const st = s.stats[p], m = mods(s, p), k = s.countries[p], d = (x: keyof Fx): number => (to[x] ?? 0) - (from[x] ?? 0);
  // Verwaltung und Kriegsmüdigkeit nehmen ihren Anteil auch vom Mehr
  const keep = 1 - adminShare(s, p) - (st.income > 0 ? (st.weary ?? 0) / st.income : 0);
  const more = (st.gross ?? 0) * d('income') + (st.tradeIncome ?? 0) * (d('trade') / Math.max(0.1, 1 + m.trade));
  const cap = manpowerCapFromPop(st.pop) * (k.projects?.includes('levy') ? PROJECT_LEVY_MANPOWER : 1);
  return { gold: more * keep - (st.pay ?? 0) * d('upkeep'), men: cap * d('manpower'), stab: d('stab') };
}
