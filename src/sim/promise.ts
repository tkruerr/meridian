// Forderungen der Kräfte im Land (faction.ts), wenn das Amt für Inneres geführt wird: Es sagt nur zu, was sich sofort
// erledigen lässt, und kümmert sich dann auch darum. Alles andere bleibt für den Spieler offen. Ohne Zufallsstrom.

import type { Command } from './actions';
import { buildBlock, buildCost, citiesOf } from './cities';
import { demandDef } from './faction';
import type { BuildingId, GameState } from './types';
import { canAppoint, generalCost, isFleet } from './units';

export const PROMISE_DAYS = 40; // so viele Tageseinnahmen darf eine Zusage höchstens kosten
const BUILD: readonly string[] = ['barracks', 'fort', 'factory', 'port', 'university'];
export interface Pledge { cmds: Command[]; cost: number; id: string }
/** Der nächste Schritt für die offene oder schon zugesagte Forderung; null: nichts zu tun oder nicht zu halten. */
export function promiseStep(s: GameState): Pledge | null {
  const d = s.factions?.demand, p = s.player;
  if (!d || !s.cities) return null;
  const most = PROMISE_DAYS * Math.max(0.05, s.stats[p].income);
  if (d.id === 'tech') return !d.yes && s.countries[p].research ? { cmds: [], cost: 0, id: d.id } : null;
  if (d.yes && demandDef(d.id).now(s, p) >= d.goal) return null;
  if (d.id === 'general') {
    const a = s.armies.filter((x) => x.owner === p && !isFleet(x) && canAppoint(s, p, x.id)).sort((x, y) => y.strength - x.strength || x.id - y.id)[0], cost = generalCost(s, p);
    return a && cost <= most ? { cmds: [{ t: 'general', id: a.id }], cost, id: d.id } : null;
  }
  if (!BUILD.includes(d.id)) return null;
  const b = d.id as BuildingId, own = citiesOf(s, p);
  if (own.some((i) => s.cities![i].job?.b === b)) return d.yes ? null : { cmds: [], cost: 0, id: d.id }; // wird schon gebaut
  let pick = -1, low = Infinity;
  for (const i of own) if (buildBlock(s, p, i, b) === '') { const v = buildCost(s, p, i, b); if (v < low) { low = v; pick = i; } }
  return pick >= 0 && low <= most ? { cmds: [{ t: 'city', city: pick, b }], cost: low, id: d.id } : null;
}
