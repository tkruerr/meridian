// Ein Heer, das mit dem Reich wächst (nur Spieler): Wie viele Armeen kann sich das Land mehr leisten, und welche Gattung
// fehlt? Im Krieg zählt fast das ganze Einkommen, im Frieden nur ein Teil und ein großer Schatz. Ohne Zufallsstrom.

import type { Command } from './actions';
import { recruitCost } from './actions';
import { armyUpkeep, netIncome, pickKind } from './ai-economy';
import { MASTER } from './ai-params';
import { ARMY_SIZE } from './balance';
import { musterRoom } from './muster';
import { enemiesOf } from './state';
import type { GameState, UnitKind } from './types';
import { UNITS } from './units';

export const ARM_WAR = 0.9, ARM_PEACE = 0.4; // Anteil des Einkommens fürs Heer
export const ARM_WAR_DAYS = 240, ARM_PEACE_DAYS = 720; // so lange soll der Schatz den Rest tragen
export const ARM_LEAD = 3; // wer im Krieg so weit überlegen ist, braucht nicht mehr
export const ARM_STEP = 3, ARM_KEEP = 40; // höchstens so viele auf einmal; so viele Tage Einkommen bleiben übrig

export interface ArmCounsel { n: number; kind: UnitKind; cost: number; upkeep: number; cmds: Command[] }
export function armCounsel(s: GameState): ArmCounsel | null {
  const p = s.player, k = s.countries[p];
  if (!s.cities || p < 0 || !k?.alive || s.exile || k.overlord >= 0) return null;
  const st = s.stats[p], foes = enemiesOf(s, p), war = foes.length > 0, inc = Math.max(0.05, netIncome(s, p));
  if (war && st.armyStrength > ARM_LEAD * foes.reduce((n, e) => n + s.stats[e].armyStrength, 0)) return null;
  const kind = pickKind(s, p, MASTER), cost = recruitCost(s, p, ARMY_SIZE, kind), each = armyUpkeep(s, p) * UNITS[kind].upkeep;
  const free = k.treasury - (war ? ARM_KEEP / 2 : ARM_KEEP) * inc;
  const fits = (n: number): boolean => free >= n * cost && k.manpower >= n * ARMY_SIZE * (war ? 1 : 2)
    && st.upkeep + n * each <= (war ? ARM_WAR : ARM_PEACE) * inc + (free - n * cost) / (war ? ARM_WAR_DAYS : ARM_PEACE_DAYS);
  let n = 0;
  if (musterRoom(s) > 0 || war) while (n < ARM_STEP && fits(n + 1)) n++;
  return n ? { n, kind, cost: n * cost, upkeep: n * each, cmds: Array.from({ length: n }, (): Command => ({ t: 'recruit', kind })) } : null;
}
