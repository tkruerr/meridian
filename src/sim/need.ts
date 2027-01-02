// Stunde der Not (nur Spieler): Hat der Feind ein Drittel des Kernlands genommen, darf der Spieler das
// Ruder herumreißen. Einmal in fünf Jahren, drei Wege, jeder mit eigenem Preis.

import { ARMY_SIZE } from './balance';
import { addRelation, addThreat, allied } from './diplomacy';
import type { Fx } from './mods';
import { addStab } from './realm';
import { recruitCost } from './actions';
import { enemiesOf, updateStats } from './state';
import type { GameState, NeedId } from './types';

export const NEED_SHARE = 0.67, NEED_DAYS = 40, NEED_REST = 365 * 5;
export const NEED_IDS: readonly NeedId[] = ['levy', 'world', 'gamble'];
export const NEED_FX: Record<NeedId, { fx: Fx; days: number }> = {
  levy: { fx: { def: 0.35, regen: 0.5, upkeep: -0.2, income: -0.1 }, days: 365 },
  world: { fx: { upkeep: -0.25 }, days: 365 },
  gamble: { fx: { dmg: 0.35, speed: 0.15 }, days: 150 },
};
export const LEVY_MEN = 0.6, LEVY_STAB = -8, LEVY_GOLD = 30, WORLD_GOLD = 45, WORLD_THREAT = 12, WORLD_REL = 12, WORLD_WEARY = 0.25, GAMBLE_MEN = 0.4, GAMBLE_WEARY = 0.2;

/** Für heute schon gezählt? Im Krieg fragt jedes Abenteuer danach, und jede Zählung läuft über die ganze Welt. */
const counted = new WeakMap<GameState, { key: string; share: number }>();
const home = new WeakMap<GameState['core'], { p: number; cells: GameState['landCells'] }>();
/** Anteil des Kernlands, das der Spieler noch hält. */
export function homeShare(s: GameState): number {
  const key = `${s.ownerVersion}.${s.day}.${s.player}`, hit = counted.get(s);
  if (hit?.key === key) return hit.share;
  const share = countHome(s);
  counted.set(s, { key, share });
  return share;
}
function countHome(s: GameState): number {
  const p = s.player;
  let mine = 0;
  let own = home.get(s.core);
  // Das Kernland steht vom ersten Tag an fest: Die eigenen Zellen einmal suchen, danach nur noch diese zählen
  if (own?.p !== p) home.set(s.core, (own = { p, cells: s.landCells.filter((i) => s.core[i] === p) }));
  for (const i of own.cells) if (s.owner[i] === p) mine++;
  return own.cells.length ? mine / own.cells.length : 1;
}
/** Stärkster Kriegsgegner, der Kernland hält. */
function invader(s: GameState): number {
  const n = new Map<number, number>();
  for (const i of s.landCells) if (s.core[i] === s.player && s.owner[i] !== s.player) n.set(s.owner[i], (n.get(s.owner[i]) ?? 0) + 1);
  return enemiesOf(s, s.player).filter((e) => n.has(e)).sort((a, b) => n.get(b)! - n.get(a)!)[0] ?? -1;
}
export function needStep(s: GameState): void {
  if (!s.cities || s.player < 0 || s.day % 5 !== 2) return;
  const k = s.countries[s.player];
  if (s.need && (!k.alive || s.day > s.need.until || !enemiesOf(s, s.player).length)) delete s.need;
  if (s.need || !k.alive || s.exile || (s.needNext ?? 0) > s.day || !enemiesOf(s, s.player).length || homeShare(s) > NEED_SHARE) return;
  const foe = invader(s);
  if (foe < 0) return;
  s.need = { foe, until: s.day + NEED_DAYS };
  s.needNext = s.day + NEED_REST;
  s.events.push({ type: 'need', how: 'start', foe });
}
export const needOpen = (s: GameState): boolean => !!s.need && s.player >= 0 && s.countries[s.player].alive && !s.exile;
/** Gold aus Sammlungen (levy) oder aus dem Ausland (world). Mitten im Krieg zählt mindestens, was drei Armeen kosten. */
export const needGold = (s: GameState, id: NeedId): number => Math.max(Math.max(0.05, s.stats[s.player].income) * (id === 'levy' ? LEVY_GOLD : WORLD_GOLD), recruitCost(s, s.player) * (id === 'levy' ? 3 : 4));
export function setNeed(s: GameState, id: NeedId): boolean {
  if (!needOpen(s) || !NEED_IDS.includes(id)) return false;
  const p = s.player, k = s.countries[p], { foe } = s.need!;
  if (id === 'levy') {
    k.manpower += Math.max(s.stats[p].manpowerCap, ARMY_SIZE) * LEVY_MEN;
    k.treasury = Math.max(0, k.treasury) + needGold(s, 'levy');
    addStab(s, p, LEVY_STAB);
  } else if (id === 'world') {
    k.treasury = Math.max(0, k.treasury) + needGold(s, 'world');
    addThreat(s, foe, WORLD_THREAT);
    s.countries[foe].weary = Math.min(1, (s.countries[foe].weary ?? 0) + WORLD_WEARY); // unter dem Druck der Welt nimmt er eher Frieden an
    for (const n of s.stats[foe].neighbors) if (n !== p && s.countries[n].alive && !allied(s, n, foe)) { addRelation(s, n, foe, -WORLD_REL); addRelation(s, n, p, WORLD_REL); }
  } else {
    for (const a of s.armies) if (a.owner === p && a.kind !== 'fleet') { a.strength = Math.max(a.strength, Math.min(ARMY_SIZE, a.strength + ARMY_SIZE * GAMBLE_MEN)); a.morale = 1; delete a.sup; }
    k.weary = Math.min(1, (k.weary ?? 0) + GAMBLE_WEARY);
  }
  s.needFx = { id, until: s.day + NEED_FX[id].days };
  delete s.need;
  s.events.push({ type: 'need', how: id, foe });
  updateStats(s);
  return true;
}
export const needFx = (s: GameState): Fx | undefined => (s.needFx && s.needFx.until > s.day ? NEED_FX[s.needFx.id].fx : undefined);
