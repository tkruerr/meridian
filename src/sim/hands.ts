// Alle packen mit an (nur Spieler): Ist das Volk zufrieden, darf der Spieler es um Hilfe bitten: Baustellen gehen schneller fertig, Gold kommt in die
// Kasse oder Freiwillige melden sich. Das kostet Stabilität, und die Leute wünschen sich etwas dafür. Wer sein Wort hält, bekommt beim nächsten Mal
// mehr Entgegenkommen, wer es bricht, zahlt drauf. So ist Zufriedenheit auch spät in der Partie noch etwas wert. Ohne Zufallsstrom.

import { ARMY_SIZE } from './balance';
import { bump, counter } from './counters';
import { asking, quiet } from './pace';
import { addStab } from './realm';
import type { City, GameState, HandsAct, HandsWish } from './types';

export const HANDS_ACTS: readonly HandsAct[] = ['build', 'gold', 'men'];
export const HANDS_AT = 70, HANDS_ASK = 80, HANDS_FIRST = 400, HANDS_OPEN = 40, HANDS_REST = 200, HANDS_LATER = 365;
export const HANDS_COST = 14, HANDS_MORE = 4, HANDS_MIN = 10, HANDS_MAX = 26, HANDS_KEPT = 10, HANDS_BROKEN = -12;
export const HANDS_BUILD = 0.5, HANDS_GOLD = 30, HANDS_MEN = 0.25, HANDS_FEAST = 5;
export const HANDS_DAYS: Record<HandsWish, number> = { peace: 180, feast: 120, build: 270 };

const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
const stab = (s: GameState): number => s.countries[s.player].stab ?? 60;
/** Städte des Spielers, in denen gerade gebaut wird. */
export const handsJobs = (s: GameState): City[] => (s.cities ?? []).filter((x) => x.job && s.owner[x.cell] === s.player);
/** So viel Stabilität kostet die nächste Bitte. */
export const handsCost = (s: GameState): number => Math.max(HANDS_MIN, Math.min(HANDS_MAX, HANDS_COST + HANDS_MORE * (s.hands?.n ?? 0)));
export const handsGold = (s: GameState): number => s.stats[s.player].income * HANDS_GOLD;
export const handsMen = (s: GameState): number => Math.max(ARMY_SIZE, s.stats[s.player].manpowerCap * HANDS_MEN);
export const handsFeast = (s: GameState): number => Math.max(5, s.stats[s.player].income * HANDS_FEAST);
/** Was sich die Leute diesmal wünschen: reihum, bei jedem Land von einer anderen Stelle an. */
export function handsWish(s: GameState): HandsWish {
  const war = s.wars.some((w) => w.a === s.player || w.b === s.player), list: HandsWish[] = war ? ['feast', 'build'] : ['peace', 'feast', 'build'];
  return list[(s.player + (s.hands?.done ?? 0)) % list.length];
}
export function handsBlock(s: GameState, act?: HandsAct): '' | 'none' | 'wish' | 'wait' | 'low' | 'jobs' {
  if (!fit(s)) return 'none';
  const h = s.hands;
  if (h?.wish) return 'wish';
  if (s.day < (h?.rest ?? 0)) return 'wait';
  if (stab(s) < HANDS_AT) return 'low';
  return act === 'build' && !handsJobs(s).length ? 'jobs' : '';
}
export const handsOpen = (s: GameState): boolean => s.hands?.until !== undefined && handsBlock(s) === '';
export function setHands(s: GameState, act: HandsAct | 'later' | 'feast'): boolean {
  const h = s.hands, p = s.player;
  if (act === 'later') { if (!fit(s) || h?.until === undefined) return false; delete h.until; h.next = s.day + HANDS_LATER; return true; }
  if (act === 'feast') {
    if (!fit(s) || h?.wish !== 'feast' || s.countries[p].treasury < handsFeast(s)) return false;
    s.countries[p].treasury -= handsFeast(s); settle(s, true); return true;
  }
  if (!HANDS_ACTS.includes(act) || handsBlock(s, act) !== '') return false;
  const x = (s.hands ??= { n: 0, next: 0 }), wish = handsWish(s), k = s.countries[p], cost = handsCost(s);
  const v = act === 'build' ? handsJobs(s).length : act === 'gold' ? handsGold(s) : handsMen(s);
  if (act === 'build') for (const c of handsJobs(s)) c.job!.done = s.day + Math.max(1, Math.ceil((c.job!.done - s.day) * (1 - HANDS_BUILD)));
  else if (act === 'gold') k.treasury += v;
  else k.manpower += v;
  addStab(s, p, -cost);
  delete x.until;
  x.wish = wish; x.due = s.day + HANDS_DAYS[wish]; x.mark = counter(s, wish === 'peace' ? 'declared' : 'built');
  x.done = (x.done ?? 0) + 1;
  s.events.push({ type: 'hands', how: act, v, wish });
  return true;
}
function settle(s: GameState, kept: boolean): void {
  const h = s.hands!, wish = h.wish!;
  delete h.wish; delete h.due; delete h.mark;
  h.n = Math.max(-1, Math.min(3, h.n + (kept ? -1 : 1))); h.rest = s.day + HANDS_REST; h.next = s.day + HANDS_LATER;
  addStab(s, s.player, kept ? HANDS_KEPT : HANDS_BROKEN);
  if (kept) bump(s, 'promises');
  s.events.push({ type: 'hands', how: kept ? 'kept' : 'broke', v: 0, wish });
}
export function handsStep(s: GameState): void {
  if (!fit(s)) return;
  const h = s.hands;
  if (h?.wish) {
    // Krieg erklären bricht das Wort sofort; bauen hält es sofort; beim Fest zählt nur die Frist
    if (h.wish === 'peace' && counter(s, 'declared') > h.mark!) settle(s, false);
    else if (h.wish === 'build' && counter(s, 'built') > h.mark!) settle(s, true);
    else if (s.day >= h.due!) settle(s, h.wish === 'peace');
    return;
  }
  if (h?.until !== undefined) { if (s.day >= h.until || stab(s) < HANDS_AT) { delete h.until; h.next = s.day + HANDS_LATER; } return; }
  if (s.day % 5 !== 1 || s.day < HANDS_FIRST || s.day < (h?.next ?? 0) || stab(s) < HANDS_ASK || !quiet(s) || handsBlock(s) !== '') return;
  (s.hands ??= { n: 0, next: 0 }).until = s.day + HANDS_OPEN; asking(s);
  s.events.push({ type: 'hands', how: 'open', v: 0 });
}
