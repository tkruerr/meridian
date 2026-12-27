// Funki, der kleine Phönix (nur Spieler): Hat das Land einen Krieg schwer verloren, schlüpft aus der Asche ein Küken. Der Spieler wählt einen von drei
// Neuanfängen mit eigenem Ziel und zwei Jahren Zeit. Die Schulden sind vergessen, das Land bekommt Rückenwind, und wer es schafft, behält für immer
// einen kleinen Vorteil. So ist eine Niederlage der Anfang von etwas und nicht nur ein langes Warten. Ohne Zufallsstrom.

import { afterOutcome } from './aftermath';
import { bump, counter } from './counters';
import { relation } from './diplomacy';
import type { Fx } from './mods';
import { homeShare } from './need';
import { asking } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState, PhoenixPlan } from './types';

export const PHOENIX_PLANS: readonly PhoenixPlan[] = ['sleeves', 'friends', 'home'];
export const PHOENIX_HOME = 0.11, PHOENIX_LOSS = 0.89, PHOENIX_CALM = 12, PHOENIX_OPEN = 40, PHOENIX_DAYS = 730, PHOENIX_REST = 1095, PHOENIX_GAP = 6;
export const PHOENIX_GIFT = 25, PHOENIX_GIFT_MIN = 8, PHOENIX_STAB = 5, PHOENIX_WON_STAB = 12;
export const PHOENIX_BUILD = 5, PHOENIX_PALS = 3, PHOENIX_PAL_REL = 40, PHOENIX_LAND = 0.12, PHOENIX_LAND_MIN = 8;
export const PHOENIX_FX: Record<PhoenixPlan, Fx> = { sleeves: { build: -0.35, income: 0.15 }, friends: { trade: 0.4, stab: 5 }, home: { regen: 0.6, manpower: 0.15, dmg: 0.06 } };
export const PHOENIX_HEIR: Record<PhoenixPlan, Fx> = { sleeves: { income: 0.05 }, friends: { trade: 0.15, stab: 2 }, home: { dmg: 0.03, def: 0.04 } };

const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const phoenixOpen = (s: GameState): boolean => fit(s) && s.phoenix?.until !== undefined;
const pals = (s: GameState): number => s.countries.filter((c) => c.alive && c.id !== s.player && relation(s, s.player, c.id) >= PHOENIX_PAL_REL).length;
/** Woran das Ziel gemessen wird. */
const measure = (s: GameState, plan: PhoenixPlan): number => (plan === 'sleeves' ? counter(s, 'built') : plan === 'friends' ? pals(s) : s.stats[s.player].cells);
export const phoenixGoal = (s: GameState, plan: PhoenixPlan): number => (plan === 'sleeves' ? PHOENIX_BUILD : plan === 'friends' ? PHOENIX_PALS : Math.max(PHOENIX_LAND_MIN, Math.round(s.stats[s.player].cells * PHOENIX_LAND)));
/** So viel ist vom Ziel geschafft. */
export const phoenixDone = (s: GameState): number => { const x = s.phoenix; return x?.plan ? Math.max(0, Math.min(x.goal!, measure(s, x.plan) - x.base!)) : 0; };
export const phoenixGift = (s: GameState): number => Math.max(PHOENIX_GIFT_MIN, s.stats[s.player].income * PHOENIX_GIFT);
/** Ein Vasall darf keine eigenen Kriege anfangen und holt sich deshalb auch kein Land zurück. */
export const phoenixBlock = (s: GameState, plan: PhoenixPlan): '' | 'none' | 'had' | 'lord' => (!phoenixOpen(s) ? 'none' : s.phoenix!.heirs?.includes(plan) ? 'had' : plan === 'home' && s.countries[s.player].overlord >= 0 ? 'lord' : '');
export function setPhoenix(s: GameState, plan: PhoenixPlan): boolean {
  if (!PHOENIX_PLANS.includes(plan) || phoenixBlock(s, plan) !== '') return false;
  const x = s.phoenix!, k = s.countries[s.player];
  delete x.until;
  x.plan = plan; x.base = measure(s, plan); x.goal = phoenixGoal(s, plan); x.due = s.day + PHOENIX_DAYS;
  k.treasury = Math.max(0, k.treasury) + phoenixGift(s);
  addStab(s, s.player, PHOENIX_STAB);
  s.events.push({ type: 'phoenix', how: 'go', plan });
  return true;
}
export function phoenixFx(s: GameState): Fx[] {
  const x = s.phoenix;
  return [...(x?.heirs ?? []).map((h) => PHOENIX_HEIR[h]), ...(x?.plan ? [PHOENIX_FX[x.plan]] : [])];
}
/** Schwer verloren: Ein Neuntel der Heimat ist weg, der letzte Krieg hat das Land deutlich kleiner gemacht, oder es ist jetzt Vasall. */
function beaten(s: GameState, high: number): boolean {
  const a = s.aftermath;
  return homeShare(s) <= high - PHOENIX_HOME || (!!a && afterOutcome(a) === 'lost' && (a.fate === -1 || (a.now ?? s.stats[s.player].cells) < PHOENIX_LOSS * a.size));
}
export function phoenixStep(s: GameState): void {
  if (!fit(s)) return;
  const p = s.player, x = (s.phoenix ??= { next: 0 }), share = Math.round(homeShare(s) * 100) / 100;
  // Verglichen wird mit dem besten Stand: Manche Länder fangen schon mit verlorenem Gebiet an
  if (x.high === undefined || share > x.high) x.high = share;
  if (x.plan) {
    const won = phoenixDone(s) >= x.goal!, plan = x.plan;
    if (!won && s.day < x.due!) return;
    delete x.plan; delete x.base; delete x.goal; delete x.due; x.next = s.day + PHOENIX_REST;
    if (won) { x.heirs = [...(x.heirs ?? []), plan]; addStab(s, p, PHOENIX_WON_STAB); bump(s, 'phoenix'); }
    s.events.push({ type: 'phoenix', how: won ? 'won' : 'late', plan });
    return;
  }
  if (x.until !== undefined) { if (s.day >= x.until || enemiesOf(s, p).length) { delete x.until; x.next = s.day + (s.day >= x.until! ? PHOENIX_REST : PHOENIX_CALM); } return; }
  if (enemiesOf(s, p).length) { delete x.calm; return; }
  if (s.day % 3 !== 1 || s.day < x.next || (x.heirs?.length ?? 0) >= PHOENIX_PLANS.length || !beaten(s, x.high)) return;
  // Erst kommt der Kriegsbericht, dann das Küken
  if (x.calm === undefined) { x.calm = s.day; return; }
  if (s.day < x.calm + PHOENIX_CALM || s.day - (s.asked ?? 0) < PHOENIX_GAP) return;
  delete x.calm; x.until = s.day + PHOENIX_OPEN; x.high = share; asking(s);
  s.events.push({ type: 'phoenix', how: 'start' });
}
