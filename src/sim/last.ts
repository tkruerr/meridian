// Der letzte Zug (nur Spieler): Ist vom Heimatland nur noch ein gutes Drittel übrig, gibt es noch einmal eine große Entscheidung. Ein starkes Land als
// Beschützer (sofort Frieden, aber Vasall), Kampf aus den Bergen oder ein teurer Frieden, bei dem der Feind ein Stück zurückgibt. Ohne Zufallsstrom.

import { makePeace, returnLand, vassalize } from './actions';
import { power } from './ai-diplomacy';
import { ARMY_SIZE } from './balance';
import { addRelation, linked, relation } from './diplomacy';
import { bump } from './counters';
import type { Fx } from './mods';
import { homeShare } from './need';
import { asking } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { GameState, LastAct } from './types';
import { isFleet } from './units';

export const LAST_SHARE = 0.38, LAST_DAYS = 25, LAST_AGAIN = 365 * 3, LAST_STRONG = 0.6, LAST_REL = -20;
export const LAST_FOE_REL = -25, LAST_HILL_LOSS = 0.2, LAST_HILL_MORALE = 0.35, LAST_HILL_MEN = 0.25, LAST_HILL_DAYS = 240, LAST_HILL_HIDE = 60, LAST_HILL_STAB = -4;
export const LAST_BACK = 0.35, LAST_YEARS = 5, LAST_PAY = 0.5, LAST_DEAL_STAB = -8;
export const LAST_FX: Fx = { def: 0.3, dmg: 0.1, upkeep: -0.4 };
export const LAST_WAYS: readonly LastAct[] = ['shield', 'hills', 'deal'];

export const lastOpen = (s: GameState): boolean => !!s.last?.until && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Wer nimmt uns unter seine Fittiche? Stark genug, um den Feind zu beeindrucken, nicht mit ihm im Bund und nicht böse auf uns. */
export function lastShield(s: GameState): number {
  const p = s.player, foes = enemiesOf(s, p), need = Math.max(0, ...foes.map((e) => power(s, e))) * LAST_STRONG;
  const list = s.countries.filter((c) => c.alive && c.id !== p && c.overlord < 0 && !foes.includes(c.id) && !foes.some((e) => linked(s, e, c.id)) && s.stats[c.id].pop > s.stats[p].pop && relation(s, p, c.id) >= LAST_REL && power(s, c.id) >= need);
  // Am liebsten ein Freund, noch lieber einer, der den Feind selbst nicht leiden kann
  const worth = (c: number): number => relation(s, p, c) - Math.min(...foes.map((e) => relation(s, c, e))) * 0.5 + foes.filter((e) => atWar(s, c, e)).length * 20;
  return list.sort((a, b) => worth(b.id) - worth(a.id) || a.id - b.id)[0]?.id ?? -1;
}
export const lastBlock = (s: GameState, act: LastAct): '' | 'none' | 'nobody' => (!lastOpen(s) ? 'none' : act === 'shield' && lastShield(s) < 0 ? 'nobody' : '');
/** Der Feind, der am meisten Heimatland hält. */
export const lastFoe = (s: GameState): number => s.last!.foe!;
export function lastAct(s: GameState, act: LastAct): boolean {
  if (!LAST_WAYS.includes(act) || lastBlock(s, act)) return false;
  const p = s.player, k = s.countries[p], foe = lastFoe(s), foes = enemiesOf(s, p); let c = foe;
  if (act === 'shield') {
    c = lastShield(s); for (const e of foes) { makePeace(s, p, e); addRelation(s, c, e, LAST_FOE_REL); } vassalize(s, p, c);
  } else if (act === 'hills') {
    for (const a of s.armies) {
      if (isFleet(a)) continue;
      if (foes.includes(a.owner) && s.core[a.cell] === p) { a.strength *= 1 - LAST_HILL_LOSS; a.morale = Math.max(0.1, a.morale - LAST_HILL_MORALE); }
      else if (a.owner === p) { a.morale = 1; delete a.sup; if (a.next < 0 && !a.battle && !a.retreating && !a.op) a.op = { id: 'ambush', until: s.day + LAST_HILL_HIDE }; }
    }
    k.manpower += Math.max(s.stats[p].manpowerCap, ARMY_SIZE) * LAST_HILL_MEN; addStab(s, p, LAST_HILL_STAB); s.last!.fx = s.day + LAST_HILL_DAYS; bump(s, 'hills');
  } else {
    for (const e of foes) { returnLand(s, p, e, LAST_BACK); makePeace(s, p, e); }
    const v = Math.max(0, k.treasury) * LAST_PAY; k.treasury -= v; s.countries[foe].treasury += v; (s.treaties ??= []).push({ kind: 'repar', by: foe, on: p, until: s.day + 365 * LAST_YEARS }); addStab(s, p, LAST_DEAL_STAB);
  }
  delete s.last!.until; delete s.last!.foe;
  s.events.push({ type: 'last', how: act, c });
  updateStats(s);
  return true;
}
export const lastFx = (s: GameState): Fx | undefined => ((s.last?.fx ?? 0) > s.day ? LAST_FX : undefined);
export function lastStep(s: GameState): void {
  const p = s.player; if (!s.cities || p < 0 || s.day % 5 !== 3) return;
  const war = enemiesOf(s, p);
  if (s.last?.until && (!s.countries[p].alive || s.day > s.last.until || !war.length)) { delete s.last.until; delete s.last.foe; }
  if (s.last?.until || !s.countries[p].alive || s.exile || s.need || !war.length || (s.last?.next ?? 0) > s.day || s.countries[p].overlord >= 0 || homeShare(s) > LAST_SHARE) return;
  const n = new Map<number, number>(); for (const i of s.landCells) if (s.core[i] === p && war.includes(s.owner[i])) n.set(s.owner[i], (n.get(s.owner[i]) ?? 0) + 1);
  const foe = [...n].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0]; if (foe === undefined) return;
  s.last = { ...s.last, next: s.day + LAST_AGAIN, until: s.day + LAST_DAYS, foe }; asking(s);
  s.events.push({ type: 'last', how: 'start', c: foe });
}
