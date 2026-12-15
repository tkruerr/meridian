// Kriegshilfe: Ein Land zahlt einem anderen, das gerade Krieg führt, Gold. Der Empfänger kann damit
// Armeen aufstellen; der Geber gewinnt Ansehen beim Empfänger und verärgert dessen Gegner.
// Eine Goldsenke im Spätspiel und ein Weg, Kriege zu beeinflussen, ohne selbst einzutreten.

import { REL_SUBSIDY, REL_SUBSIDY_ENEMY, SUBSIDY_COOLDOWN_DAYS, SUBSIDY_DAYS } from './balance';
import { addRelation } from './diplomacy';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export function subsidyCost(s: GameState, by: number): number {
  return Math.max(0.01, s.stats[by].income) * SUBSIDY_DAYS;
}

export function canSubsidize(s: GameState, by: number, to: number): boolean {
  const a = s.countries[by], b = s.countries[to];
  if (!a || !b || by === to || !a.alive || !b.alive || atWar(s, by, to)) return false;
  if ((a.nextSubsidy ?? 0) > s.day || a.treasury < subsidyCost(s, by)) return false;
  return enemiesOf(s, to).length > 0;
}

export function subsidize(s: GameState, by: number, to: number): boolean {
  if (!canSubsidize(s, by, to)) return false;
  const gold = subsidyCost(s, by);
  s.countries[by].treasury -= gold;
  s.countries[to].treasury += gold;
  s.countries[by].nextSubsidy = s.day + SUBSIDY_COOLDOWN_DAYS;
  addRelation(s, by, to, REL_SUBSIDY);
  for (const e of enemiesOf(s, to)) if (e !== by) addRelation(s, by, e, REL_SUBSIDY_ENEMY);
  s.events.push({ type: 'subsidy', by, to, gold });
  return true;
}
