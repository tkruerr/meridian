// Was täglich zwischen den Ländern fließt: Abgabe an den Lehnsherrn, Reparationen, Schutzgeld, enge Bindung. Diese Posten stehen nicht im Einkommen,
// gehen aber jeden Tag aus der Kasse oder kommen hinein. Nur so stimmt, was die Anzeige über das Gold sagt. Reine Rechnung.

import { REPAR_SHARE } from './treaty';
import type { GameState } from './types';
import { RULES, bindCost, ruleOf } from './vassal';

export type FlowKey = 'lord' | 'vassals' | 'reparIn' | 'reparOut' | 'guard' | 'guardIn' | 'bind';
/** Alle Posten eines Landes, Einnahmen positiv und Ausgaben negativ. */
export function flows(s: GameState, c: number): [FlowKey, number][] {
  const inc = (x: number): number => Math.max(0, s.stats[x].income), k = s.countries[c], out: [FlowKey, number][] = [];
  let vassals = 0, bind = 0, reparIn = 0, reparOut = 0, guard = 0, guardIn = 0;
  for (const v of s.countries) if (v.alive && v.overlord === c) { const r = ruleOf(s, v.id); vassals += inc(v.id) * RULES[r].share; if (r === 'bind') bind += bindCost(s, v.id); }
  for (const x of s.treaties ?? []) if (x.kind === 'repar') {
    // Wer pleite ist, bleibt schuldig (treaty.ts)
    if (s.countries[x.on].treasury <= 0) continue;
    if (x.on === c) reparOut += inc(c) * REPAR_SHARE; else if (x.by === c) reparIn += inc(x.on) * REPAR_SHARE;
  }
  for (const g of s.guarantees ?? []) if (g.fee) { if (g.of === c) guard += inc(c) * g.fee; else if (g.by === c) guardIn += inc(g.of) * g.fee; }
  const put = (key: FlowKey, v: number): void => { if (v) out.push([key, v]); };
  put('vassals', vassals); put('reparIn', reparIn); put('guardIn', guardIn);
  put('lord', k.overlord >= 0 ? -inc(c) * RULES[ruleOf(s, c)].share : 0); put('reparOut', -reparOut); put('guard', -guard); put('bind', k.treasury >= bind ? -bind : 0);
  return out;
}
/** Was am Tag wirklich übrig bleibt, ohne das Auffüllen der Armeen. */
export const dayNet = (s: GameState, c: number): number => flows(s, c).reduce((n, [, v]) => n + v, s.stats[c].income - s.stats[c].upkeep);
