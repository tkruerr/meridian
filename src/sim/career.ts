// Laufbahn der Generäle (nur Spieler): Auf Stufe 2 und 4 steigt ein General auf. Der Spieler gibt ihm eine zweite
// Begabung oder ehrt ihn vor dem ganzen Land. So wachsen aus namenlosen Kommandeuren unterschiedliche Feldherren.

import { addStab } from './realm';
import { generalLevel, TRAITS } from './units';
import type { Army, GameState, GeneralTrait } from './types';

export const CAREER_LEVELS = [2, 4];
export const HONOUR_STAB = 5;
const due = (a: Army): number => (a.gen ? CAREER_LEVELS.filter((l) => generalLevel(a.gen!.xp) >= l).length - (a.gen.picks ?? 0) : 0);
/** Armee, deren General auf eine Beförderung wartet. */
export function promotion(s: GameState): Army | undefined {
  return s.cities && s.player >= 0 && s.countries[s.player]?.alive ? s.armies.find((a) => a.owner === s.player && due(a) > 0) : undefined;
}
/** Zwei Begabungen zur Wahl, fest für diesen General und diese Beförderung. */
export function talentChoices(a: Army): GeneralTrait[] {
  const g = a.gen!, pool = TRAITS.filter((x) => x !== g.trait && !g.extra?.includes(x));
  let h = 17 + (g.picks ?? 0) * 7;
  for (const ch of g.name) h = (h * 31 + ch.charCodeAt(0)) % 99991;
  const first = pool.splice(h % pool.length, 1)[0];
  return [first, pool[(h >> 3) % pool.length]];
}
export function promote(s: GameState, id: number, pick: GeneralTrait | 'honour'): boolean {
  const a = s.armies.find((x) => x.id === id && x.owner === s.player);
  if (!a || due(a) <= 0 || (pick !== 'honour' && !talentChoices(a).includes(pick))) return false;
  const g = a.gen!;
  g.picks = (g.picks ?? 0) + 1;
  if (pick === 'honour') addStab(s, s.player, HONOUR_STAB); else g.extra = [...(g.extra ?? []), pick];
  s.events.push({ type: 'promoted', name: g.name, pick });
  return true;
}
